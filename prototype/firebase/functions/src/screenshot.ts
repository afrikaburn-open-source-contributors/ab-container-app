/* Screenshots: their download token and the running total of their size (ENG-004).

   When the browser uploads a screenshot, Firebase hands it back a download token, and with
   that token anyone could fetch the file: the bucket would be free hosting for whatever was
   uploaded. So as soon as a screenshot lands, its token is replaced with a fresh one that
   only this function knows, and that one goes in the issue. Rotation happens once per file:
   the storage trigger and the record trigger may both try, and a metageneration
   precondition lets only the first one win; the other reads the winner's token.

   The running total in meta/usage is what storage.rules checks against
   MAX_TOTAL_SCREENSHOT_BYTES. Every I/O step is passed in, so the tests run without
   Firebase. */

import { screenshotRecordId } from "./record.ts";

/** Custom metadata set alongside the rotated token. A browser cannot update an object's
 *  metadata (storage.rules), so marker plus a metageneration above 1 means this function
 *  rotated it. */
export const ROTATED_MARK = "feedbackTokenRotated";

export interface ObjectMeta {
  metageneration: number;
  metadata: Record<string, unknown>;
}

export interface TokenIo {
  /** The object's metadata, or null if there is no such object. */
  read(): Promise<ObjectMeta | null>;
  /** Write the token and marker if the metageneration still matches. False means it did
   *  not (someone else changed the metadata first). */
  write(token: string, ifMetagenerationMatch: number): Promise<boolean>;
}

function firstToken(meta: ObjectMeta): string {
  const tokens = meta.metadata.firebaseStorageDownloadTokens;
  return typeof tokens === "string" ? (tokens.split(",")[0] ?? "").trim() : "";
}

export function isRotated(meta: ObjectMeta): boolean {
  return meta.metadata[ROTATED_MARK] === "1" && meta.metageneration > 1 && firstToken(meta) !== "";
}

/** The object's download token, rotating it first if nobody has. Null if the object is
 *  not there. */
export async function rotatedToken(io: TokenIo, newToken: () => string): Promise<string | null> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const meta = await io.read();
    if (meta === null) return null;
    if (isRotated(meta)) return firstToken(meta);
    const token = newToken();
    if (await io.write(token, meta.metageneration)) return token;
    // Lost the race: read again and use the winner's token.
  }
  throw new Error("could not settle the screenshot's download token");
}

export interface StorageEventSteps {
  tokenIo(path: string): TokenIo;
  newToken(): string;
  /** Add `bytes` (negative to subtract) to meta/usage.bytes, creating it if absent. */
  addUsage(bytes: number): Promise<void>;
  logError(message: string, fields: Record<string, unknown>): void;
}

/** GCS sends sizes as text; anything that isn't a whole number of bytes counts as 0. */
export function sizeOf(value: unknown): number {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}

/** A screenshot has landed: kill the uploader's token and count its size. Other objects are
 *  ignored. Errors are logged, not thrown: retries are off. */
export async function onScreenshotFinalized(
  object: { name: string; size: unknown },
  steps: StorageEventSteps,
): Promise<"ignored" | "done" | "failed"> {
  if (screenshotRecordId(object.name) === null) return "ignored";
  let ok = true;
  try {
    await rotatedToken(steps.tokenIo(object.name), steps.newToken);
  } catch (err) {
    ok = false;
    steps.logError("Could not rotate a screenshot's download token", { path: object.name, error: String(err) });
  }
  try {
    await steps.addUsage(sizeOf(object.size));
  } catch (err) {
    ok = false;
    steps.logError("Could not add a screenshot to the storage total", { path: object.name, error: String(err) });
  }
  return ok ? "done" : "failed";
}

/** A screenshot was deleted: take its size off the total. */
export async function onScreenshotDeleted(
  object: { name: string; size: unknown },
  steps: StorageEventSteps,
): Promise<"ignored" | "done" | "failed"> {
  if (screenshotRecordId(object.name) === null) return "ignored";
  try {
    await steps.addUsage(-sizeOf(object.size));
    return "done";
  } catch (err) {
    steps.logError("Could not take a screenshot off the storage total", { path: object.name, error: String(err) });
    return "failed";
  }
}
