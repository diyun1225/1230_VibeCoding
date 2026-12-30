import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Moon, Sun} from 'lucide-react';
import {SafeImage} from './SafeImage';
import {DidiTreeButton, type TreeDrawPhase} from './DidiTreeButton';
import {
  GlobalObservationMap,
  useCityFireworks,
  type FireworkEvent,
} from './GlobalObservationMap';
import {
  CITIES_WITH_TARGETS,
  SIM_END_UTC_MS,
  SIM_START_UTC_MS,
  SPECIAL_ISSUE_REFERENCES,
  formatLocalDateTime,
} from '../data/newYearCities';

const SPECIAL_KEYWORDS = [
  'Graduate Student Survival',
  'New Year',
  'Time Zones',
  'Academic Burnout',
  'Deadline',
] as const;

const SPECIAL_CONTENTS = [
  {id: 'si-home', label: '摘要', num: ''},
  {id: 'si-intro', label: '研究背景', num: '1.'},
  {id: 'si-observation', label: '全球觀測實驗', num: '2.'},
  {id: 'si-results', label: '實驗結果與紀錄', num: '3.'},
  {id: 'si-conclusion', label: '結論', num: '4.'},
  {id: 'si-limitations', label: '研究限制', num: '5.'},
  {id: 'si-references', label: 'References', num: ''},
] as const;

const SIM_DURATION_MS = 14000; // Fast-forward spans full 24h wave across ~14s

interface NewYearSpecialIssueProps {
  isDark: boolean;
  drawPhase: TreeDrawPhase;
  logoSrc: string;
  onToggleTheme: () => void;
  onExitSpecialIssue: () => void;
  onDrawFortune: () => void;
}

export function NewYearSpecialIssue({
  isDark,
  drawPhase,
  logoSrc,
  onToggleTheme,
  onExitSpecialIssue,
  onDrawFortune,
}: NewYearSpecialIssueProps) {
  const [realtimeUtcMs, setRealtimeUtcMs] = useState<number>(() => Date.now());
  const [previewUtcMs, setPreviewUtcMs] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedCityId, setSelectedCityId] = useState<string>('taipei');
  const [fireworks, setFireworks] = useState<FireworkEvent[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const fireworkTimersRef = useRef<number[]>([]);

  const isPreview = previewUtcMs !== null;
  const currentUtcMs = previewUtcMs ?? realtimeUtcMs;

  // Keep live wall-clock ticking every second when not previewing
  useEffect(() => {
    const timer = window.setInterval(() => {
      setRealtimeUtcMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Fast-forward simulation playback loop
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
      return;
    }

    const totalSpan = SIM_END_UTC_MS - SIM_START_UTC_MS;
    const rateMsPerRealMs = totalSpan / SIM_DURATION_MS;

    const step = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const delta = now - lastFrameRef.current;
      lastFrameRef.current = now;

      let reachedEnd = false;
      setPreviewUtcMs((prev) => {
        const base = prev ?? SIM_START_UTC_MS;
        const next = base + delta * rateMsPerRealMs;
        if (next >= SIM_END_UTC_MS) {
          reachedEnd = true;
          return SIM_END_UTC_MS;
        }
        return next;
      });

      if (reachedEnd) {
        setIsPlaying(false);
        return;
      }
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
    };
  }, [isPlaying]);

  // Cleanup firework auto-removal timers on unmount
  useEffect(() => {
    return () => {
      for (const id of fireworkTimersRef.current) {
        window.clearTimeout(id);
      }
      fireworkTimersRef.current = [];
    };
  }, []);

  const handleNewFireworks = useCallback((events: FireworkEvent[]) => {
    setFireworks((prev) => [...prev, ...events]);
    const idsToRemove = new Set(events.map((e) => e.id));
    const timer = window.setTimeout(() => {
      setFireworks((prev) => prev.filter((item) => !idsToRemove.has(item.id)));
    }, 1750);
    fireworkTimersRef.current.push(timer);
  }, []);

  useCityFireworks(currentUtcMs, isPreview, handleNewFireworks);

  function handleTogglePlay() {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    setPreviewUtcMs((prev) => {
      if (prev === null || prev >= SIM_END_UTC_MS - 1000) {
        return SIM_START_UTC_MS;
      }
      return prev;
    });
    setIsPlaying(true);
  }

  function handleScrubTimeline(utcMs: number) {
    setIsPlaying(false);
    setPreviewUtcMs(utcMs);
  }

  function handleReturnRealtime() {
    setIsPlaying(false);
    setPreviewUtcMs(null);
    setRealtimeUtcMs(Date.now());
  }

  // Strictly separated live vs preview records, deduplicated & ordered chronologically
  const liveRecords = useMemo(() => {
    return CITIES_WITH_TARGETS.filter((city) => realtimeUtcMs >= city.targetUtcMs).map(
      (city, index) => ({
        obsId: `OBS-2027-${String(index + 1).padStart(2, '0')}`,
        city,
        localTime: formatLocalDateTime(city.targetUtcMs, city.timeZone),
      }),
    );
  }, [realtimeUtcMs]);

  const previewRecords = useMemo(() => {
    if (previewUtcMs === null) return [];
    return CITIES_WITH_TARGETS.filter((city) => previewUtcMs >= city.targetUtcMs).map(
      (city, index) => ({
        obsId: `SIM-2027-${String(index + 1).padStart(2, '0')}`,
        city,
        localTime: formatLocalDateTime(city.targetUtcMs, city.timeZone),
      }),
    );
  }, [previewUtcMs]);

  const activeRecords = isPreview ? previewRecords : liveRecords;
  const allCitiesCrossed = activeRecords.length === CITIES_WITH_TARGETS.length;

  return (
    <article className="max-w-[980px] mx-auto bg-sheet dark:bg-dark-sheet paper-sheet-shadow px-5 sm:px-14 pt-5 pb-16 transition-colors duration-200 overflow-x-clip animate-ny-fade-in">
      {/* Running header line matching personal profile paper */}
      <div className="flex flex-wrap items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-2 pb-2.5 border-b border-journal-rule-light dark:border-dark-rule-light">
        <div className="hidden sm:block" aria-hidden="true" />
        <p className="text-left sm:text-center text-[11px] sm:text-xs text-journal-blue dark:text-dark-blue tracking-wide truncate min-w-0 max-w-full">
          Journal of Graduate Student Survival: X · Special Issue
        </p>
        <div className="flex items-center justify-end gap-1.5 shrink-0 ml-auto sm:ml-0">
          <button
            type="button"
            onClick={onExitSpecialIssue}
            aria-pressed={true}
            className="font-ui inline-flex items-center justify-center h-7 px-2 text-[11px] font-medium rounded-xs border border-[#9d8143] dark:border-ny-gold bg-[#c9b27c]/15 dark:bg-ny-gold/12 text-[#6e5623] dark:text-ny-gold hover:bg-[#c9b27c]/25 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journal-blue dark:focus-visible:outline-ny-gold"
          >
            終止模擬
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={isDark}
            className="font-ui inline-flex items-center justify-center gap-1 h-7 px-2 text-[11px] font-medium rounded-xs border border-journal-rule-light dark:border-dark-rule bg-transparent text-journal-muted dark:text-dark-muted hover:border-journal-blue dark:hover:border-dark-blue hover:text-journal-blue dark:hover:text-dark-blue transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journal-blue dark:focus-visible:outline-dark-blue"
          >
            {isDark ? (
              <Sun className="w-3 h-3 shrink-0" aria-hidden="true" />
            ) : (
              <Moon className="w-3 h-3 shrink-0" aria-hidden="true" />
            )}
            <span>切換主題</span>
          </button>
        </div>
      </div>

      {/* Masthead + Title + Author + ARTICLE INFO | ABSTRACT */}
      <section id="si-home" className="scroll-mt-6 pt-4 pb-8">
        <div className="grid grid-cols-[72px_1fr] sm:grid-cols-[118px_1fr_92px] gap-3 sm:gap-5 items-stretch pb-4 border-b-[2px] border-black dark:border-dark-ink">
          {/* Left: Preserved clickable wobbling DIDI-TREE logo with full slip-spit animation */}
          <DidiTreeButton
            logoSrc={logoSrc}
            drawPhase={drawPhase}
            onDrawFortune={onDrawFortune}
          />

          {/* Center: Signature flat gray masthead banner with Special Issue badge */}
          <div className="bg-masthead-box dark:bg-dark-masthead-box px-3 sm:px-6 py-3 sm:py-3.5 flex flex-col justify-between items-center text-center transition-colors duration-200">
            <p className="font-ui text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] text-[#7a612a] dark:text-ny-gold uppercase">
              SPECIAL ISSUE — JANUARY 2027
            </p>

            <p className="my-2 sm:my-2.5 text-base sm:text-[25px] leading-tight font-medium text-black dark:text-dark-ink tracking-tight">
              Didi Personal Profile: X
            </p>

            <p className="text-[10px] sm:text-xs text-journal-ink dark:text-dark-ink">
              journal homepage:{' '}
              <a
                href="https://github.com/diyun1225"
                target="_blank"
                rel="noopener noreferrer"
                className="text-journal-blue dark:text-dark-blue hover:underline break-all"
              >
                github.com/diyun1225
              </a>
            </p>
          </div>

          {/* Right: Midnight-blue & champagne-gold New Year Special Issue cover thumbnail */}
          <div className="hidden sm:flex flex-col justify-between w-[92px] h-[126px] bg-gradient-to-br from-[#071022] via-[#0d1c38] to-[#17284a] border border-ny-gold/60 p-2 text-ny-ink select-none shrink-0">
            <div className="border-t border-ny-gold/60 pt-1">
              <p className="text-[6px] tracking-[0.16em] uppercase text-ny-gold">Special Issue</p>
              <p className="text-[9.5px] font-semibold leading-[1.15] mt-0.5 text-ny-ink">
                New Year 2027
              </p>
            </div>
            <div className="flex justify-center my-1">
              <SafeImage
                src={logoSrc}
                alt="跨年特刊封面 DIDI-TREE 徽章"
                fallbackTitle="27"
                className="w-10 h-10 object-contain invert opacity-90"
              />
            </div>
            <p className="text-[6px] tracking-[0.14em] uppercase text-ny-gold/90 border-t border-ny-gold/40 pt-0.5 text-center">
              DIDI-TREE
            </p>
          </div>
        </div>

        {/* Paper Article Title */}
        <div className="pt-7 sm:pt-9">
          <h1 className="text-[24px] sm:text-[31px] leading-[1.3] font-semibold text-black dark:text-dark-ink tracking-[-0.01em] max-w-4xl">
            全球研究生跨年度生存觀測：一項跨時區縱貫研究
          </h1>
          <p className="mt-2 text-[14.5px] sm:text-[16px] italic text-journal-muted dark:text-dark-muted leading-snug max-w-4xl">
            Global Graduate Student Survival Across the New Year: A Cross-Time-Zone Longitudinal Study
          </p>

          <p className="mt-4 text-lg sm:text-[21px] text-black dark:text-dark-ink leading-snug">
            <span>Didi et al.</span>
            <sup className="ml-0.5 text-xs text-journal-blue dark:text-dark-blue font-normal">
              a, *
            </sup>
            <span
              aria-hidden="true"
              title="Author identifier"
              className="ml-1.5 inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#a6ce39] text-white font-ui text-[8px] font-bold align-middle -translate-y-0.5"
            >
              iD
            </span>
          </p>

          <p className="mt-2.5 text-[11px] sm:text-xs italic text-journal-ink dark:text-dark-muted leading-relaxed">
            <sup className="not-italic mr-1">a</sup>
            Special Issue — January 2027 · Cross-Time-Zone Observation Project
          </p>
        </div>

        {/* Balanced Elsevier ARTICLE INFO | ABSTRACT */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-9">
          <div className="md:col-span-5 lg:col-span-4 border-t border-b border-journal-rule dark:border-dark-rule py-2.5 flex flex-col">
            <p className="journal-spaced-label text-black dark:text-dark-ink pb-2 border-b border-journal-rule dark:border-dark-rule">
              Article Info
            </p>
            <div className="pt-2.5 text-[11.5px] leading-[1.55] text-black dark:text-dark-ink">
              <p className="italic text-journal-muted dark:text-dark-muted mb-1">Keywords:</p>
              <p className="leading-[1.65]">
                {SPECIAL_KEYWORDS.map((kw, idx) => (
                  <span key={kw}>
                    {kw}
                    {idx < SPECIAL_KEYWORDS.length - 1 && (
                      <span className="mx-1.5 text-journal-rule dark:text-dark-rule" aria-hidden="true">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </p>

              <nav
                aria-label="跨年特刊目錄"
                className="mt-3 pt-2.5 border-t border-journal-rule-light dark:border-dark-rule-light"
              >
                <p className="italic text-journal-muted dark:text-dark-muted mb-1.5">Contents:</p>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
                  {SPECIAL_CONTENTS.map((item) => (
                    <li key={item.id} className="min-w-0">
                      <a
                        href={`#${item.id}`}
                        className="text-journal-blue dark:text-dark-blue hover:underline inline-flex items-baseline gap-1 whitespace-nowrap"
                      >
                        {item.num && <span className="tabular-nums">{item.num}</span>}
                        <span>{item.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>

          <div className="md:col-span-7 lg:col-span-8 border-t border-b border-journal-rule dark:border-dark-rule py-2.5 flex flex-col">
            <p className="journal-spaced-label text-black dark:text-dark-ink pb-2 border-b border-journal-rule dark:border-dark-rule">
              Abstract <span className="tracking-normal font-normal ml-1">摘要</span>
            </p>
            <div className="pt-2.5 text-[14.5px] sm:text-[15px] leading-[1.82] text-black dark:text-dark-ink text-justify">
              <p>
                本研究以全球十座城市為觀測站點，探討年份更迭對研究生之學術進度、精神狀態及畢業意願的潛在影響。透過跨時區即時觀測與時間模擬機制，記錄不同地區進入新年度研究週期的過程。初步假設認為，年份更新未必伴隨研究進度之同步改善。本研究目前仍在進行中，畢業日期尚無法有效預測。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 1. 研究背景 Introduction */}
      <section id="si-intro" className="scroll-mt-6 mt-4">
        <h2 className="text-[17px] font-bold text-black dark:text-dark-ink mb-3.5">
          1. 研究背景{' '}
          <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">
            Introduction
          </span>
        </h2>
        <div className="md:columns-2 md:gap-9 text-[14.5px] leading-[1.82] text-black dark:text-dark-ink text-justify space-y-3.5">
          <p>
            隨著年度更迭，全球各地陸續展開新一年的慶祝活動。然而，研究生並未因年份更新而獲得待辦事項清除、實驗結果改善或論文自動完成等效益。
          </p>
          <p>
            因此，本研究建立全球跨時區觀測系統，以分析研究生如何依地理位置順序進入下一年度的研究循環，並探討跨年是否具備改善學術生涯之實際效益。
          </p>
        </div>
      </section>

      {/* 2. 全球觀測實驗 Global Observation */}
      <section
        id="si-observation"
        className="scroll-mt-6 mt-12 pt-8 border-t border-journal-rule-light dark:border-dark-rule-light"
      >
        <h2 className="text-[17px] font-bold text-black dark:text-dark-ink mb-4">
          2. 全球觀測實驗{' '}
          <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">
            Global Observation
          </span>
        </h2>

        <GlobalObservationMap
          currentUtcMs={currentUtcMs}
          selectedCityId={selectedCityId}
          isPreview={isPreview}
          isPlaying={isPlaying}
          onSelectCity={setSelectedCityId}
          onTogglePlay={handleTogglePlay}
          onScrubTimeline={handleScrubTimeline}
          onReturnRealtime={handleReturnRealtime}
          fireworks={fireworks}
        />
      </section>

      {/* 3. 實驗結果與觀測紀錄 Results & Discussion */}
      <section
        id="si-results"
        className="scroll-mt-6 mt-12 pt-8 border-t border-journal-rule-light dark:border-dark-rule-light"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="text-[17px] font-bold text-black dark:text-dark-ink">
            3. 實驗結果與觀測紀錄{' '}
            <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">
              Results &amp; Discussion
            </span>
          </h2>
          <span className="font-ui text-[11px] text-journal-muted dark:text-dark-muted">
            {isPreview
              ? `預覽觀測紀錄（${previewRecords.length}/${CITIES_WITH_TARGETS.length}）`
              : `即時觀測紀錄（${liveRecords.length}/${CITIES_WITH_TARGETS.length}）`}
          </span>
        </div>

        <p className="text-[12.5px] text-black dark:text-dark-ink mb-2">
          <strong>Table 1.</strong>{' '}
          {isPreview
            ? '預覽模擬環境下各觀測站跨年紀錄（與即時資料分開計算，不重複寫入）'
            : '即時觀測環境下已完成跨年之城市紀錄'}
        </p>

        <div className="overflow-x-auto">
          <table className="w-full border-t-[1.5px] border-b-[1.5px] border-black dark:border-dark-ink text-[13.5px] border-collapse">
            <thead>
              <tr className="border-b border-journal-rule dark:border-dark-rule text-left">
                <th className="py-2 pr-4 font-semibold text-black dark:text-dark-ink whitespace-nowrap">
                  Observation ID
                </th>
                <th className="py-2 pr-4 font-semibold text-black dark:text-dark-ink whitespace-nowrap">
                  City
                </th>
                <th className="py-2 pr-4 font-semibold text-black dark:text-dark-ink whitespace-nowrap">
                  Local Time
                </th>
                <th className="py-2 font-semibold text-black dark:text-dark-ink min-w-[200px]">
                  Observation Result
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-journal-rule-light dark:divide-dark-rule-light">
              {activeRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-6 text-center text-[13px] italic text-journal-muted dark:text-dark-muted"
                  >
                    目前尚無觀測站進入 2027 年度。可點擊上方「模擬年度更新」或拖動「實驗時間軸」預覽各城市依序跨年。
                  </td>
                </tr>
              ) : (
                activeRecords.map((rec) => (
                  <tr
                    key={rec.city.id}
                    onClick={() => setSelectedCityId(rec.city.id)}
                    className={`cursor-pointer transition-colors ${
                      rec.city.id === selectedCityId
                        ? 'bg-masthead-box/60 dark:bg-dark-masthead-box/70'
                        : 'hover:bg-masthead-box/30 dark:hover:bg-dark-masthead-box/35'
                    }`}
                  >
                    <td className="py-2 pr-4 font-ui text-[12px] text-journal-blue dark:text-dark-blue tabular-nums whitespace-nowrap align-top">
                      {rec.obsId}
                    </td>
                    <td className="py-2 pr-4 font-medium text-black dark:text-dark-ink whitespace-nowrap align-top">
                      {rec.city.name}
                    </td>
                    <td className="py-2 pr-4 font-ui text-[12px] text-journal-muted dark:text-dark-muted tabular-nums whitespace-nowrap align-top">
                      {rec.localTime}
                    </td>
                    <td className="py-2 text-journal-ink dark:text-dark-ink leading-relaxed align-top">
                      {rec.city.result}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. 結論 Conclusion */}
      <section
        id="si-conclusion"
        className="scroll-mt-6 mt-12 pt-8 border-t border-journal-rule-light dark:border-dark-rule-light"
      >
        <h2 className="text-[17px] font-bold text-black dark:text-dark-ink mb-3">
          4. 結論{' '}
          <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">
            Conclusion
          </span>
        </h2>
        <p className="text-[14.5px] leading-[1.82] text-black dark:text-dark-ink text-justify">
          {allCitiesCrossed
            ? '本研究成功證實地球持續自轉及年份正常更新。然而，年度更迭對研究進度、學術熱忱及畢業時間之改善效果仍未獲得充分證據。建議未來研究持續追蹤，直到研究對象成功畢業為止。'
            : '研究仍在進行中，結論尚待驗證。'}
        </p>
      </section>

      {/* 5. 研究限制 Limitations */}
      <section
        id="si-limitations"
        className="scroll-mt-6 mt-10 pt-6 border-t border-journal-rule-light dark:border-dark-rule-light"
      >
        <h2 className="text-[17px] font-bold text-black dark:text-dark-ink mb-3">
          5. 研究限制{' '}
          <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">
            Limitations
          </span>
        </h2>
        <p className="text-[14.5px] leading-[1.82] text-black dark:text-dark-ink text-justify">
          本研究僅能預測各地跨年時間，無法預測指導教授何時回覆訊息、模型何時收斂，以及研究生何時畢業。
        </p>
      </section>

      {/* References 參考文獻 */}
      <section
        id="si-references"
        className="scroll-mt-6 mt-12 pt-8 border-t border-journal-rule-light dark:border-dark-rule-light"
      >
        <h2 className="text-[16px] font-bold text-black dark:text-dark-ink mb-4">
          References{' '}
          <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">
            參考文獻
          </span>
        </h2>
        <ol className="text-[13px] leading-[1.7] text-journal-ink dark:text-dark-ink space-y-2">
          {SPECIAL_ISSUE_REFERENCES.map((ref) => (
            <li key={ref.num} className="grid grid-cols-[2.2rem_1fr] gap-1">
              <span className="text-journal-blue dark:text-dark-blue tabular-nums">{ref.num}</span>
              <span className="text-justify">{ref.text}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-[12px] italic text-journal-muted dark:text-dark-muted">
          上述參考文獻皆為虛構的幽默創作。
        </p>
      </section>

      <footer className="mt-12 pt-4 border-t border-journal-rule dark:border-dark-rule flex items-center justify-between text-[11px] text-journal-muted dark:text-dark-muted">
        <p>Didi · 跨年特刊</p>
        <p>SPECIAL ISSUE — JANUARY 2027</p>
      </footer>
    </article>
  );
}
