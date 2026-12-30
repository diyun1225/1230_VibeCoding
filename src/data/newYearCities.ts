export interface ObservationCity {
  id: string;
  name: string;
  englishName: string;
  timeZone: string; // IANA timezone identifier (handles DST automatically)
  lon: number;
  lat: number;
  labelDx: number;
  labelDy: number;
  labelAnchor: 'start' | 'end' | 'middle';
  result: string;
}

/**
 * Single source of truth for the ten global observation stations.
 * To add or replace a city, edit this array using a valid IANA timeZone string
 * plus longitude/latitude and non-overlapping SVG label offsets.
 */
export const OBSERVATION_CITIES: ObservationCity[] = [
  {
    id: 'auckland',
    name: '奧克蘭',
    englishName: 'Auckland',
    timeZone: 'Pacific/Auckland',
    lon: 174.76,
    lat: -36.85,
    labelDx: -2,
    labelDy: -13,
    labelAnchor: 'end',
    result: '全球首批研究生已進入新一輪精神消耗週期。',
  },
  {
    id: 'sydney',
    name: '雪梨',
    englishName: 'Sydney',
    timeZone: 'Australia/Sydney',
    lon: 151.21,
    lat: -33.87,
    labelDx: -10,
    labelDy: 4,
    labelAnchor: 'end',
    result: '煙火施放成功，研究計畫仍未完成。',
  },
  {
    id: 'tokyo',
    name: '東京',
    englishName: 'Tokyo',
    timeZone: 'Asia/Tokyo',
    lon: 139.69,
    lat: 35.69,
    labelDx: 9,
    labelDy: -8,
    labelAnchor: 'start',
    result: '年度更新完成，去年度的 Deadline 已自動繼承。',
  },
  {
    id: 'taipei',
    name: '台北',
    englishName: 'Taipei',
    timeZone: 'Asia/Taipei',
    lon: 121.56,
    lat: 25.03,
    labelDx: 10,
    labelDy: 13,
    labelAnchor: 'start',
    result: '新年快樂。教授尚未回覆訊息。',
  },
  {
    id: 'bangkok',
    name: '曼谷',
    englishName: 'Bangkok',
    timeZone: 'Asia/Bangkok',
    lon: 100.5,
    lat: 13.75,
    labelDx: -10,
    labelDy: 14,
    labelAnchor: 'end',
    result: '畢業意願上升，學術熱忱未見顯著改善。',
  },
  {
    id: 'dubai',
    name: '杜拜',
    englishName: 'Dubai',
    timeZone: 'Asia/Dubai',
    lon: 55.27,
    lat: 25.2,
    labelDx: 10,
    labelDy: 4,
    labelAnchor: 'start',
    result: '煙火經費充足，研究經費尚待審核。',
  },
  {
    id: 'paris',
    name: '巴黎',
    englishName: 'Paris',
    timeZone: 'Europe/Paris',
    lon: 2.35,
    lat: 48.86,
    labelDx: 11,
    labelDy: 13,
    labelAnchor: 'start',
    result: '浪漫年度正式展開，論文仍無人引用。',
  },
  {
    id: 'london',
    name: '倫敦',
    englishName: 'London',
    timeZone: 'Europe/London',
    lon: -0.13,
    lat: 51.51,
    labelDx: -11,
    labelDy: -8,
    labelAnchor: 'end',
    result: '年份成功收斂，模型尚未收斂。',
  },
  {
    id: 'newyork',
    name: '紐約',
    englishName: 'New York',
    timeZone: 'America/New_York',
    lon: -74.01,
    lat: 40.71,
    labelDx: 10,
    labelDy: 4,
    labelAnchor: 'start',
    result: '新年度已啟動，待辦事項未成功清除。',
  },
  {
    id: 'losangeles',
    name: '洛杉磯',
    englishName: 'Los Angeles',
    timeZone: 'America/Los_Angeles',
    lon: -118.24,
    lat: 34.05,
    labelDx: -10,
    labelDy: 4,
    labelAnchor: 'end',
    result: '最終觀測站完成更新，全球研究生繼續實驗。',
  },
];

export const TARGET_NEW_YEAR = 2027;

/**
 * Computes the exact UTC epoch milliseconds corresponding to local wall-clock
 * YYYY-MM-DD 00:00:00 inside an IANA timezone, properly accounting for DST.
 */
export function getLocalMidnightUtcMs(
  year: number,
  month: number,
  day: number,
  timeZone: string,
): number {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  const targetAsUtc = Date.UTC(year, month - 1, day, 0, 0, 0);

  const offsetAt = (utcMs: number): number => {
    const parts = formatter.formatToParts(new Date(utcMs));
    const map: Record<string, number> = {};
    for (const part of parts) {
      if (part.type !== 'literal') {
        map[part.type] = Number(part.value);
      }
    }
    const hh = map.hour === 24 ? 0 : map.hour;
    const localAsUtc = Date.UTC(map.year, map.month - 1, map.day, hh, map.minute, map.second);
    return localAsUtc - utcMs;
  };

  // Two-pass refinement handles DST transitions cleanly
  const pass1 = targetAsUtc - offsetAt(targetAsUtc);
  return targetAsUtc - offsetAt(pass1);
}

export interface CityWithTarget extends ObservationCity {
  targetUtcMs: number;
}

export const CITIES_WITH_TARGETS: CityWithTarget[] = OBSERVATION_CITIES.map((city) => ({
  ...city,
  targetUtcMs: getLocalMidnightUtcMs(TARGET_NEW_YEAR, 1, 1, city.timeZone),
})).sort((a, b) => a.targetUtcMs - b.targetUtcMs);

export function formatLocalDateTime(utcMs: number, timeZone: string): string {
  return new Intl.DateTimeFormat('zh-TW', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(utcMs));
}

export function formatLocalShortTime(utcMs: number, timeZone: string): string {
  return new Intl.DateTimeFormat('zh-TW', {
    timeZone,
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(utcMs));
}

export function formatCountdown(remainingMs: number): {
  days: number;
  hours: string;
  minutes: string;
  seconds: string;
} {
  const safe = Math.max(0, Math.floor(remainingMs / 1000));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return {
    days,
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export const SPECIAL_ISSUE_REFERENCES = [
  {
    num: '[1]',
    text: 'Didi, “New Year, Same Thesis: A Longitudinal Study of Academic Suffering,” 2027.',
  },
  {
    num: '[2]',
    text: 'Didi et al., “The Effect of Fireworks on Research Productivity,” No Significant Improvement Observed.',
  },
  {
    num: '[3]',
    text: 'Didi,〈跨年是否具有清除待辦事項之效益〉，《研究生非理性期待期刊》。',
  },
  {
    num: '[4]',
    text: 'Didi,〈從新年新希望到下個月再說：年度目標衰退模型〉，研究持續進行中。',
  },
] as const;

/* Simplified offline world continent outlines (lon, lat) for dot-matrix rendering */
const LAND_POLYGONS: Array<Array<[number, number]>> = [
  // North America
  [
    [-168, 66], [-162, 70], [-140, 70], [-125, 71], [-100, 70], [-82, 66],
    [-66, 58], [-55, 51], [-66, 44], [-70, 41], [-75, 36], [-81, 25],
    [-85, 29], [-96, 26], [-97, 20], [-88, 21], [-83, 10], [-78, 8],
    [-86, 11], [-94, 15], [-105, 20], [-112, 27], [-117, 32], [-123, 40],
    [-125, 49], [-137, 58], [-152, 60], [-166, 56],
  ],
  // Greenland
  [
    [-55, 60], [-42, 60], [-22, 70], [-18, 80], [-48, 82], [-66, 76], [-56, 68],
  ],
  // South America
  [
    [-78, 9], [-68, 11], [-58, 7], [-48, 0], [-35, -6], [-38, -16],
    [-43, -23], [-52, -33], [-64, -44], [-68, -55], [-74, -50], [-72, -36],
    [-71, -18], [-81, -4],
  ],
  // Europe (mainland + Scandinavia)
  [
    [-9, 37], [3, 39], [9, 44], [15, 39], [20, 39], [26, 41], [29, 45],
    [39, 47], [40, 56], [30, 62], [28, 70], [18, 70], [10, 62], [5, 60],
    [8, 54], [2, 51], [-4, 48], [-9, 43],
  ],
  // UK & Ireland
  [
    [-6, 50], [2, 51], [1, 55], [-3, 58], [-7, 57], [-10, 52],
  ],
  // Africa
  [
    [-17, 15], [-13, 27], [-6, 35], [10, 37], [15, 32], [25, 32], [33, 31],
    [39, 20], [44, 12], [51, 11], [41, -4], [40, -16], [35, -26], [26, -34],
    [18, -34], [14, -22], [11, -6], [8, 4], [-3, 5], [-12, 8],
  ],
  // Madagascar
  [
    [44, -25], [49, -13], [50, -16], [47, -25],
  ],
  // Asia (mainland + Arabia + India + SE Asia)
  [
    [27, 41], [35, 36], [40, 30], [44, 13], [53, 16], [59, 22], [50, 29],
    [60, 25], [68, 24], [74, 14], [78, 8], [82, 16], [89, 22], [95, 16],
    [99, 10], [103, 2], [109, 12], [109, 21], [118, 23], [122, 31], [121, 38],
    [127, 36], [130, 42], [137, 48], [141, 56], [160, 60], [178, 66], [168, 70],
    [130, 72], [100, 74], [70, 71], [58, 68], [40, 66], [36, 55], [32, 46],
  ],
  // Taiwan
  [
    [120.2, 22.0], [121.9, 22.5], [122.0, 25.2], [120.8, 25.1],
  ],
  // Japan
  [
    [130, 31], [136, 33], [141, 36], [145, 43], [141, 44], [139, 39], [134, 35],
  ],
  // Indonesia (simplified)
  [
    [96, 5], [104, -5], [116, -8], [122, -7], [114, -5], [102, 1],
  ],
  // Philippines
  [
    [120, 18], [124, 14], [126, 7], [122, 8], [120, 14],
  ],
  // Australia
  [
    [114, -22], [123, -17], [131, -12], [142, -11], [149, -20], [154, -28],
    [150, -37], [140, -38], [130, -32], [115, -34], [113, -26],
  ],
  // New Zealand
  [
    [167, -46], [174, -41], [178, -37], [174, -35], [171, -40], [167, -44],
  ],
];

function pointInPolygon(lon: number, lat: number, poly: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export interface MapDot {
  x: number;
  y: number;
}

export const MAP_VIEW_W = 840;
export const MAP_VIEW_H = 380;

export function projectLonLat(lon: number, lat: number): {x: number; y: number} {
  return {
    x: ((lon + 170) / 350) * 796 + 22,
    y: ((75 - lat) / 132) * 336 + 22,
  };
}

let cachedWorldDots: MapDot[] | null = null;

/** Generates deterministic dot-matrix points inside the offline world polygons. */
export function getWorldMapDots(): MapDot[] {
  if (cachedWorldDots) return cachedWorldDots;
  const dots: MapDot[] = [];
  const stepLon = 5.2;
  const stepLat = 4.6;

  for (let lat = -54; lat <= 78; lat += stepLat) {
    // Stagger odd rows subtly for an organic cartographic halftone grid
    const rowOffset = Math.round(lat / stepLat) % 2 === 0 ? 0 : stepLon / 2;
    for (let lon = -168 + rowOffset; lon <= 179; lon += stepLon) {
      if (LAND_POLYGONS.some((poly) => pointInPolygon(lon, lat, poly))) {
        dots.push(projectLonLat(lon, lat));
      }
    }
  }

  cachedWorldDots = dots;
  return dots;
}

/* Simulation timeline window spanning slightly before Auckland to after Los Angeles */
export const SIM_START_UTC_MS = getLocalMidnightUtcMs(TARGET_NEW_YEAR, 1, 1, 'Pacific/Auckland') - 30 * 60 * 1000;
export const SIM_END_UTC_MS = getLocalMidnightUtcMs(TARGET_NEW_YEAR, 1, 1, 'America/Los_Angeles') + 45 * 60 * 1000;
