// Each entry reuses the same weather code and wind units as the live forecast.
// Values are local to the optional ?weather=… comparison view.
export const examples = {
  morning: ["晨光", 6, -83, 0, 9, 8],
  sunny: ["晴天", 47, -41, 0, 6, 12],
  partly: ["多云", 31, 46, 2, 49, 17],
  clouds: ["阴天", 28, 25, 3, 100, 10],
  fog: ["薄雾", 10, -65, 45, 88, 5],
  rain: ["小雨", 23, -32, 61, 96, 10],
  showers: ["阵雨", 30, 30, 81, 82, 23],
  storm: ["雷雨", 17, -30, 95, 100, 36],
  snow: ["飘雪", 14, 64, 73, 95, 9],
  sunset: ["日落", 1, 81, 0, 8, 11],
  night: ["夜晚", -34, 118, 0, 6, 5],
};

export function sceneForCode(code) {
  if ([95, 96, 97, 99].includes(code)) return "storm";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ([80, 81, 82].includes(code)) return "showers";
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67].includes(code)) return "rain";
  if (code === 45 || code === 48) return "fog";
  if (code === 3) return "clouds";
  if (code === 2) return "partly";
  return "clear";
}

export function intensityForCode(code) {
  if ([51, 53, 55, 56, 57, 71, 77, 80, 85].includes(code)) return 0.62;
  if ([65, 67, 75, 82, 86, 97, 99].includes(code)) return 1.6;
  return code === 63 ? 1.3 : 1;
}

export function roundPlace(lat, lon) {
  return { lat: Math.round(lat * 10) / 10, lon: Math.round(lon * 10) / 10 };
}

export function parseReport(data, now) {
  const c = data?.current;
  if (
    !c ||
    ![c.time, c.temperature_2m, c.weather_code, c.cloud_cover, c.wind_speed_10m, c.wind_direction_10m].every(
      Number.isFinite,
    )
  )
    return null;
  const epoch = c.time * 1000;
  if (now - epoch > 45 * 60000 || epoch > now + 300000) return null;
  if (c.cloud_cover < 0 || c.cloud_cover > 100 || c.wind_speed_10m < 0) return null;
  return {
    epoch,
    zone: data.timezone,
    code: c.weather_code,
    temp: Math.round(c.temperature_2m),
    cover: c.cloud_cover,
    wind: c.wind_speed_10m,
    direction: c.wind_direction_10m,
  };
}
