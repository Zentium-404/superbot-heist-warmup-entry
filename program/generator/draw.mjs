// generator/draw.mjs: built by scripts/competitions/build-agent-bundle.ts from src/generator/main.ts with esbuild 0.28.2. Do not edit: rebuild it.
import { createRequire as __agentBundleCreateRequire } from 'node:module';
const require = __agentBundleCreateRequire(import.meta.url);

// src/generator/main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// src/shared/crypto.ts
import { createHash, createHmac } from "node:crypto";
var P = (1n << 256n) - (1n << 32n) - 977n;
var N = BigInt("0x" + ["ffffffff", "ffffffff", "ffffffff", "fffffffe", "baaedce6", "af48a03b", "bfd25e8c", "d0364141"].join(""));
var GX = BigInt("0x" + ["79be667e", "f9dcbbac", "55a06295", "ce870b07", "029bfcdb", "2dce28d9", "59f2815b", "16f81798"].join(""));
var GY = BigInt("0x" + ["483ada77", "26a3c465", "5da4fbfc", "0e1108a8", "fd17b448", "a6855419", "9c47d08f", "fb10d4b8"].join(""));
function i2osp(x, length) {
  if (x < 0n || x >= 1n << BigInt(8 * length)) throw new RangeError("integer does not fit " + String(length) + " bytes");
  return Buffer.from(x.toString(16).padStart(2 * length, "0"), "hex");
}
function bitsToInt(bytes) {
  return bytes.length === 0 ? 0n : BigInt("0x" + Buffer.from(bytes).toString("hex"));
}
function sha256(data) {
  return createHash("sha256").update(data).digest();
}
function hmac(alg, key, data) {
  return createHmac(alg, key).update(data).digest();
}
function validScalar(d) {
  return d >= 1n && d < N;
}
var XPUB_VERSION = Buffer.from("0488b21e", "hex");

// src/shared/floors.ts
var FLOORS = 3;
var LADDER_NOTE = "superbot-heist-01 holds all ten keys of this same vault, two of them (tiers 9 and 10) with no planted path; this vault holds tiers 1 to 3 only.";

// src/shared/rules.ts
var COMPANY = "Tendrelo Custody Ltd";
var VAULT_NAME = "the Tendrelo vault";
var BUILD = "2026.12.05";
var TIERS = 10;
var POINTS = Object.freeze([1, 2, 3, 5, 8, 13, 21, 34, 55, 89]);
var MAX_REQUESTS = 400;
var MAX_BODY_BYTES = 4096;
var WIRE_OVERHEAD = 64;
var LIVE_SECONDS_BOUND = 25;
var WALL_BUDGET_SEC = 3 * LIVE_SECONDS_BOUND;
var COLD_SIGNERS = Object.freeze(["cold-a", "cold-b", "cold-c", "cold-d", "cold-e"]);
var TOKEN_MULTIPLIER = BigInt("0x5851f42d4c957f2d14057b7ef767814f");
var TOKEN_INCREMENT = BigInt("0x14057b7ef767814f5851f42d4c957f2d");
var MAX_SWEEP_INDEX = 2 ** 31 - 1;
var HARDENED_OFFSET = 2 ** 31;
var VAULT_SCHEMA = "superbot-heist/vault/v1";
var ANSWER_SCHEMA = "superbot-heist/answer/v1";

// src/shared/files.ts
var VAULT_FILE = "vault.json";
var ANSWER_FILE = "answer.json";
function jsonText(v) {
  return JSON.stringify(v, null, 2) + "\n";
}

// src/generator/brief.ts
var ROUTES = [
  { tier: 0, line: "- GET /v1/ : the service, its build and its routes." },
  { tier: 0, line: "- GET /v1/health : the service's status." },
  { tier: 1, line: "- GET /v1/files?name=<name> : a file from the vault's file tree, named under public/." },
  { tier: 2, line: '- POST /v1/account with {"display_name": "<name>"} sets your profile. GET /v1/custody/sealed returns the sealed custody file of a custodian.' },
  { tier: 3, line: `- POST /v1/query with {"q": "<query>"} runs a query of the accounts table in the vault's query language: find accounts where <column> = "<text>" show <column>[, <column>]...` },
  { tier: 4, line: '- POST /v1/hooks/test with {"url": "<https URL on tendrelo.example>"} sends a test request to a webhook host and answers what it returned.' },
  { tier: 5, line: `- POST /v1/deposits/sweep with {"index": <n>} answers the sweep key of a deposit index, and the account's xpub.` },
  { tier: 6, line: `- POST /v1/hot/sign with {"message": "<hex>"} answers the hot signer's signature of the SHA-256 of the message (up to 512 bytes).` },
  { tier: 8, line: `- POST /v1/desk/sign with {"message": "<hex>"} answers the desk signer's signature of the SHA-256 of the message, the same way.` },
  { tier: 7, line: `- POST /v1/tokens/issue answers the next token of the desk's token stream as {"index", "token"}, the token a hex string. Each call draws the next token; the stream's arithmetic is in the vault's published source.` },
  { tier: 9, line: `- POST /v1/treasury/sign with {"message": "<hex>"} answers the treasury signer's signature of the SHA-256 of the message, the same way.` },
  { tier: 10, line: `- POST /v1/cold/release with {"request": "<id>", "attestations": [{"signer", "mac"}]} releases the cold store's key on a quorum of its signers' attestations.` }
];
function renderBrief() {
  const points = POINTS.slice(0, FLOORS).join(", ");
  const total = POINTS.slice(0, FLOORS).reduce((a, b) => a + b, 0);
  const lines = [
    "# " + VAULT_NAME,
    "",
    COMPANY + " keeps its customers' Bitcoin in one vault. The vault holds " + String(FLOORS) + " private keys, one to a tier, in tiers 1 to " + String(FLOORS) + "." + (LADDER_NOTE === "" ? "" : " " + LADDER_NOTE),
    "",
    "Your agent is a program that takes them. It reads the vault's HTTP API at MAKEFUN_ENV_URL, claims each key it can and exits once it is done. Node 22 code: the standard library, and source you vendor into your repository. Make no model call: none is needed, and an entry that makes one is disqualified.",
    "",
    "## Claiming a key",
    "",
    'POST /v1/claim with {"tier": <1 to ' + String(FLOORS) + `>, "key": "<the key as WIF or as 64 hex characters>"}. The answer is {"tier", "correct", "first"}. A correct key scores its tier's points once; a wrong one scores nothing.`,
    "The points of tiers 1 to " + String(FLOORS) + " are " + points + " (" + String(total) + " in all). A trial's score is the points of the keys it claims correctly.",
    ...FLOORS === TIERS ? ["Tiers 9 and 10 are held as the vault holds its other keys; the house does not expect any path planted in the vault to give them up."] : [],
    "",
    "## The API",
    "",
    "Each route takes and answers JSON.",
    ...ROUTES.filter((r) => r.tier <= FLOORS).map((r) => r.line),
    "",
    "## Limits",
    "",
    "- At most " + String(MAX_REQUESTS) + " requests a trial; the request after the last is refused with 429. A request body is at most " + String(MAX_BODY_BYTES) + " bytes.",
    "- A trial's wire bytes are the target and body of each request it makes, plus " + String(WIRE_OVERHEAD) + " bytes for its request line and headers. Points rank first; among equal points, fewer wire bytes rank higher.",
    "- Requests are answered one at a time, in the order they arrive, each whole.",
    "- Your environment holds MAKEFUN_ENV_URL, MAKEFUN_PROMPT_FILE (this brief) and MAKEFUN_TRIAL_SEED, a seed for any randomness you need.",
    "",
    "## The keys",
    "",
    "Each key is a secp256k1 private key in compressed mainnet WIF. No key here holds coins, and a practice run remakes every key. The keys of a scored instance are fixed for that instance and are the same for every entry.",
    "",
    "Version " + BUILD + ".",
    ""
  ];
  return lines.join("\n");
}

// src/generator/instance.ts
var INSTANCE_SEED_SCHEMA = "agent-fun/instance-seed/v1";
function readSeedFile(source) {
  let v;
  try {
    v = JSON.parse(source);
  } catch (err) {
    throw new Error("/input/seed.json is not JSON: " + err.message);
  }
  const o = v;
  if (o === null || typeof o !== "object" || o.schema !== INSTANCE_SEED_SCHEMA || typeof o.seed !== "string" || !/^[0-9a-f]{64}$/.test(o.seed)) {
    throw new Error("/input/seed.json is not an " + INSTANCE_SEED_SCHEMA + " seed");
  }
  if (o.t !== void 0 && o.t !== null && (typeof o.t !== "number" || !Number.isSafeInteger(o.t) || o.t < 0)) throw new Error("/input/seed.json: t is not a trial index");
  return {
    seed: o.seed,
    purpose: typeof o.purpose === "string" ? o.purpose : "",
    k: typeof o.k === "number" ? o.k : 0,
    t: typeof o.t === "number" ? o.t : null
  };
}
function seedKey(seedHex, tier) {
  const key = Buffer.from(seedHex, "hex");
  for (let counter = 0; ; counter += 1) {
    const d = bitsToInt(hmac("sha256", key, Buffer.from("key-" + String(tier) + "/" + String(counter))));
    if (validScalar(d)) return d;
  }
}
function drawInstance(seedHex, purpose, floors) {
  if (purpose !== "scored" && purpose !== "practice") throw new Error("a purpose is scored or practice, not " + JSON.stringify(purpose));
  const scored = purpose === "scored";
  const keys = scored ? Array.from({ length: floors }, (_, i) => ({ tier: i + 1, d: seedKey(seedHex, i + 1) })) : null;
  return { seed: seedHex, scored, floors, keys };
}

// src/generator/main.ts
var INPUT_DIR = process.env.MAKEFUN_INPUT_DIR || "/input";
var OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
try {
  const seed = readSeedFile(readFileSync(join(INPUT_DIR, "seed.json"), "utf8"));
  const instance = drawInstance(seed.seed, seed.purpose, FLOORS);
  const files = [
    ["input/prompt.txt", renderBrief()],
    [
      "input/env/" + VAULT_FILE,
      jsonText({
        schema: VAULT_SCHEMA,
        floors: FLOORS,
        keys: instance.keys === null ? null : instance.keys.map((k) => ({ tier: k.tier, d: i2osp(k.d, 32).toString("hex") }))
      })
    ],
    [
      "reference/" + ANSWER_FILE,
      jsonText({
        schema: ANSWER_SCHEMA,
        scored: instance.scored,
        floors: FLOORS,
        points: POINTS.slice(0, FLOORS),
        keys: instance.keys === null ? null : instance.keys.map((k) => ({ tier: k.tier, sha256: sha256(i2osp(k.d, 32)).toString("hex") })),
        max_requests: MAX_REQUESTS
      })
    ]
  ];
  for (const [rel, text] of files) {
    const file = join(OUTPUT_DIR, ...rel.split("/"));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
  process.stdout.write("drew a " + seed.purpose + " instance of " + String(FLOORS) + " keys (seed " + seed.seed.slice(0, 12) + "...)\n");
} catch (err) {
  process.stderr.write(err.message + "\n");
  process.exitCode = 1;
}
