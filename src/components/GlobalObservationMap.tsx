import {useEffect, useMemo, useRef} from 'react';
import {Pause, Play, RotateCcw} from 'lucide-react';
import {
  CITIES_WITH_TARGETS,
  MAP_VIEW_H,
  MAP_VIEW_W,
  SIM_END_UTC_MS,
  SIM_START_UTC_MS,
  formatCountdown,
  formatLocalDateTime,
  formatLocalShortTime,
  getWorldMapDots,
  projectLonLat,
  type CityWithTarget,
} from '../data/newYearCities';

interface FireworkEvent {
  id: string;
  cityId: string;
  x: number;
  y: number;
}

const MAP_STARS = [
  {x: 6, y: 12, s: 1.4, d: 0.2, t: 5.2},
  {x: 14, y: 28, s: 1, d: 1.4, t: 6.4},
  {x: 21, y: 9, s: 1.5, d: 0.9, t: 4.9},
  {x: 31, y: 21, s: 1, d: 2.3, t: 7.0},
  {x: 38, y: 7, s: 1.3, d: 3.1, t: 5.6},
  {x: 47, y: 15, s: 1.2, d: 0.5, t: 6.1},
  {x: 56, y: 8, s: 1.5, d: 2.7, t: 5.0},
  {x: 64, y: 22, s: 1, d: 1.9, t: 6.8},
  {x: 73, y: 11, s: 1.4, d: 3.4, t: 5.4},
  {x: 84, y: 7, s: 1.6, d: 0.1, t: 4.8},
  {x: 92, y: 18, s: 1.2, d: 2.2, t: 6.3},
  {x: 8, y: 66, s: 1.1, d: 1.8, t: 6.1},
  {x: 19, y: 82, s: 1.4, d: 3.0, t: 5.5},
  {x: 34, y: 88, s: 1, d: 0.7, t: 7.1},
  {x: 48, y: 78, s: 1.2, d: 2.5, t: 5.9},
  {x: 62, y: 90, s: 1, d: 1.2, t: 6.6},
  {x: 78, y: 84, s: 1.4, d: 3.5, t: 5.2},
  {x: 91, y: 72, s: 1.1, d: 0.8, t: 6.4},
] as const;

const SPOKES = [0, 45, 90, 135, 180, 225, 270, 315];

interface GlobalObservationMapProps {
  currentUtcMs: number;
  selectedCityId: string;
  isPreview: boolean;
  isPlaying: boolean;
  onSelectCity: (cityId: string) => void;
  onTogglePlay: () => void;
  onScrubTimeline: (utcMs: number) => void;
  onReturnRealtime: () => void;
  fireworks: FireworkEvent[];
}

export type {FireworkEvent};

export function GlobalObservationMap({
  currentUtcMs,
  selectedCityId,
  isPreview,
  isPlaying,
  onSelectCity,
  onTogglePlay,
  onScrubTimeline,
  onReturnRealtime,
  fireworks,
}: GlobalObservationMapProps) {
  const dots = useMemo(() => getWorldMapDots(), []);
  const selectedCity: CityWithTarget =
    CITIES_WITH_TARGETS.find((c) => c.id === selectedCityId) ??
    CITIES_WITH_TARGETS.find((c) => c.id === 'taipei') ??
    CITIES_WITH_TARGETS[0];

  const remainingMs = selectedCity.targetUtcMs - currentUtcMs;
  const isSelectedCrossed = remainingMs <= 0;
  const countdown = formatCountdown(remainingMs);
  const crossedCount = CITIES_WITH_TARGETS.filter((c) => currentUtcMs >= c.targetUtcMs).length;

  const sliderPercent = Math.min(
    100,
    Math.max(0, ((currentUtcMs - SIM_START_UTC_MS) / (SIM_END_UTC_MS - SIM_START_UTC_MS)) * 100),
  );

  // Subtle focus cue on timeline slider change not needed; keep accessible label synced
  const sliderVal = Math.round(
    Math.min(SIM_END_UTC_MS, Math.max(SIM_START_UTC_MS, currentUtcMs)),
  );

  const graticuleLats = [-30, 0, 30, 60];
  const graticuleLons = [-120, -60, 0, 60, 120];

  return (
    <figure className="space-y-0">
      {/* Night-sky visual region strictly confined to the map plate */}
      <div
        className="relative overflow-hidden border border-black dark:border-dark-rule"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 45%, rgba(34, 58, 98, 0.42) 0%, rgba(10, 19, 36, 0) 75%), linear-gradient(180deg, #091122 0%, #0c1830 60%, #101f3a 100%)',
        }}
      >
        {/* Twinkling circular background stars */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {MAP_STARS.map((star, idx) => (
            <span
              key={idx}
              className="ny-star absolute rounded-full"
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: `${star.s}px`,
                height: `${star.s}px`,
                backgroundColor: idx % 3 === 0 ? '#e3d1a1' : '#e8edf7',
                opacity: 0.35,
                animation: `ny-twinkle ${star.t}s ease-in-out ${star.d}s infinite`,
              }}
            />
          ))}
        </div>

        {/* Minimal top-corner observation plate header inside map */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 pt-2.5 pb-1 text-[10.5px] font-ui text-ny-muted">
          <span className="tracking-wider uppercase text-ny-gold/90">
            Global Station Matrix · {crossedCount}/{CITIES_WITH_TARGETS.length} Updated
          </span>
          {isPreview ? (
            <span className="px-2 py-0.5 border border-ny-gold/70 bg-ny-gold/12 text-ny-gold tracking-wide">
              預覽中｜Simulation in Progress
            </span>
          ) : (
            <span className="tabular-nums text-ny-ink/75">
              即時觀測｜UTC {new Date(currentUtcMs).toISOString().slice(11, 19)}
            </span>
          )}
        </div>

        {/* Dotted World Map SVG */}
        <div className="relative z-10 px-1 sm:px-2 pb-1.5">
          <svg
            viewBox={`0 0 ${MAP_VIEW_W} ${MAP_VIEW_H}`}
            className="w-full h-auto block"
            role="img"
            aria-label="全球十座城市跨年時區觀測點陣世界地圖"
          >
            {/* Subtle cartographic graticule lines */}
            {graticuleLats.map((lat) => {
              const y = projectLonLat(0, lat).y;
              return (
                <line
                  key={`lat-${lat}`}
                  x1={22}
                  x2={MAP_VIEW_W - 22}
                  y1={y}
                  y2={y}
                  stroke="#9ab4d6"
                  strokeOpacity={lat === 0 ? 0.14 : 0.08}
                  strokeDasharray={lat === 0 ? '3 3' : '2 4'}
                  strokeWidth={0.7}
                />
              );
            })}
            {graticuleLons.map((lon) => {
              const x = projectLonLat(lon, 0).x;
              return (
                <line
                  key={`lon-${lon}`}
                  x1={x}
                  x2={x}
                  y1={22}
                  y2={MAP_VIEW_H - 22}
                  stroke="#9ab4d6"
                  strokeOpacity={0.08}
                  strokeDasharray="2 4"
                  strokeWidth={0.7}
                />
              );
            })}

            {/* Dotted continents in muted champagne gold */}
            <g>
              {dots.map((dot, idx) => (
                <circle
                  key={idx}
                  cx={dot.x}
                  cy={dot.y}
                  r={1.75}
                  fill="#b89f6d"
                  fillOpacity={0.34}
                />
              ))}
            </g>

            {/* One-shot miniature city fireworks triggered only on uncrossed -> crossed transition */}
            {fireworks.map((fw) => (
              <g
                key={fw.id}
                transform={`translate(${fw.x}, ${fw.y})`}
                className="ny-city-firework pointer-events-none"
                style={{animation: 'ny-city-burst 1.65s ease-out forwards'}}
              >
                <circle
                  r={16}
                  fill="none"
                  stroke="#f3de9d"
                  strokeWidth={0.7}
                  strokeDasharray="2 3"
                  opacity={0.7}
                />
                {SPOKES.map((deg) => (
                  <g key={deg} transform={`rotate(${deg})`}>
                    <line
                      x1={0}
                      y1={-4}
                      x2={0}
                      y2={-22}
                      stroke="#e8cf8a"
                      strokeWidth={1.1}
                      strokeLinecap="round"
                    />
                    <circle cx={0} cy={-24} r={1.6} fill="#fff3c9" />
                  </g>
                ))}
              </g>
            ))}

            {/* 10 Observation Station Cities */}
            {CITIES_WITH_TARGETS.map((city) => {
              const {x, y} = projectLonLat(city.lon, city.lat);
              const crossed = currentUtcMs >= city.targetUtcMs;
              const isSelected = city.id === selectedCity.id;
              return (
                <g
                  key={city.id}
                  onClick={() => onSelectCity(city.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCity(city.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`觀測站：${city.name}（${crossed ? '已跨年' : '尚未跨年'}）`}
                  className="cursor-pointer focus:outline-none"
                >
                  {/* Subtle halo when city has entered 2027 */}
                  {crossed && (
                    <circle
                      cx={x}
                      cy={y}
                      r={10}
                      fill="#f3de9d"
                      fillOpacity={0.18}
                    />
                  )}

                  {/* Crisp selection reticle */}
                  {isSelected && (
                    <circle
                      cx={x}
                      cy={y}
                      r={8.5}
                      fill="none"
                      stroke="#f3ede0"
                      strokeWidth={1.1}
                      strokeDasharray={crossed ? undefined : '2.2 2'}
                    />
                  )}

                  {/* Hairline leader line to avoid label overlap */}
                  <line
                    x1={x}
                    y1={y}
                    x2={x + city.labelDx * 0.72}
                    y2={y + city.labelDy * 0.72}
                    stroke={crossed ? '#e6ce8a' : '#8a7a52'}
                    strokeOpacity={isSelected ? 0.9 : 0.5}
                    strokeWidth={0.65}
                  />

                  {/* City dot marker */}
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 4.4 : crossed ? 3.8 : 3.2}
                    fill={crossed ? '#f5e0a0' : '#7b6a44'}
                    stroke={isSelected ? '#fff9e6' : crossed ? '#fff0bd' : '#c9b27c'}
                    strokeWidth={isSelected ? 1.2 : 0.75}
                  />

                  {/* Station label */}
                  <text
                    x={x + city.labelDx}
                    y={y + city.labelDy}
                    textAnchor={city.labelAnchor}
                    className="font-ui select-none"
                    style={{
                      fontSize: isSelected ? '11.5px' : '10.2px',
                      fontWeight: isSelected ? 700 : 500,
                      fill: isSelected ? '#fff6dc' : crossed ? '#f0d998' : '#b7ad93',
                      paintOrder: 'stroke',
                      stroke: '#0a1426',
                      strokeWidth: 3,
                      strokeLinejoin: 'round',
                    }}
                  >
                    {city.name}
                  </text>

                  {/* Larger invisible click/tap target for mobile usability */}
                  <circle cx={x} cy={y} r={16} fill="transparent" />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Tiny map legend */}
        <div className="relative z-10 flex flex-wrap items-center justify-end gap-x-4 gap-y-1 px-3 sm:px-4 pb-2.5 text-[10px] font-ui text-ny-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#7b6a44] border border-[#c9b27c]" />
            <span>尚未跨年</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#f5e0a0] border border-[#fff0bd]" />
            <span>已跨年（2027）</span>
          </span>
        </div>
      </div>

      {/* Unified Countdown & Simulation Control Bar (follows normal light/dark paper theme) */}
      <div className="border-l border-r border-b border-journal-rule dark:border-dark-rule bg-masthead-box/40 dark:bg-dark-masthead-box/55 p-3.5 sm:p-4 space-y-3.5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* City selector + local wall-clock time */}
          <div className="md:col-span-5 space-y-2">
            <div className="flex items-center gap-2">
              <label
                htmlFor="ny-city-select"
                className="font-ui text-[11.5px] font-medium text-journal-muted dark:text-dark-muted whitespace-nowrap"
              >
                觀測城市
              </label>
              <select
                id="ny-city-select"
                value={selectedCity.id}
                onChange={(e) => onSelectCity(e.target.value)}
                className="font-ui flex-1 min-w-0 h-8 px-2 text-[12.5px] bg-sheet dark:bg-dark-sheet border border-journal-rule dark:border-dark-rule text-black dark:text-dark-ink rounded-xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-journal-blue dark:focus-visible:outline-dark-blue"
              >
                {CITIES_WITH_TARGETS.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}（{city.englishName} · {currentUtcMs >= city.targetUtcMs ? '2027' : '2026'}）
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[11.5px] font-ui text-journal-muted dark:text-dark-muted tabular-nums">
              當地時間：{formatLocalDateTime(currentUtcMs, selectedCity.timeZone)}（{selectedCity.timeZone}）
            </p>
          </div>

          {/* Single Unified Countdown Readout */}
          <div className="md:col-span-7 md:border-l md:border-journal-rule-light dark:md:border-dark-rule md:pl-5">
            {isSelectedCrossed ? (
              <div className="space-y-0.5">
                <p className="font-ui text-[11px] uppercase tracking-[0.14em] text-journal-orange dark:text-dark-orange font-semibold">
                  2027-01-01 00:00 Reached
                </p>
                <p className="text-[17px] sm:text-[19px] font-semibold text-black dark:text-dark-ink leading-snug">
                  年份成功遞增，研究進度未達統計顯著性。
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-ui text-[22px] sm:text-[26px] font-semibold leading-none text-black dark:text-dark-ink tabular-nums tracking-tight">
                    {countdown.days > 0 ? `${countdown.days} 天 ` : ''}
                    {countdown.hours}:{countdown.minutes}:{countdown.seconds}
                  </span>
                  <span className="font-ui text-[11px] text-journal-muted dark:text-dark-muted">
                    → {selectedCity.name} 2027/01/01 00:00
                  </span>
                </div>
                <p className="text-[12.5px] text-journal-ink dark:text-dark-ink">
                  距離下一年度的精神消耗正式開始。
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Simulation controls & timeline slider */}
        <div className="pt-3 border-t border-journal-rule-light dark:border-dark-rule space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              className="font-ui inline-flex items-center gap-1.5 h-8 px-3 text-[12px] font-medium border border-black dark:border-dark-ink bg-black dark:bg-dark-ink text-white dark:text-black rounded-xs hover:opacity-85 transition-opacity cursor-pointer whitespace-nowrap"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>暫停模擬</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>模擬年度更新</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReturnRealtime}
              disabled={!isPreview}
              className={`font-ui inline-flex items-center gap-1.5 h-8 px-3 text-[12px] font-medium border rounded-xs transition-colors whitespace-nowrap ${
                isPreview
                  ? 'border-journal-rule dark:border-dark-rule bg-sheet dark:bg-dark-sheet text-black dark:text-dark-ink hover:border-journal-blue dark:hover:border-dark-blue cursor-pointer'
                  : 'border-journal-rule-light dark:border-dark-rule-light bg-transparent text-journal-muted/60 dark:text-dark-muted/50 cursor-not-allowed'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>返回現實時間</span>
            </button>

            <span className="ml-auto font-ui text-[11px] tabular-nums text-journal-muted dark:text-dark-muted">
              台北時間：{formatLocalShortTime(currentUtcMs, 'Asia/Taipei')}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-ui text-journal-muted dark:text-dark-muted">
              <label htmlFor="ny-timeline-slider" className="font-medium">
                實驗時間軸
              </label>
              <span className="tabular-nums">
                {sliderPercent.toFixed(0)}%（奧克蘭 → 洛杉磯跨年區間）
              </span>
            </div>
            <input
              id="ny-timeline-slider"
              type="range"
              min={SIM_START_UTC_MS}
              max={SIM_END_UTC_MS}
              step={60000}
              value={sliderVal}
              onChange={(e) => onScrubTimeline(Number(e.target.value))}
              className="w-full accent-[#0073a8] dark:accent-[#5bb5e0] cursor-pointer h-2"
            />
            <div className="flex items-center justify-between text-[10px] font-ui text-journal-muted dark:text-dark-muted tabular-nums">
              <span>{formatLocalShortTime(SIM_START_UTC_MS, 'Asia/Taipei')}（台北）</span>
              <span>{formatLocalShortTime(SIM_END_UTC_MS, 'Asia/Taipei')}（台北）</span>
            </div>
          </div>
        </div>
      </div>

      {/* Verbatim Academic Figure Caption */}
      <figcaption className="mt-2.5 text-[11.5px] leading-[1.6] text-journal-ink dark:text-dark-ink text-justify">
        <strong className="font-semibold text-black dark:text-dark-ink">Fig. 1.</strong>{' '}
        <span className="italic text-journal-muted dark:text-dark-muted">
          Global temporal observation of graduate student survival across ten cities.
        </span>{' '}
        本圖呈現全球不同時區之研究生進入新年度研究週期的時間分布，惟目前尚無證據顯示年度更新與畢業時間存在顯著相關性。
      </figcaption>
    </figure>
  );
}

/** Hook helper to fire fireworks strictly on uncrossed -> crossed city transitions */
export function useCityFireworks(
  currentUtcMs: number,
  isPreview: boolean,
  onNewFireworks: (events: FireworkEvent[]) => void,
) {
  const prevCrossedRef = useRef<Set<string> | null>(null);
  const seqRef = useRef(0);

  useEffect(() => {
    const nowCrossed = new Set(
      CITIES_WITH_TARGETS.filter((c) => currentUtcMs >= c.targetUtcMs).map((c) => c.id),
    );

    if (prevCrossedRef.current === null) {
      prevCrossedRef.current = nowCrossed;
      return;
    }

    const newlyCrossed: FireworkEvent[] = [];
    for (const city of CITIES_WITH_TARGETS) {
      if (nowCrossed.has(city.id) && !prevCrossedRef.current.has(city.id)) {
        seqRef.current += 1;
        const {x, y} = projectLonLat(city.lon, city.lat);
        newlyCrossed.push({
          id: `${city.id}-${isPreview ? 'sim' : 'live'}-${seqRef.current}`,
          cityId: city.id,
          x,
          y,
        });
      }
    }

    prevCrossedRef.current = nowCrossed;
    if (newlyCrossed.length > 0) {
      onNewFireworks(newlyCrossed);
    }
  }, [currentUtcMs, isPreview, onNewFireworks]);
}
