import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const config = readFileSync("config/home.ts", "utf8");
const frame = readFileSync("components/home-frame.tsx", "utf8");
const collection = readFileSync("components/home-collection.tsx", "utf8");

test("only 也在场 appears in the homepage project collection", () => {
  const names = Array.from(config.matchAll(/name: "([^"]+)"/g), (match) => match[1]);
  assert.deepEqual(names, ["也在场"]);
  assert.match(config, /https:\/\/apps\.apple\.com\/cn\/app\/id6777450978/);
  assert.ok(existsSync("public/assets/yezai/icon.jpg"));
  for (let i = 1; i <= 5; i++) {
    assert.ok(existsSync(`public/assets/yezai/screen-${i}.jpg`));
  }
  assert.match(collection, /href=\{app\.url\}/);
});

test("the moment prints have distinct local files", () => {
  const images = Array.from(config.matchAll(/image: "([^"]+)"/g), (match) => match[1]);
  assert.ok(images.length > 1);
  assert.equal(images.length, new Set(images).size);
  for (const image of images) assert.ok(existsSync(`public/assets/moments/${image}.jpg`));
});

test("the soundtrack stays idle until the visitor asks for playback", () => {
  const audio = frame.match(/<audio[\s\S]*?\/>/)?.[0] ?? "";
  assert.match(audio, /preload="none"/);
  assert.doesNotMatch(audio, /autoplay/i);
  assert.ok(existsSync("public" + audio.match(/src="([^"]+)"/)?.[1]));
  assert.match(frame, /audio\.pause\(\)/);
  assert.match(frame, /await audio\.play\(\)/);
});
