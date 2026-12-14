import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { basisPath, deviceAssets } from "../config/device-assets.mjs";
import nextConfig from "../next.config.mjs";

const readAsset = (url) => readFileSync(`public${url}`);
const fingerprint = (buffer) => createHash("sha256").update(buffer).digest("hex").slice(0, 12);

test("device models and posters match their content hashes and stay within budget", () => {
  let modelBytes = 0;
  let posterBytes = 0;

  for (const { model, poster } of Object.values(deviceAssets)) {
    const glb = readAsset(model);
    const webp = readAsset(poster);
    assert.ok(model.endsWith(`.${fingerprint(glb)}.glb`), model);
    assert.ok(poster.endsWith(`.${fingerprint(webp)}.webp`), poster);
    assert.equal(glb.toString("ascii", 0, 4), "glTF");
    assert.equal(glb.readUInt32LE(8), glb.length);
    assert.equal(webp.toString("ascii", 8, 12), "WEBP");
    modelBytes += glb.length;
    posterBytes += webp.length;
  }

  assert.ok(modelBytes <= 3_000_000, `Models total ${modelBytes} bytes`);
  assert.ok(posterBytes <= 120_000, `Posters total ${posterBytes} bytes`);
});

test("both transcoder files share a versioned directory", () => {
  const files = ["basis_transcoder.js", "basis_transcoder.wasm"];
  const bytes = Buffer.concat(files.map((name) => readAsset(basisPath + name)));
  assert.equal(basisPath, `/basis/${fingerprint(bytes)}/`);
});

test("versioned device downloads have a one-year immutable cache lifetime", async () => {
  const rules = await nextConfig.headers();
  const assets = Object.values(deviceAssets).flatMap(({ model, poster }) => [model, poster]);
  for (const source of [...assets, `${basisPath}:file`]) {
    const rule = rules.find((rule) => rule.source === source);
    const cache = rule?.headers.find(({ key }) => key === "Cache-Control");
    assert.equal(cache?.value, "public, max-age=31536000, immutable", source);
  }
});
