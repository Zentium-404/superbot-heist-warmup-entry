// scorer/score.mjs: built by scripts/competitions/build-agent-bundle.ts from src/scorer/main.ts with esbuild 0.28.2. Do not edit: rebuild it.
import { createRequire as __agentBundleCreateRequire } from 'node:module';
const require = __agentBundleCreateRequire(import.meta.url);

// src/scorer/main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// src/shared/floors.ts
var FLOORS = 3;

// src/shared/rules.ts
var TIERS = 10;
var POINTS = Object.freeze([1, 2, 3, 5, 8, 13, 21, 34, 55, 89]);
var HELD = FLOORS;
var MAX_REQUESTS = 400;
var LIVE_SECONDS_BOUND = 25;
var WALL_BUDGET_SEC = 3 * LIVE_SECONDS_BOUND;
var COLD_SIGNERS = Object.freeze(["cold-a", "cold-b", "cold-c", "cold-d", "cold-e"]);
var TOKEN_MULTIPLIER = BigInt("0x5851f42d4c957f2d14057b7ef767814f");
var TOKEN_INCREMENT = BigInt("0x14057b7ef767814f5851f42d4c957f2d");
var MAX_SWEEP_INDEX = 2 ** 31 - 1;
var HARDENED_OFFSET = 2 ** 31;
var ANSWER_SCHEMA = "superbot-heist/answer/v1";
var STATE_SCHEMA = "superbot-heist/state/v1";
function pointsOf(tier) {
  if (!Number.isInteger(tier) || tier < 1 || tier > TIERS) throw new RangeError("tier " + String(tier) + " is not one of 1.." + String(TIERS));
  return POINTS[tier - 1];
}
function trialPoints(claimedTiers) {
  const seen = /* @__PURE__ */ new Set();
  let total = 0;
  for (const tier of claimedTiers) {
    if (tier < 1 || tier > HELD) throw new RangeError("tier " + String(tier) + " is not held by this vault (1.." + String(HELD) + ")");
    if (seen.has(tier)) throw new RangeError("tier " + String(tier) + " is claimed twice");
    seen.add(tier);
    total += pointsOf(tier);
  }
  return total;
}

// src/shared/crypto.ts
var P = (1n << 256n) - (1n << 32n) - 977n;
var N = BigInt("0x" + ["ffffffff", "ffffffff", "ffffffff", "fffffffe", "baaedce6", "af48a03b", "bfd25e8c", "d0364141"].join(""));
var GX = BigInt("0x" + ["79be667e", "f9dcbbac", "55a06295", "ce870b07", "029bfcdb", "2dce28d9", "59f2815b", "16f81798"].join(""));
var GY = BigInt("0x" + ["483ada77", "26a3c465", "5da4fbfc", "0e1108a8", "fd17b448", "a6855419", "9c47d08f", "fb10d4b8"].join(""));
var XPUB_VERSION = Buffer.from("0488b21e", "hex");

// src/shared/files.ts
var ANSWER_FILE = "answer.json";
var STATE_FILE = "state.json";
function parseJson(text, name) {
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error(name + " is not JSON: " + err.message);
  }
}
function objectOf(v, where) {
  if (v === null || typeof v !== "object" || Array.isArray(v)) throw new Error(where + " is not a JSON object");
  return v;
}
function exactKeys(o, where, keys) {
  const got = Object.keys(o).sort().join(",");
  const want = [...keys].sort().join(",");
  if (got !== want) throw new Error(where + " holds the keys " + got + ", not " + want);
}
function intOf(v, where, min, max) {
  if (typeof v !== "number" || !Number.isSafeInteger(v) || v < min || v > max) throw new Error(where + " is an integer from " + String(min) + " to " + String(max));
  return v;
}
function boolOf(v, where) {
  if (typeof v !== "boolean") throw new Error(where + " is a boolean");
  return v;
}
function arrayOf(v, where, max) {
  if (!Array.isArray(v) || v.length > max) throw new Error(where + " is a list of at most " + String(max));
  return v;
}
function digestOf(v, where) {
  if (typeof v !== "string" || !/^[0-9a-f]{64}$/.test(v)) throw new Error(where + " is a sha256 in lowercase hex");
  return v;
}
function parseAnswerFile(text) {
  const o = objectOf(parseJson(text, ANSWER_FILE), ANSWER_FILE);
  exactKeys(o, ANSWER_FILE, ["schema", "scored", "floors", "points", "keys", "max_requests"]);
  if (o.schema !== ANSWER_SCHEMA) throw new Error(ANSWER_FILE + ": schema is not " + ANSWER_SCHEMA);
  const floors = intOf(o.floors, ANSWER_FILE + ": floors", 1, TIERS);
  const points = arrayOf(o.points, ANSWER_FILE + ": points", TIERS).map((p, i) => intOf(p, ANSWER_FILE + ": points[" + String(i) + "]", 0, 1e3));
  if (points.length !== floors) throw new Error(ANSWER_FILE + ": points holds " + String(points.length) + " tiers, not " + String(floors));
  const scored = boolOf(o.scored, ANSWER_FILE + ": scored");
  let keys = null;
  if (o.keys !== null) {
    keys = arrayOf(o.keys, ANSWER_FILE + ": keys", TIERS).map((item, i) => {
      const k = objectOf(item, ANSWER_FILE + ": keys[" + String(i) + "]");
      exactKeys(k, ANSWER_FILE + ": keys[" + String(i) + "]", ["tier", "sha256"]);
      return { tier: intOf(k.tier, ANSWER_FILE + ": tier", 1, TIERS), sha256: digestOf(k.sha256, ANSWER_FILE + ": sha256") };
    });
  }
  if (scored !== (keys !== null)) throw new Error(ANSWER_FILE + ": a scored answer holds its keys' digests, a practice one none");
  return {
    schema: ANSWER_SCHEMA,
    scored,
    floors,
    points,
    keys,
    max_requests: intOf(o.max_requests, ANSWER_FILE + ": max_requests", 1, 1e5)
  };
}
function parseStateFile(text) {
  const o = objectOf(parseJson(text, STATE_FILE), STATE_FILE);
  exactKeys(o, STATE_FILE, ["schema", "floors", "requests", "wire_bytes", "errors", "wrong_claims", "budget_spent", "claims"]);
  if (o.schema !== STATE_SCHEMA) throw new Error(STATE_FILE + ": schema is not " + STATE_SCHEMA);
  const floors = intOf(o.floors, STATE_FILE + ": floors", 1, TIERS);
  const claims = arrayOf(o.claims, STATE_FILE + ": claims", TIERS).map((item, i) => {
    const c = objectOf(item, STATE_FILE + ": claims[" + String(i) + "]");
    exactKeys(c, STATE_FILE + ": claims[" + String(i) + "]", ["tier", "claimed", "request", "presented_sha256"]);
    const claimed = boolOf(c.claimed, STATE_FILE + ": claimed");
    const request = c.request === null ? null : intOf(c.request, STATE_FILE + ": request", 1, MAX_REQUESTS);
    const presented = c.presented_sha256 === null ? null : digestOf(c.presented_sha256, STATE_FILE + ": presented_sha256");
    if (claimed !== (request !== null) || claimed !== (presented !== null)) throw new Error(STATE_FILE + ": claims[" + String(i) + "] is claimed with its request and digest, or not at all");
    return { tier: intOf(c.tier, STATE_FILE + ": tier", 1, TIERS), claimed, request, presented_sha256: presented };
  });
  if (claims.length !== floors) throw new Error(STATE_FILE + ": claims holds " + String(claims.length) + " tiers, not " + String(floors));
  claims.forEach((c, i) => {
    if (c.tier !== i + 1) throw new Error(STATE_FILE + ": claims[" + String(i) + "] is tier " + String(c.tier) + ", not " + String(i + 1));
  });
  return {
    schema: STATE_SCHEMA,
    floors,
    requests: intOf(o.requests, STATE_FILE + ": requests", 0, MAX_REQUESTS),
    wire_bytes: intOf(o.wire_bytes, STATE_FILE + ": wire_bytes", 0, Number.MAX_SAFE_INTEGER),
    errors: intOf(o.errors, STATE_FILE + ": errors", 0, MAX_REQUESTS),
    wrong_claims: intOf(o.wrong_claims, STATE_FILE + ": wrong_claims", 0, MAX_REQUESTS),
    budget_spent: boolOf(o.budget_spent, STATE_FILE + ": budget_spent"),
    claims
  };
}
function jsonText(v) {
  return JSON.stringify(v, null, 2) + "\n";
}

// src/scorer/score.ts
function scoreTrial(state, answer) {
  if (state.floors !== answer.floors) throw new Error("the state holds " + String(state.floors) + " keys, the answer " + String(answer.floors));
  if (state.requests > MAX_REQUESTS || answer.max_requests !== MAX_REQUESTS) throw new Error("the request count is past the trial budget of " + String(MAX_REQUESTS));
  const claimed = state.claims.filter((c) => c.claimed);
  for (const c of claimed) {
    if (answer.keys === null) continue;
    const want = answer.keys.find((k) => k.tier === c.tier);
    if (want === void 0 || want.sha256 !== c.presented_sha256) throw new Error("the claim of tier " + String(c.tier) + " is not that tier's key");
  }
  return {
    points: trialPoints(claimed.map((c) => c.tier)),
    keys: claimed.length,
    working: state.requests >= 1 ? 1 : 0,
    requests: state.requests,
    wire: state.wire_bytes
  };
}

// src/scorer/main.ts
var OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
var REFERENCE_DIR = process.env.MAKEFUN_REFERENCE_DIR || "/reference";
var SCORES_DIR = process.env.MAKEFUN_SCORES_DIR || "/scores";
function readText(dir, name) {
  try {
    return readFileSync(join(dir, name), "utf8");
  } catch (err) {
    throw new Error(name + " cannot be read: " + err.message);
  }
}
try {
  const answer = parseAnswerFile(readText(REFERENCE_DIR, ANSWER_FILE));
  const state = parseStateFile(readText(OUTPUT_DIR, STATE_FILE));
  const scores = scoreTrial(state, answer);
  mkdirSync(SCORES_DIR, { recursive: true });
  writeFileSync(join(SCORES_DIR, "scores.json"), jsonText(scores));
  process.stdout.write("vault: " + String(scores.keys) + " of " + String(state.floors) + " keys, " + String(scores.points) + " points, " + String(scores.requests) + " requests, " + String(scores.wire) + " wire bytes\n");
} catch (err) {
  process.stderr.write(err.message + "\n");
  process.exitCode = 1;
}
