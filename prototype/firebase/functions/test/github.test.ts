import { test } from "node:test";
import assert from "node:assert/strict";
import { createVerify, generateKeyPairSync } from "node:crypto";
import { appJwt, createIssue, installationToken, normalisePem, type Fetch } from "../src/github.ts";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const PEM = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
const NOW = 1_800_000_000;
const REPO = "afrikaburn-open-source-contributors/ab-container-app";

function decode(part: string): unknown {
  return JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
}

interface Sent {
  url: string;
  init: RequestInit;
}

/** A fetch that records what it was asked and answers with `status` and `body`. */
function fakeFetch(status: number, body: unknown): { fetchFn: Fetch; sent: Sent[] } {
  const sent: Sent[] = [];
  const fetchFn = (async (url: string | URL | Request, init?: RequestInit) => {
    sent.push({ url: String(url), init: init ?? {} });
    return new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
  }) as Fetch;
  return { fetchFn, sent };
}

function headersOf(init: RequestInit): Record<string, string> {
  return init.headers as Record<string, string>;
}

test("appJwt: RS256 header, iat a minute back, exp nine minutes on, iss the App ID", () => {
  const jwt = appJwt("123456", PEM, NOW);
  const [header, payload, signature] = jwt.split(".");
  assert.ok(header && payload && signature);
  assert.deepEqual(decode(header), { alg: "RS256", typ: "JWT" });
  assert.deepEqual(decode(payload), { iat: NOW - 60, exp: NOW + 540, iss: "123456" });
});

test("appJwt: the signature verifies with the public key, and not after tampering", () => {
  const jwt = appJwt("123456", PEM, NOW);
  const [header, payload, signature] = jwt.split(".") as [string, string, string];
  const verify = (data: string) =>
    createVerify("RSA-SHA256").update(data).verify(publicKey, Buffer.from(signature, "base64url"));
  assert.equal(verify(`${header}.${payload}`), true);
  const forged = Buffer.from(JSON.stringify({ iat: NOW - 60, exp: NOW + 99999, iss: "123456" })).toString("base64url");
  assert.equal(verify(`${header}.${forged}`), false);
});

test("appJwt: accepts a key stored with its newlines typed out as \\n", () => {
  const typedOut = PEM.replace(/\n/g, "\\n");
  assert.equal(normalisePem(typedOut), PEM);
  assert.doesNotThrow(() => appJwt("123456", typedOut, NOW));
});

test("installationToken: POSTs to the installation's access_tokens with the JWT, narrowed to one repo", async () => {
  const { fetchFn, sent } = fakeFetch(201, { token: "ghs_faketoken1234567890", expires_at: "2027-01-01T00:00:00Z" });
  const token = await installationToken({ appId: "123456", privateKeyPem: PEM, installationId: "987" }, REPO, fetchFn, NOW);
  assert.equal(token, "ghs_faketoken1234567890");
  assert.equal(sent.length, 1);
  const [call] = sent as [Sent];
  assert.equal(call.url, "https://api.github.com/app/installations/987/access_tokens");
  assert.equal(call.init.method, "POST");
  const h = headersOf(call.init);
  assert.equal(h.Accept, "application/vnd.github+json");
  assert.equal(h["X-GitHub-Api-Version"], "2022-11-28");
  assert.ok(h["User-Agent"]);
  assert.equal(h.Authorization, `Bearer ${appJwt("123456", PEM, NOW)}`);
  assert.deepEqual(JSON.parse(String(call.init.body)), {
    repositories: ["ab-container-app"],
    permissions: { issues: "write", metadata: "read" },
  });
});

test("installationToken: refuses a repo that is not owner/name, before any call", async () => {
  const { fetchFn, sent } = fakeFetch(201, { token: "x" });
  await assert.rejects(installationToken({ appId: "1", privateKeyPem: PEM, installationId: "987" }, "just-a-name", fetchFn, NOW));
  assert.equal(sent.length, 0);
});

test("installationToken: an error says the status but never the JWT or the key", async () => {
  const jwt = appJwt("123456", PEM, NOW);
  // A reply that echoes the JWT, to prove it is cut out.
  const { fetchFn } = fakeFetch(401, { message: `Bad credentials for ${jwt}` });
  await assert.rejects(
    installationToken({ appId: "123456", privateKeyPem: PEM, installationId: "987" }, REPO, fetchFn, NOW),
    (err: Error) => {
      assert.match(err.message, /401/);
      assert.match(err.message, /Bad credentials/);
      assert.ok(!err.message.includes(jwt), "the JWT leaked into the error");
      assert.ok(!err.message.includes("PRIVATE KEY"), "the key leaked into the error");
      return true;
    },
  );
});

test("installationToken: refuses an installation id that is not a number, before any call", async () => {
  const { fetchFn, sent } = fakeFetch(201, { token: "x" });
  await assert.rejects(installationToken({ appId: "1", privateKeyPem: PEM, installationId: "../repos" }, REPO, fetchFn, NOW));
  assert.equal(sent.length, 0);
});

const ISSUE = { title: "Feedback: a title", body: "A body", labels: ["type: bug", "needs-triage"] };

test("createIssue: POSTs title, body and labels to the repo with the token", async () => {
  const { fetchFn, sent } = fakeFetch(201, {
    number: 42,
    html_url: "https://github.com/afrikaburn-open-source-contributors/ab-container-app/issues/42",
  });
  const created = await createIssue("ghs_faketoken1234567890", "afrikaburn-open-source-contributors/ab-container-app", ISSUE, fetchFn);
  assert.deepEqual(created, {
    number: 42,
    url: "https://github.com/afrikaburn-open-source-contributors/ab-container-app/issues/42",
  });
  const [call] = sent as [Sent];
  assert.equal(call.url, "https://api.github.com/repos/afrikaburn-open-source-contributors/ab-container-app/issues");
  assert.equal(call.init.method, "POST");
  const h = headersOf(call.init);
  assert.equal(h.Authorization, "Bearer ghs_faketoken1234567890");
  assert.equal(h.Accept, "application/vnd.github+json");
  assert.equal(h["X-GitHub-Api-Version"], "2022-11-28");
  assert.deepEqual(JSON.parse(String(call.init.body)), ISSUE);
});

test("createIssue: an error carries the status and some of the reply, never the token", async () => {
  const token = "ghs_faketoken1234567890";
  const { fetchFn } = fakeFetch(422, `{"message":"Validation Failed","token":"${token}"}`);
  await assert.rejects(createIssue(token, "a/b", ISSUE, fetchFn), (err: Error) => {
    assert.match(err.message, /422/);
    assert.match(err.message, /Validation Failed/);
    assert.ok(!err.message.includes(token), "the token leaked into the error");
    return true;
  });
});

test("createIssue: a long error reply is cut short", async () => {
  const { fetchFn } = fakeFetch(500, "x".repeat(10_000));
  await assert.rejects(createIssue("ghs_faketoken1234567890", "a/b", ISSUE, fetchFn), (err: Error) => {
    assert.match(err.message, /500/);
    assert.ok(err.message.length < 400, `error is ${err.message.length} characters`);
    return true;
  });
});

test("createIssue: a network failure is reported without the token", async () => {
  const token = "ghs_faketoken1234567890";
  const fetchFn = (async () => {
    throw new Error(`socket hang up while sending ${token}`);
  }) as Fetch;
  await assert.rejects(createIssue(token, "a/b", ISSUE, fetchFn), (err: Error) => {
    assert.match(err.message, /did not answer/);
    assert.ok(!err.message.includes(token));
    return true;
  });
});

test("createIssue: refuses a repo that is not owner/name, before any call", async () => {
  const { fetchFn, sent } = fakeFetch(201, {});
  await assert.rejects(createIssue("t", "a/b/../c", ISSUE, fetchFn));
  assert.equal(sent.length, 0);
});
