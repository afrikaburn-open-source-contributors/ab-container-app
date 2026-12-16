/* The three GitHub calls this function makes, as a GitHub App (ENG-004).

   Written with node:crypto and fetch rather than Octokit, so the function has no
   dependencies beyond the two Firebase packages. `fetch` is a parameter so the tests can
   watch what is sent without calling GitHub.

   Nothing secret ever goes into an error or a log line: an error names the call, the
   status and a short piece of GitHub's reply, with any token cut out of it. */

import { createSign } from "node:crypto";

export type Fetch = typeof fetch;

const API = "https://api.github.com";
const USER_AGENT = "ab-container-app-feedback-function";
const TIMEOUT_MS = 15_000;

function base64url(value: string | Buffer): string {
  return Buffer.from(value).toString("base64url");
}

/** A secret stored with `\n` typed out (as some tools paste it) is turned back into a PEM. */
export function normalisePem(pem: string): string {
  return pem.includes("\\n") ? pem.replace(/\\n/g, "\n") : pem;
}

/** The JSON Web Token a GitHub App signs to prove who it is. `now` is in seconds since the
 *  epoch. GitHub allows ten minutes at most; the issue time is set a minute back to allow
 *  for clock drift, as GitHub's documentation suggests. */
export function appJwt(appId: string, privateKeyPem: string, now: number): string {
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64url(JSON.stringify({ iat: now - 60, exp: now + 540, iss: appId }));
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${payload}`);
  const signature = signer.sign(normalisePem(privateKeyPem)).toString("base64url");
  return `${header}.${payload}.${signature}`;
}

function headers(auth: string): Record<string, string> {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${auth}`,
    "Content-Type": "application/json",
    "User-Agent": USER_AGENT,
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

/** Cut every secret out of a piece of text, then shorten it. */
export function redact(text: string, secrets: readonly string[], max = 200): string {
  let out = text;
  for (const secret of secrets) {
    if (secret.length >= 8) out = out.split(secret).join("[redacted]");
  }
  out = out.replace(/\s+/g, " ").trim();
  return out.length > max ? out.slice(0, max - 1) + "…" : out;
}

async function call(
  fetchFn: Fetch,
  method: string,
  path: string,
  auth: string,
  body: unknown,
  secrets: readonly string[],
): Promise<unknown> {
  const where = `GitHub ${method} ${path}`;
  let res: Response;
  try {
    res = await fetchFn(API + path, {
      method,
      headers: headers(auth),
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    throw new Error(`${where} did not answer: ${redact(reason, secrets)}`);
  }
  const text = await res.text().catch(() => "");
  if (!res.ok) throw new Error(`${where} failed: ${res.status} ${redact(text, secrets)}`);
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error(`${where} answered ${res.status} with something that is not JSON`);
  }
}

export interface AppCredentials {
  appId: string;
  privateKeyPem: string;
  installationId: string;
}

/** A short-lived token for the App's installation (an hour, from GitHub), narrowed to one
 *  repository and to the two permissions the function needs, whatever else the App is
 *  later given. `repo` is `owner/name`. */
export async function installationToken(
  creds: AppCredentials,
  repo: string,
  fetchFn: Fetch = fetch,
  now: number = Math.floor(Date.now() / 1000),
): Promise<string> {
  if (!/^\d+$/.test(creds.installationId)) throw new Error("GITHUB_APP_INSTALLATION_ID is not a number");
  if (creds.appId.trim().length === 0) throw new Error("GITHUB_APP_ID is empty");
  const repoName = repoNameOf(repo);
  const jwt = appJwt(creds.appId, creds.privateKeyPem, now);
  const data = await call(
    fetchFn,
    "POST",
    `/app/installations/${creds.installationId}/access_tokens`,
    jwt,
    { repositories: [repoName], permissions: { issues: "write", metadata: "read" } },
    [jwt, creds.privateKeyPem],
  );
  const token = (data as { token?: unknown } | null)?.token;
  if (typeof token !== "string" || token.length === 0) throw new Error("GitHub gave no installation token");
  return token;
}

export interface NewIssue {
  title: string;
  body: string;
  labels: string[];
}

export interface CreatedIssue {
  number: number;
  url: string;
}

/** The name part of `owner/name`; throws if `repo` is not that shape. */
export function repoNameOf(repo: string): string {
  const m = /^[A-Za-z0-9_.-]+\/([A-Za-z0-9_.-]+)$/.exec(repo);
  if (!m || !m[1]) throw new Error("GITHUB_REPO is not owner/name");
  return m[1];
}

/** Open an issue. `repo` is `owner/name`. */
export async function createIssue(
  token: string,
  repo: string,
  issue: NewIssue,
  fetchFn: Fetch = fetch,
): Promise<CreatedIssue> {
  repoNameOf(repo);
  const data = await call(fetchFn, "POST", `/repos/${repo}/issues`, token, issue, [token]);
  const { number, html_url } = (data ?? {}) as { number?: unknown; html_url?: unknown };
  if (typeof number !== "number" || typeof html_url !== "string") throw new Error("GitHub's reply had no issue number");
  return { number, url: html_url };
}
