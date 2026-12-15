/* Sending product owner feedback to Firebase (ENG-004). This is the demo's only network call.

   Loaded only when someone opens the feedback panel (feedback-panel.tsx imports it on
   demand), so the rest of the demo never downloads the Firebase SDK. Without the
   NEXT_PUBLIC_FIREBASE_* settings it reports "not configured" and sends nothing (AGENTS.md
   rule 14: it boots without configuration).

   The settings are public by design: they name the project, they don't unlock it. What a
   browser may do is decided by prototype/firebase/firestore.rules and storage.rules, and,
   once a maintainer turns it on, App Check. */

import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { collection, doc, getFirestore, serverTimestamp, setDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytes } from "firebase/storage";
import { buildRecord, isScreenshotType, MAX_SCREENSHOT_BYTES, screenshotPath, type FeedbackContext, type FeedbackDraft } from "./feedback.ts";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
const recaptchaSiteKey = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY;

export function isConfigured(): boolean {
  return Boolean(config.apiKey && config.projectId && config.storageBucket && config.appId);
}

let app: FirebaseApp | null = null;

function firebase(): FirebaseApp {
  if (app) return app;
  app = getApps()[0] ?? initializeApp(config);
  if (recaptchaSiteKey) {
    initializeAppCheck(app, { provider: new ReCaptchaV3Provider(recaptchaSiteKey), isTokenAutoRefreshEnabled: true });
  }
  return app;
}

export class FeedbackError extends Error {}

/** Save the feedback, and the screenshot first if there is one. Returns the record's id. */
export async function sendFeedback(draft: FeedbackDraft, context: FeedbackContext, image: Blob | null): Promise<string> {
  if (!isConfigured()) throw new FeedbackError("Feedback isn't switched on for this copy of the demo.");
  if (image) {
    if (!isScreenshotType(image.type)) throw new FeedbackError("The picture must be a PNG, JPEG or WebP image.");
    if (image.size > MAX_SCREENSHOT_BYTES) throw new FeedbackError("The picture is larger than 5 MB. Try a smaller one.");
  }

  const fb = firebase();
  const db = getFirestore(fb);
  const record = doc(collection(db, "feedback"));

  let path: string | null = null;
  if (image && isScreenshotType(image.type)) {
    path = screenshotPath(record.id, image.type);
    await uploadBytes(ref(getStorage(fb), path), image, { contentType: image.type });
  }

  await setDoc(record, { ...buildRecord(draft, context, path), createdAt: serverTimestamp() });
  return record.id;
}
