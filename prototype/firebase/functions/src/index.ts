/* The Cloud Function: when the demo writes a feedback record, file it as a GitHub issue
   (ENG-004). This file only wires Firestore, Storage and GitHub into the steps in file.ts;
   the logic lives there and in issue.ts, where the tests can reach it.

   Retries are off. A failed record is marked `status: "failed"` with a short reason, and a
   maintainer files it again by hand (README.md). */

import { randomUUID } from "node:crypto";
import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { logger } from "firebase-functions";
import { defineSecret, defineString } from "firebase-functions/params";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { fileFeedback } from "./file.ts";
import { createIssue, installationToken } from "./github.ts";
import { downloadUrl } from "./record.ts";

initializeApp();

const GITHUB_APP_ID = defineSecret("GITHUB_APP_ID");
const GITHUB_APP_PRIVATE_KEY = defineSecret("GITHUB_APP_PRIVATE_KEY");
const GITHUB_APP_INSTALLATION_ID = defineSecret("GITHUB_APP_INSTALLATION_ID");
const GITHUB_REPO = defineString("GITHUB_REPO", { default: "afrikaburn-open-source-contributors/ab-container-app" });
const DEMO_URL = defineString("DEMO_URL", {
  default: "https://afrikaburn-open-source-contributors.github.io/ab-container-app",
});

/** The screenshot's download URL, giving the file a download token if it has none. */
async function screenshotUrl(path: string): Promise<string | null> {
  const bucket = getStorage().bucket();
  const file = bucket.file(path);
  const [exists] = await file.exists();
  if (!exists) return null;
  const [meta] = await file.getMetadata();
  const existing = meta.metadata?.firebaseStorageDownloadTokens;
  let token = typeof existing === "string" ? (existing.split(",")[0] ?? "").trim() : "";
  if (!token) {
    token = randomUUID();
    await file.setMetadata({ metadata: { firebaseStorageDownloadTokens: token } });
  }
  return downloadUrl(bucket.name, path, token);
}

export const feedbackToIssue = onDocumentCreated(
  {
    document: "feedback/{id}",
    region: "africa-south1",
    secrets: [GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY, GITHUB_APP_INSTALLATION_ID],
    retry: false,
    maxInstances: 2,
    memory: "256MiB",
    timeoutSeconds: 60,
  },
  async (event) => {
    const snapshot = event.data;
    if (!snapshot) return;
    const id = event.params.id;
    const ref = snapshot.ref;
    const privateKeyPem = GITHUB_APP_PRIVATE_KEY.value();

    await fileFeedback(
      id,
      snapshot.data(),
      { demoUrl: DEMO_URL.value() },
      {
        // A transaction, so a second delivery of the same event cannot file it twice.
        claim: () =>
          getFirestore().runTransaction(async (tx) => {
            const current = (await tx.get(ref)).data();
            if (!current || current.issueNumber != null || current.status !== "new") return false;
            tx.update(ref, { status: "filing", claimedAt: FieldValue.serverTimestamp() });
            return true;
          }),
        screenshotUrl,
        createIssue: async (issue) => {
          const token = await installationToken({
            appId: GITHUB_APP_ID.value().trim(),
            privateKeyPem,
            installationId: GITHUB_APP_INSTALLATION_ID.value().trim(),
          });
          return createIssue(token, GITHUB_REPO.value().trim(), issue);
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
