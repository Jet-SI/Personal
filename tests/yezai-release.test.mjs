import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";

const page = (slug) => readFileSync(`app/yezai/${slug}/page.tsx`, "utf8");

test("Yezai terms distinguish the free allowance, iCloud sync and member exports", () => {
  const terms = page("terms");
  assert.match(terms, /免费版[^。]*20 场/);
  assert.match(terms, /会员[^。]*CSV/);
  assert.match(terms, /免费用户[^。]*iCloud 同步/);
  assert.doesNotMatch(terms, /免费版[^。]*最多 5 场/);
});

test("Yezai privacy covers permissions, automatic lookups and sync boundaries", () => {
  const privacy = page("privacy");
  for (const feature of ["相机", "麦克风", "语音识别", "设备运动", "Apple Music", "猫眼", "秀动", "Wikidata", "iCloud"]) {
    assert.ok(privacy.includes(feature), feature);
  }
  assert.doesNotMatch(privacy, /我们没有服务器|iCloud 同步（会员功能）/);
});

test("Yezai catalog can be downloaded and verified by the iOS client", () => {
  const dir = "public/yezai/catalog";
  const manifest = JSON.parse(readFileSync(`${dir}/manifest.json`, "utf8"));
  assert.equal(manifest.schema_version, 1);
  assert.ok(manifest.data_version);
  assert.ok(Number.isFinite(Date.parse(manifest.built_at)));
  assert.match(manifest.download_filename, /^[\w-]+\.sqlite\.gz$/);
  const compressed = readFileSync(`${dir}/${manifest.download_filename}`);
  const sqlite = gunzipSync(compressed);
  for (const [name, data] of [["gzip", compressed], ["sqlite", sqlite]]) {
    assert.equal(data.length, manifest[`${name}_bytes`]);
    assert.equal(createHash("sha256").update(data).digest("hex"), manifest[`${name}_sha256`]);
  }
  assert.equal(sqlite.subarray(0, 16).toString(), "SQLite format 3\0");
});
