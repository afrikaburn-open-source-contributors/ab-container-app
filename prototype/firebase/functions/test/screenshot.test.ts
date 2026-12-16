import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isRotated,
  onScreenshotDeleted,
  onScreenshotFinalized,
  ROTATED_MARK,
  rotatedToken,
  sizeOf,
  type ObjectMeta,
  type StorageEventSteps,
  type TokenIo,
} from "../src/screenshot.ts";

const ID = "Fb7kQ2mN9xLp3RtV1sWz";
const PATH = `feedback/${ID}/screenshot.png`;

/** One object in a pretend bucket, with GCS's metageneration precondition. */
function bucketObject(initial: ObjectMeta | null) {
  const state = { meta: initial ? structuredClone(initial) : null, writes: 0 };
  const io: TokenIo = {
    read: async () => (state.meta ? structuredClone(state.meta) : null),
    write: async (token, ifMetagenerationMatch) => {
      if (!state.meta || state.meta.metageneration !== ifMetagenerationMatch) return false;
      state.writes++;
      state.meta = {
        metageneration: state.meta.metageneration + 1,
        metadata: { ...state.meta.metadata, firebaseStorageDownloadTokens: token, [ROTATED_MARK]: "1" },
      };
      return true;
    },
  };
  return { state, io };
}

const uploaded = (): ObjectMeta => ({ metageneration: 1, metadata: { firebaseStorageDownloadTokens: "uploader-token" } });

let counter = 0;
const newToken = () => `fresh-${++counter}`;

test("a new upload's token is replaced, once", async () => {
  const { state, io } = bucketObject(uploaded());
  const token = await rotatedToken(io, newToken);
  assert.ok(token?.startsWith("fresh-"), String(token));
  assert.notEqual(token, "uploader-token");
  assert.equal(state.meta?.metadata.firebaseStorageDownloadTokens, token);
  // A second caller gets the same token and writes nothing.
  assert.equal(await rotatedToken(io, newToken), token);
  assert.equal(state.writes, 1);
});

test("two callers racing: the loser uses the winner's token", async () => {
  const { state, io } = bucketObject(uploaded());
  // The other trigger writes between this caller's read and its write.
  let raced = false;
  const racing: TokenIo = {
    read: io.read,
    write: async (token, gen) => {
      if (!raced) {
        raced = true;
        await io.write("winner-token", gen);
      }
      return io.write(token, gen);
    },
  };
  assert.equal(await rotatedToken(racing, newToken), "winner-token");
  assert.equal(state.meta?.metadata.firebaseStorageDownloadTokens, "winner-token");
  assert.equal(state.writes, 1);
});

test("a missing object gives null; one that never settles throws", async () => {
  assert.equal(await rotatedToken(bucketObject(null).io, newToken), null);
  const stuck: TokenIo = { read: async () => uploaded(), write: async () => false };
  await assert.rejects(rotatedToken(stuck, newToken), /could not settle/);
});

test("the marker alone does not count as rotated: the uploader cannot set metadata, but check anyway", () => {
  assert.equal(isRotated({ metageneration: 1, metadata: { firebaseStorageDownloadTokens: "t", [ROTATED_MARK]: "1" } }), false);
  assert.equal(isRotated({ metageneration: 2, metadata: { firebaseStorageDownloadTokens: "t" } }), false);
  assert.equal(isRotated({ metageneration: 2, metadata: { [ROTATED_MARK]: "1" } }), false);
  assert.equal(isRotated({ metageneration: 2, metadata: { firebaseStorageDownloadTokens: "t", [ROTATED_MARK]: "1" } }), true);
});

test("sizeOf: GCS sizes come as text; anything else counts as 0", () => {
  assert.equal(sizeOf("2048"), 2048);
  assert.equal(sizeOf(12), 12);
  for (const bad of ["", "-5", "1.5", "abc", null, undefined, Number.NaN, 2 ** 60]) assert.equal(sizeOf(bad), 0, String(bad));
});

function storageSteps(io: TokenIo, overrides: Partial<StorageEventSteps> = {}) {
  const log = { usage: [] as number[], errors: [] as string[] };
  const steps: StorageEventSteps = {
    tokenIo: () => io,
    newToken,
    addUsage: async (bytes) => {
      log.usage.push(bytes);
    },
    logError: (message) => {
      log.errors.push(message);
    },
    ...overrides,
  };
  return { steps, log };
}

test("finalized screenshot: token rotated and its size added to the total", async () => {
  const { state, io } = bucketObject(uploaded());
  const { steps, log } = storageSteps(io);
  assert.equal(await onScreenshotFinalized({ name: PATH, size: "51200" }, steps), "done");
  assert.notEqual(state.meta?.metadata.firebaseStorageDownloadTokens, "uploader-token");
  assert.deepEqual(log.usage, [51200]);
});

test("deleted screenshot: its size comes off the total", async () => {
  const { steps, log } = storageSteps(bucketObject(null).io);
  assert.equal(await onScreenshotDeleted({ name: PATH, size: "51200" }, steps), "done");
  assert.deepEqual(log.usage, [-51200]);
});

test("objects that are not feedback screenshots are left alone", async () => {
  const { state, io } = bucketObject(uploaded());
  const { steps, log } = storageSteps(io);
  for (const name of ["feedback/x/other.png", "elsewhere/screenshot.png", `feedback/${ID}/screenshot.gif`, `feedback/../${ID}/screenshot.png`]) {
    assert.equal(await onScreenshotFinalized({ name, size: "10" }, steps), "ignored", name);
    assert.equal(await onScreenshotDeleted({ name, size: "10" }, steps), "ignored", name);
  }
  assert.deepEqual(log.usage, []);
  assert.equal(state.writes, 0);
});

test("a failed rotation is logged and the size still counted; nothing is thrown", async () => {
  const stuck: TokenIo = {
    read: async () => uploaded(),
    write: async () => {
      throw new Error("permission denied");
    },
  };
  const { steps, log } = storageSteps(stuck);
  assert.equal(await onScreenshotFinalized({ name: PATH, size: "100" }, steps), "failed");
  assert.deepEqual(log.usage, [100]);
  assert.equal(log.errors.length, 1);
});

test("a failed count is logged, not thrown", async () => {
  const { steps, log } = storageSteps(bucketObject(uploaded()).io, {
    addUsage: async () => {
      throw new Error("firestore unavailable");
    },
  });
  assert.equal(await onScreenshotFinalized({ name: PATH, size: "100" }, steps), "failed");
  assert.equal(await onScreenshotDeleted({ name: PATH, size: "100" }, steps), "failed");
  assert.equal(log.errors.length, 2);
});
