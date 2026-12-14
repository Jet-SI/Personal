import assert from "node:assert/strict";
import test from "node:test";
import { examples, intensityForCode, parseReport, roundPlace, sceneForCode } from "../lib/weather.mjs";

test("comparison scenes use the same codes as live weather", () => {
  for (const name of ["fog", "rain", "partly", "showers", "storm", "snow", "clouds"]) {
    assert.equal(sceneForCode(examples[name][3]), name);
  }
  assert.equal(sceneForCode(48), "fog");
  assert.equal(sceneForCode(86), "snow");
  assert.equal(sceneForCode(97), "storm");
  assert.equal(sceneForCode(67), "rain");
  assert.equal(sceneForCode(2), "partly");
  assert.equal(sceneForCode(0), "clear");
});

test("heavier weather increases the density within each family", () => {
  for (const codes of [
    [51, 61, 63, 65],
    [71, 73, 75],
    [80, 81, 82],
  ]) {
    for (let i = 1; i < codes.length; i++) {
      assert.ok(intensityForCode(codes[i]) > intensityForCode(codes[i - 1]));
    }
  }
});

test("only rounded coordinates reach the forecast request", () => {
  assert.deepEqual(roundPlace(40.7158, -74.01171), { lat: 40.7, lon: -74 });
});

test("reject unusable or stale readings and keep cold, windless weather valid", () => {
  const now = 1797242400000;
  const current = {
    time: now / 1000,
    temperature_2m: -2.8,
    cloud_cover: 0,
    weather_code: 0,
    wind_speed_10m: 0,
    wind_direction_10m: 0,
  };
  assert.equal(parseReport({ current }, now).temp, -3);
  assert.equal(parseReport({ current }, now + 46 * 60000), null);
  assert.equal(parseReport({ current }, now - 10 * 60000), null);
  assert.equal(parseReport({ current: { ...current, cloud_cover: 121 } }, now), null);
  assert.equal(parseReport({ current: { ...current, wind_speed_10m: null } }, now), null);
  assert.equal(parseReport({}, now), null);
});
