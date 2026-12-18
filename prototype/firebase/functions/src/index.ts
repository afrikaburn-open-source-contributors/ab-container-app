/* The Cloud Functions for product owner feedback (ENG-004). This file only wires Firestore,
   Storage and GitHub into the steps in file.ts and screenshot.ts; the logic lives there and
   in issue.ts, where the tests can reach it.

   - feedbackToIssue: when the demo writes a feedback record, file it as a GitHub issue.
   - feedbackScreenshotFinalized / feedbackScreenshotDeleted: rotate a new screenshot's
     download token, and keep the running total of screenshot bytes in meta/usage.

   Retries are off throughout. A failed record is marked `status: "failed"` with a short
   reason, and a maintainer files it again by hand (README.md). */

import { randomUUID } from "node:crypto";
import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { logger } from "firebase-functions";
import { defineSecret, defineString } from "firebase-functions/params";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { onObjectDeleted, onObjectFinalized } from "firebase-functions/v2/storage";
import { claimDecision, fileFeedback, type ClaimResult } from "./file.ts";
import { createIssue, installationToken } from "./github.ts";
import { dayKey, downloadUrl } from "./record.ts";
import {
  onScreenshotDeleted,
  onScreenshotFinalized,
  rotatedToken,
  ROTATED_MARK,
  type StorageEventSteps,
  type TokenIo,
} from "./screenshot.ts";

initializeApp();

const REGION = "africa-south1";

const GITHUB_APP_ID = defineSecret("GITHUB_APP_ID");
const GITHUB_APP_PRIVATE_KEY = defineSecret("GITHUB_APP_PRIVATE_KEY");
const GITHUB_APP_INSTALLATION_ID = defineSecret("GITHUB_APP_INSTALLATION_ID");
const GITHUB_REPO = defineString("GITHUB_REPO", { default: "afrikaburn-open-source-contributors/ab-container-app" });
const DEMO_URL = defineString("DEMO_URL", {
  default: "https://afrikaburn-open-source-contributors.github.io/ab-container-app",
});

/** Reading and rotating one object's download token in the default bucket. */
function tokenIo(path: string): TokenIo {
  const file = getStorage().bucket().file(path);
  return {
    read: async () => {
      const [exists] = await file.exists();
      if (!exists) return null;
      const [meta] = await file.getMetadata();
      return { metageneration: Number(meta.metageneration ?? 0), metadata: { ...(meta.metadata ?? {}) } };
    },
    write: async (token, ifMetagenerationMatch) => {
      try {
        await file.setMetadata(
          { metadata: { firebaseStorageDownloadTokens: token, [ROTATED_MARK]: "1" } },
          { ifMetagenerationMatch },
        );
        return true;
      } catch (err) {
        // 412: the metadata changed since it was read, so another run rotated it first.
        if ((err as { code?: unknown }).code === 412) return false;
        throw err;
      }
    },
  };
}

/** The screenshot's download URL with its rotated token, or null if it has not arrived. */
async function screenshotUrl(path: string): Promise<string | null> {
  const token = await rotatedToken(tokenIo(path), randomUUID);
  return token === null ? null : downloadUrl(getStorage().bucket().name, path, token);
}

export const feedbackToIssue = onDocumentCreated(
  {
    document: "feedback/{id}",
    region: REGION,
    secrets: [GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY, GITHUB_APP_INSTALLATION_ID],
    retry: false,
    maxInstances: 2,
    memory: "256MiB",
    // Up to 45 seconds waiting for the screenshot, then GitHub's two calls.
    timeoutSeconds: 120,
  },
  async (event) => {
    const snapshot = event.data;
    if (!snapshot) return;
    const id = event.params.id;
    const ref = snapshot.ref;
    const db = getFirestore();
    const privateKeyPem = GITHUB_APP_PRIVATE_KEY.value();
    const repo = GITHUB_REPO.value().trim();

    await fileFeedback(
      id,
      snapshot.data(),
      { demoUrl: DEMO_URL.value() },
      {
        // One transaction for the record and the day's count, so a second delivery of the
        // same event cannot file it twice and the limit cannot be overrun.
        claim: () =>
          db.runTransaction(async (tx): Promise<ClaimResult> => {
            const counter = db.doc(`meta/daily-${dayKey(new Date())}`);
            const current = (await tx.get(ref)).data();
            const count = (await tx.get(counter)).data()?.count;
            const decision = claimDecision(current, count);
            if (decision === "held") {
              tx.update(ref, { status: "held", heldAt: FieldValue.serverTimestamp() });
            } else if (decision === "claimed") {
              tx.set(counter, { count: FieldValue.increment(1) }, { merge: true });
              tx.update(ref, { status: "filing", claimedAt: FieldValue.serverTimestamp() });
            }
            return decision;
          }),
        screenshotUrl,
        sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
        createIssue: async (issue) => {
          const token = await installationToken(
            {
              appId: GITHUB_APP_ID.value().trim(),
              privateKeyPem,
              installationId: GITHUB_APP_INSTALLATION_ID.value().trim(),
            },
            repo,
          );
          return createIssue(token, repo, issue);
        },
        markFiled: async (issue) => {
          await ref.update({
            status: "filed",
            issueNumber: issue.number,
            issueUrl: issue.url,
            filedAt: FieldValue.serverTimestamp(),
          });
        },
        markFailed: async (error) => {
          await ref.update({ status: "failed", error, failedAt: FieldValue.serverTimestamp() });
        },
        logError: (message, fields) => logger.error(message, fields),
      },
      [privateKeyPem],
    );
  },
);

const storageSteps: StorageEventSteps = {
  tokenIo,
  newToken: randomUUID,
  addUsage: async (bytes) => {
    await getFirestore().doc("meta/usage").set({ bytes: FieldValue.increment(bytes) }, { merge: true });
  },
  logError: (message, fields) => logger.error(message, fields),
};

// 256 MiB, not 128: loading firebase-admin alone takes about 150 MiB, and at 128 MiB both
// functions were killed on start, so no screenshot was ever counted towards the 500 MB.
const storageOptions = { region: REGION, retry: false, maxInstances: 2, memory: "256MiB", timeoutSeconds: 30 } as const;

export const feedbackScreenshotFinalized = onObjectFinalized(storageOptions, async (event) => {
  await onScreenshotFinalized({ name: event.data.name, size: event.data.size }, storageSteps);
});

export const feedbackScreenshotDeleted = onObjectDeleted(storageOptions, async (event) => {
  await onScreenshotDeleted({ name: event.data.name, size: event.data.size }, storageSteps);
});
