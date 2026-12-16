/* The feedback rules, tested against the Firestore and Storage emulators (ENG-004).

   Run with `pnpm test:rules`, which starts both emulators, runs this file and stops them.
   The valid record comes from buildRecord in ../../src/lib/feedback.ts, the contract the
   rules enforce, so a change there that the rules don't accept fails here. Every rejection
   test changes one thing in a valid record, so it fails for that reason and no other. */

import { after, before, beforeEach, describe, test } from "node:test";
import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestContext,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type DocumentData,
  type Firestore,
} from "firebase/firestore";
import {
  deleteObject,
  getDownloadURL,
  getMetadata,
  listAll,
  ref,
  uploadBytes,
  type FirebaseStorage,
  type StorageReference,
  type UploadMetadata,
} from "firebase/storage";
import {
  buildRecord,
  LIMITS,
  MAX_SCREENSHOT_BYTES,
  MAX_TOTAL_SCREENSHOT_BYTES,
  screenshotPath,
  type FeedbackContext,
  type FeedbackDraft,
} from "../../src/lib/feedback.ts";

/* A fictional product owner on a fictional page (AGENTS.md §Cast). */
const context: FeedbackContext = {
  page: "/camp/request/new",
  role: "Project lead",
  moment: "Requests open · Tue 2 Mar",
  clock: "Tue 2 Mar, 09:00",
  theme: "light",
  element: { selector: "main > button", text: "Pay R 7 300", tag: "button", label: "" },
  viewport: "1280×800",
  userAgent: "Mozilla/5.0 (test)",
};

const bug: FeedbackDraft = {
  kind: "bug",
  title: "The total doesn't add up",
  note: "Two containers at R 3 650 each shows R 7 300, but the summary says R 3 650.",
  name: "Alice Hatter",
  verdict: "",
};

const proposal: FeedbackDraft = {
  kind: "proposal",
  title: "Decide: let camps share a container",
  note: "",
  name: "",
  verdict: "yes",
};

let env: RulesTestEnvironment;

before(async () => {
  env = await initializeTestEnvironment({
    // A demo- project id: the emulators never reach a real project.
    projectId: "demo-ab-container",
    firestore: { rules: readFileSync(new URL("../firestore.rules", import.meta.url), "utf8") },
    storage: { rules: readFileSync(new URL("../storage.rules", import.meta.url), "utf8") },
  });
});

after(async () => {
  await env?.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  await clearBucket();
});

/* rules-unit-testing hands out the compat SDK objects. The modular functions unwrap them
   (they call getModularInstance), so the casts only tell TypeScript what already works. */
function firestoreOf(ctx: RulesTestContext): Firestore {
  return ctx.firestore() as unknown as Firestore;
}

function storageOf(ctx: RulesTestContext): FirebaseStorage {
  return ctx.storage() as unknown as FirebaseStorage;
}

/** Empty the bucket. env.clearStorage() only deletes files at the top level, and every
 *  screenshot lives in a folder, so this walks the folders too. */
async function clearBucket() {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const walk = async (folder: StorageReference): Promise<void> => {
      const { items, prefixes } = await listAll(folder);
      await Promise.all([...items.map((item) => deleteObject(item)), ...prefixes.map(walk)]);
    };
    await walk(ref(storageOf(ctx)));
  });
}

/** What the browser sends: the record plus the server's clock. */
function sent(draft: FeedbackDraft = bug, screenshot: string | null = null): DocumentData {
  return { ...buildRecord(draft, context, screenshot), createdAt: serverTimestamp() };
}

/** Try to create feedback/{id} as a visitor: no sign-in, as in the demo. */
function create(data: DocumentData, id = "fb-0001") {
  const db = firestoreOf(env.unauthenticatedContext());
  return setDoc(doc(db, "feedback", id), data);
}

/** Put a record in place with the rules off, for the tests that read or change one, and
 *  for the uploads that need one to exist first. */
async function seedRecord(id = "fb-0001", screenshot: string | null = null) {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(firestoreOf(ctx), "feedback", id), sent(bug, screenshot));
  });
}

/** Set the running total of screenshot bytes, as the function keeps it. */
async function seedUsage(bytes: number) {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(firestoreOf(ctx), "meta", "usage"), { bytes });
  });
}

describe("firestore: creating feedback", () => {
  test("accepts a valid bug", async () => {
    await assertSucceeds(create(sent(bug)));
  });

  test("accepts something missing", async () => {
    await assertSucceeds(create(sent({ ...bug, kind: "missing" })));
  });

  test("accepts a proposal with a verdict and no note", async () => {
    await assertSucceeds(create(sent(proposal)));
  });

  test("accepts a record with no element picked", async () => {
    await assertSucceeds(create({ ...sent(), context: { ...context, element: null } }));
  });

  test("accepts the screenshot path for its own id, in each type", async () => {
    await assertSucceeds(create(sent(bug, screenshotPath("fb-0001", "image/png")), "fb-0001"));
    await assertSucceeds(create(sent(bug, screenshotPath("fb-0002", "image/jpeg")), "fb-0002"));
    await assertSucceeds(create(sent(bug, screenshotPath("fb-0003", "image/webp")), "fb-0003"));
  });

  test("accepts every field at its limit", async () => {
    const long = (n: number) => "x".repeat(n);
    const data = {
      ...sent({ ...bug, title: long(LIMITS.title), note: long(LIMITS.note), name: long(LIMITS.name) }),
      context: {
        page: long(LIMITS.page),
        role: long(LIMITS.role),
        moment: long(LIMITS.moment),
        clock: long(LIMITS.clock),
        theme: "dark",
        element: {
          selector: long(LIMITS.selector),
          text: long(LIMITS.text),
          tag: long(LIMITS.tag),
          label: long(LIMITS.label),
        },
        viewport: long(LIMITS.viewport),
        userAgent: long(LIMITS.userAgent),
      },
    };
    await assertSucceeds(create(data));
  });

  test("rejects a record with a field missing", async () => {
    const { name: _name, ...rest } = sent();
    await assertFails(create(rest));
  });

  test("rejects a record without createdAt", async () => {
    const { createdAt: _createdAt, ...rest } = sent();
    await assertFails(create(rest));
  });

  test("rejects an extra top-level field", async () => {
    await assertFails(create({ ...sent(), email: "alice@example.com" }));
  });

  test("rejects an extra context field", async () => {
    await assertFails(create({ ...sent(), context: { ...context, value: "typed text" } }));
  });

  test("rejects a context field missing", async () => {
    const { theme: _theme, ...rest } = context;
    await assertFails(create({ ...sent(), context: rest }));
  });

  test("rejects an extra element field", async () => {
    const element = { ...context.element!, value: "typed text" };
    await assertFails(create({ ...sent(), context: { ...context, element } }));
  });

  test("rejects a theme that isn't light or dark", async () => {
    await assertFails(create({ ...sent(), context: { ...context, theme: "blue" } }));
  });

  test("rejects a context field over its limit", async () => {
    await assertFails(create({ ...sent(), context: { ...context, page: "x".repeat(LIMITS.page + 1) } }));
  });

  test("rejects an element field over its limit", async () => {
    const element = { ...context.element!, selector: "x".repeat(LIMITS.selector + 1) };
    await assertFails(create({ ...sent(), context: { ...context, element } }));
  });

  test("rejects a kind it doesn't know", async () => {
    await assertFails(create({ ...sent(), kind: "praise" }));
  });

  test("rejects a title too short", async () => {
    await assertFails(create({ ...sent(), title: "ab" }));
  });

  test("rejects a title of only spaces", async () => {
    await assertFails(create({ ...sent(), title: "     " }));
  });

  test("rejects a title too long", async () => {
    await assertFails(create({ ...sent(), title: "x".repeat(LIMITS.title + 1) }));
  });

  test("rejects a title that isn't a string", async () => {
    await assertFails(create({ ...sent(), title: 12345 }));
  });

  test("rejects an empty note on a bug", async () => {
    await assertFails(create({ ...sent(), note: "" }));
  });

  test("rejects an empty note on something missing", async () => {
    await assertFails(create({ ...sent({ ...bug, kind: "missing" }), note: "" }));
  });

  test("rejects a note over the limit", async () => {
    await assertFails(create({ ...sent(), note: "x".repeat(LIMITS.note + 1) }));
  });

  test("rejects a name over the limit", async () => {
    await assertFails(create({ ...sent(), name: "x".repeat(LIMITS.name + 1) }));
  });

  test("rejects a verdict on a bug", async () => {
    await assertFails(create({ ...sent(), verdict: "yes" }));
  });

  test("rejects a proposal without a verdict", async () => {
    await assertFails(create({ ...sent(proposal), verdict: "" }));
  });

  test("rejects a verdict it doesn't know", async () => {
    await assertFails(create({ ...sent(proposal), verdict: "maybe" }));
  });

  test("rejects a status other than new", async () => {
    await assertFails(create({ ...sent(), status: "filed" }));
  });

  test("rejects the browser's clock for createdAt", async () => {
    await assertFails(create({ ...sent(), createdAt: Timestamp.fromDate(new Date("2026-03-02T07:00:00Z")) }));
  });

  test("rejects a screenshot path for a different record", async () => {
    await assertFails(create(sent(bug, screenshotPath("fb-other", "image/png")), "fb-0001"));
  });

  test("rejects a screenshot path outside feedback/", async () => {
    await assertFails(create(sent(bug, "elsewhere/fb-0001/screenshot.png"), "fb-0001"));
  });

  test("rejects a write anywhere else", async () => {
    const db = firestoreOf(env.unauthenticatedContext());
    await assertFails(setDoc(doc(db, "camps", "camp-404"), { name: "Camp 404" }));
  });
});

describe("firestore: everything else on feedback", () => {
  test("denies reading a record", async () => {
    await seedRecord();
    await assertFails(getDoc(doc(firestoreOf(env.unauthenticatedContext()), "feedback", "fb-0001")));
  });

  test("denies listing the records", async () => {
    await seedRecord();
    await assertFails(getDocs(collection(firestoreOf(env.unauthenticatedContext()), "feedback")));
  });

  test("denies changing a record", async () => {
    await seedRecord();
    const db = firestoreOf(env.unauthenticatedContext());
    await assertFails(updateDoc(doc(db, "feedback", "fb-0001"), { status: "new" }));
  });

  test("denies overwriting a record with a valid one", async () => {
    await seedRecord();
    await assertFails(create(sent()));
  });

  test("denies deleting a record", async () => {
    await seedRecord();
    await assertFails(deleteDoc(doc(firestoreOf(env.unauthenticatedContext()), "feedback", "fb-0001")));
  });
});

describe("firestore: meta/ is the function's", () => {
  test("denies reading meta/usage", async () => {
    await seedUsage(1024);
    await assertFails(getDoc(doc(firestoreOf(env.unauthenticatedContext()), "meta", "usage")));
  });

  test("denies creating meta/usage", async () => {
    const db = firestoreOf(env.unauthenticatedContext());
    await assertFails(setDoc(doc(db, "meta", "usage"), { bytes: 0 }));
  });

  test("denies changing meta/usage", async () => {
    await seedUsage(MAX_TOTAL_SCREENSHOT_BYTES);
    const db = firestoreOf(env.unauthenticatedContext());
    await assertFails(updateDoc(doc(db, "meta", "usage"), { bytes: 0 }));
  });

  test("denies deleting meta/usage", async () => {
    await seedUsage(MAX_TOTAL_SCREENSHOT_BYTES);
    await assertFails(deleteDoc(doc(firestoreOf(env.unauthenticatedContext()), "meta", "usage")));
  });
});

/* Storage. A few bytes stand in for an image: the rules look at the size and the declared
   type, not the contents. The browser writes the record first, naming the file, then
   uploads it, so most tests put a record in place before they upload. */

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const pngPath = screenshotPath("fb-0001", "image/png");

/** Upload as a visitor, as the browser does: the type, and nothing else unless a test adds it. */
function upload(path: string, data: Uint8Array, contentType: string, extra: UploadMetadata = {}) {
  const storage = storageOf(env.unauthenticatedContext());
  return uploadBytes(ref(storage, path), data, { contentType, ...extra });
}

async function seedScreenshot(path = pngPath) {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await uploadBytes(ref(storageOf(ctx), path), png, { contentType: "image/png" });
  });
}

describe("storage: uploading a screenshot", () => {
  test("accepts the browser's flow: the record first, then the png it names", async () => {
    await assertSucceeds(create(sent(bug, pngPath), "fb-0001"));
    await assertSucceeds(upload(pngPath, png, "image/png"));
  });

  test("accepts a jpg and a webp", async () => {
    const jpg = screenshotPath("fb-0002", "image/jpeg");
    const webp = screenshotPath("fb-0003", "image/webp");
    await seedRecord("fb-0002", jpg);
    await seedRecord("fb-0003", webp);
    await assertSucceeds(upload(jpg, png, "image/jpeg"));
    await assertSucceeds(upload(webp, png, "image/webp"));
  });

  test("rejects an upload with no record", async () => {
    await assertFails(upload(pngPath, png, "image/png"));
  });

  test("rejects an upload when the record has no screenshot", async () => {
    await seedRecord("fb-0001", null);
    await assertFails(upload(pngPath, png, "image/png"));
  });

  test("rejects an upload when the record names another type", async () => {
    await seedRecord("fb-0001", screenshotPath("fb-0001", "image/jpeg"));
    await assertFails(upload(pngPath, png, "image/png"));
  });

  test("rejects an upload into another record's folder", async () => {
    await seedRecord("fb-0001", pngPath);
    await assertFails(upload(screenshotPath("fb-0002", "image/png"), png, "image/png"));
  });

  test("accepts exactly the size limit", async () => {
    await seedRecord("fb-0001", pngPath);
    await assertSucceeds(upload(pngPath, new Uint8Array(MAX_SCREENSHOT_BYTES), "image/png"));
  });

  test("rejects one byte over the size limit", async () => {
    await seedRecord("fb-0001", pngPath);
    await assertFails(upload(pngPath, new Uint8Array(MAX_SCREENSHOT_BYTES + 1), "image/png"));
  });

  test("rejects a type that isn't an image we accept", async () => {
    await seedRecord("fb-0001", pngPath);
    await assertFails(upload(pngPath, png, "text/html"));
  });

  test("rejects a type that doesn't match the ending", async () => {
    const webp = screenshotPath("fb-0002", "image/webp");
    await seedRecord("fb-0001", pngPath);
    await seedRecord("fb-0002", webp);
    await assertFails(upload(pngPath, png, "image/jpeg"));
    await assertFails(upload(webp, png, "image/png"));
  });

  test("rejects another file name in a record's folder", async () => {
    await seedRecord("fb-0001", pngPath);
    await assertFails(upload("feedback/fb-0001/page.png", png, "image/png"));
    await assertFails(upload("feedback/fb-0001/screenshot.gif", png, "image/gif"));
  });

  test("rejects a file deeper in a record's folder", async () => {
    await seedRecord("fb-0001", pngPath);
    await assertFails(upload("feedback/fb-0001/extra/screenshot.png", png, "image/png"));
  });

  test("rejects a path outside feedback/", async () => {
    await seedRecord("fb-0001", pngPath);
    await assertFails(upload("uploads/fb-0001/screenshot.png", png, "image/png"));
    await assertFails(upload("screenshot.png", png, "image/png"));
  });
});

describe("storage: the metadata on an upload", () => {
  beforeEach(async () => {
    await seedRecord("fb-0001", pngPath);
  });

  test("accepts an upload that sets only the type", async () => {
    await assertSucceeds(upload(pngPath, png, "image/png"));
  });

  // What Firebase's real service sets on every upload before the rules run (seen on a real
  // upload to the demo project). The emulator leaves both empty, so they are sent here.
  test("accepts the disposition and encoding Firebase's service sets itself", async () => {
    await assertSucceeds(
      upload(pngPath, png, "image/png", {
        contentDisposition: "inline; filename*=utf-8''screenshot.png",
        contentEncoding: "identity",
      }),
    );
  });

  test("rejects a contentDisposition", async () => {
    await assertFails(upload(pngPath, png, "image/png", { contentDisposition: "attachment; filename=a.html" }));
  });

  test("rejects an inline disposition that names another file", async () => {
    await assertFails(upload(pngPath, png, "image/png", { contentDisposition: "inline; filename*=utf-8''invoice.html" }));
    await assertFails(upload(pngPath, png, "image/png", { contentDisposition: "attachment; filename*=utf-8''screenshot.png" }));
  });

  test("rejects a contentEncoding", async () => {
    await assertFails(upload(pngPath, png, "image/png", { contentEncoding: "gzip" }));
  });

  test("rejects custom metadata", async () => {
    await assertFails(upload(pngPath, png, "image/png", { customMetadata: { note: "hello" } }));
  });

  // The rules refuse these two as well, but the emulator never passes them to the rules,
  // so an upload that sets them succeeds here. Skipped rather than left to pass wrongly.
  const notInEmulator = "the Storage emulator doesn't pass cacheControl or contentLanguage to the rules";

  test("rejects a cacheControl", { skip: notInEmulator }, async () => {
    await assertFails(upload(pngPath, png, "image/png", { cacheControl: "public, max-age=31536000" }));
  });

  test("rejects a contentLanguage", { skip: notInEmulator }, async () => {
    await assertFails(upload(pngPath, png, "image/png", { contentLanguage: "en" }));
  });
});

describe("storage: the 500 MB quota", () => {
  beforeEach(async () => {
    await seedRecord("fb-0001", pngPath);
  });

  test("accepts an upload before there is a running total", async () => {
    await assertSucceeds(upload(pngPath, png, "image/png"));
  });

  test("accepts an upload that brings the total to exactly the quota", async () => {
    await seedUsage(MAX_TOTAL_SCREENSHOT_BYTES - 1024);
    await assertSucceeds(upload(pngPath, new Uint8Array(1024), "image/png"));
  });

  test("rejects an upload that would go over the quota", async () => {
    await seedUsage(MAX_TOTAL_SCREENSHOT_BYTES - 1024);
    await assertFails(upload(pngPath, new Uint8Array(2048), "image/png"));
  });
});

describe("storage: everything else on a screenshot", () => {
  beforeEach(async () => {
    await seedRecord("fb-0001", pngPath);
  });

  test("denies reading a screenshot", async () => {
    await seedScreenshot();
    const storage = storageOf(env.unauthenticatedContext());
    await assertFails(getDownloadURL(ref(storage, pngPath)));
    await assertFails(getMetadata(ref(storage, pngPath)));
  });

  test("denies replacing a screenshot", async () => {
    await seedScreenshot();
    await assertFails(upload(pngPath, png, "image/png"));
  });

  test("denies deleting a screenshot", async () => {
    await seedScreenshot();
    await assertFails(deleteObject(ref(storageOf(env.unauthenticatedContext()), pngPath)));
  });

  test("denies listing the screenshots", async () => {
    await seedScreenshot();
    await assertFails(listAll(ref(storageOf(env.unauthenticatedContext()), "feedback/fb-0001")));
  });
});
