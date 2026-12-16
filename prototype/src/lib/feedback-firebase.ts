/* Sending product owner feedback to Firebase (ENG-004). This is the demo's only network call.

   Loaded only when someone sends feedback (feedback.tsx imports it on demand), so the rest of
   the demo never downloads the Firebase SDK. The settings and the "is it switched on?" check
   are in feedback-config.ts.

   The record goes first and the screenshot second: storage.rules accepts a screenshot only
   for a record that already names it. The record's id is made by the caller before the first
   attempt, so trying again writes the same record and can never file a second issue. */

import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { doc, getFirestore, serverTimestamp, setDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytes } from "firebase/storage";
import { appCheckSiteKey, firebaseConfig, isConfigured } from "./feedback-config.ts";
import { buildRecord, isScreenshotType, MAX_SCREENSHOT_BYTES, screenshotPath, type FeedbackContext, type FeedbackDraft } from "./feedback.ts";

/** How long to wait before telling the person it didn't work. Firestore and Storage keep
 *  retrying quietly on a bad connection; without a limit "Sending…" would never end. */
const RECORD_TIMEOUT_MS = 20_000;
const UPLOAD_TIMEOUT_MS = 60_000;

let app: FirebaseApp | null = null;

function firebase(): FirebaseApp {
  if (app) return app;
  app = getApps()[0] ?? initializeApp(firebaseConfig);
  if (appCheckSiteKey) {
    initializeAppCheck(app, { provider: new ReCaptchaV3Provider(appCheckSiteKey), isTokenAutoRefreshEnabled: true });
  }
  return app;
}

/** A problem the person can act on; its message is shown as it is. */
export class FeedbackError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FeedbackError";
  }
}

function within<T>(work: Promise<T>, ms: number, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new FeedbackError(message)), ms);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

function code(err: unknown): string {
  return typeof err === "object" && err && "code" in err ? String((err as { code: unknown }).code) : "";
}

export type ScreenshotResult = "none" | "sent" | "failed";

/** Save the feedback under `id`, then its screenshot if there is one. `retry` is true when an
 *  earlier attempt with the same id may have got through. */
export async function sendFeedback(
  id: string,
  draft: FeedbackDraft,
  context: FeedbackContext,
  image: Blob | null,
  retry: boolean,
): Promise<{ screenshot: ScreenshotResult }> {
  if (!isConfigured()) throw new FeedbackError("Feedback isn't switched on for this copy of the demo.");
  if (image) {
    if (!isScreenshotType(image.type)) throw new FeedbackError("The picture must be a PNG, JPEG or WebP image.");
    if (image.size > MAX_SCREENSHOT_BYTES) throw new FeedbackError("The picture is too large to send. Try a smaller one.");
  }

  const fb = firebase();
  const path = image && isScreenshotType(image.type) ? screenshotPath(id, image.type) : null;

  try {
    await within(
      setDoc(doc(getFirestore(fb), "feedback", id), { ...buildRecord(draft, context, path), createdAt: serverTimestamp() }),
      RECORD_TIMEOUT_MS,
      "It didn't send: the connection is too slow or offline. Your note is still here; try again in a moment.",
    );
  } catch (err) {
    // The rules allow a record to be created once. On a retry, a refusal means the earlier
    // attempt did get through (its write finished after we gave up on it): treat it as sent.
    if (!(retry && code(err) === "permission-denied")) throw err;
  }

  if (!image || !path) return { screenshot: "none" };
  try {
    await within(
      uploadBytes(ref(getStorage(fb), path), image, { contentType: image.type }),
      UPLOAD_TIMEOUT_MS,
      "The screenshot didn't upload.",
    );
    return { screenshot: "sent" };
  } catch {
    // The feedback itself is saved; the issue says the screenshot could not be attached.
    return { screenshot: "failed" };
  }
}
