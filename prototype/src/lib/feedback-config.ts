/* The Feedback button's Firebase settings (ENG-004), kept apart from the Firebase SDK so the
   panel can say "not switched on" without downloading it.

   The settings are public by design: they name the project, they don't unlock it. What a
   browser may do is decided by prototype/firebase/firestore.rules and storage.rules, and by
   App Check once a maintainer enforces it. Without them the demo boots and sends nothing
   (AGENTS.md rule 14). */

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const appCheckSiteKey = process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY;

export function isConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.storageBucket && firebaseConfig.appId);
}
