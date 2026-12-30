/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useRef, useState} from 'react';
import {Moon, Sun} from 'lucide-react';
import {SafeImage} from './components/SafeImage';
import {TreeFortuneModal} from './components/TreeFortuneModal';
import {ResearchChartsSection} from './components/ResearchCharts';
import {NewYearSpecialIssue} from './components/NewYearSpecialIssue';
import {DidiTreeButton, type TreeDrawPhase} from './components/DidiTreeButton';
import {PostcardWorkshopModal} from './components/PostcardWorkshopModal';
import {POSTCARD_INTRO_COPY} from './data/postcards';
import {FloatingWishesLayer, type FlyingWishAnim} from './components/FloatingWishesLayer';
import {UnfulfilledWishesSection} from './components/UnfulfilledWishesSection';
import {
  createUserWish,
  DEFAULT_WISHES,
  loadUserWishes,
  MAX_USER_WISHES,
  saveUserWishes,
  type WishItem,
} from './data/wishes';
import {FORTUNES, type FortuneItem} from './data/fortunes';
import {AnnualStudySection} from './components/AnnualStudySection';
import {AnnualReportDocument} from './components/AnnualStudyModals';
import type {AnnualStudyRecord} from './data/annualStudy';

const NEW_YEAR_STORAGE_KEY = 'didi-new-year-mode';

function readInitialNewYearMode(): boolean {
  try {
    return window.localStorage.getItem(NEW_YEAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

const FUNNY_TREE_LOGO = './src/assets/images/funny_tree_logo_1798624825251.jpg';

const NAV_ITEMS = [
  {id: 'home', label: '摘要', num: ''},
  {id: 'about', label: '關於我', num: '1.'},
  {id: 'wishes', label: '未竟願望', num: '1.1'},
  {id: 'skills', label: '技能與興趣', num: '2.'},
  {id: 'projects', label: '作品', num: '3.'},
  {id: 'results', label: '實驗結果與圖表', num: '4.'},
  {id: 'annual-study', label: '年度生存研究報告', num: '7.'},
  {id: 'contact', label: '聯絡', num: '5.'},
  {id: 'postcard', label: '明信片', num: '6.'},
  {id: 'references', label: 'References', num: ''},
] as const;

const KEYWORDS = [
  '網頁開發',
  '人工智慧',
  '太陽能發電預測',
  '儲能排程',
  'Vibe Coding',
  '來自深淵',
  '鏈鋸人',
  '貓咪',
] as const;

const RECENT_TOPICS = [
  '如何讓自己的研究具有實際價值，而不只是讓模型的 RMSE 再下降一點。',
  '如何在 AI 盛行的時代，確保自己真的有在學習，而不是單純擔任 AI 的專案經理。',
  '如何讓技術社群的課程兼具知識性與趣味性，而不是一場大型複製貼上活動。',
] as const;

const SKILLS_AND_INTERESTS = [
  {
    item: '網頁開發',
    description:
      '喜歡簡潔、有質感且具備實際用途的介面，對使用者體驗與視覺設計有一定程度的執著。',
  },
  {
    item: '人工智慧',
    description:
      '喜歡探索機器學習與不同領域結合的可能性，尤其是那些看起來很有趣，實際做起來卻很痛苦的題目。',
  },
  {
    item: 'Vibe Coding',
    description: '擅長將一個簡單的想法逐步擴張成超出原定規模的專案。',
  },
  {
    item: '閱讀論文',
    description: '閱讀速度與截稿日期呈高度相關。',
  },
  {
    item: '動畫',
    description:
      '喜歡《來自深淵》、《鏈鋸人》等作品，對世界觀完整且精神狀態不太健康的故事具有高度興趣。',
  },
  {
    item: '貓咪',
    description: '研究生精神穩定系統的重要組成元件。',
  },
] as const;

const PROJECTS = [
  {
    id: 'bad-fortune',
    figureLabel: 'Fig. 1',
    title: '研究生專用凶籤產生器',
    paragraphs: [
      '有鑑於市面上的抽籤系統過度強調正向鼓勵，因此開發了一款只會抽出凶籤的網頁工具，旨在協助研究生認清現實，並提醒使用者停止 Vibe Coding，回去閱讀論文。',
    ],
    image: './assets/aistudio/___2026-12-30_18.38.40_c706834b.png',
    alt: '研究生渡劫籤抽籤結果截圖：第十三籤 大凶 空有其表與神明解籤畫面',
    linkStatus: '待補',
    contain: true,
  },
  {
    id: 'mediapipe-web',
    figureLabel: 'Fig. 2',
    title: '手勢辨識互動網頁',
    paragraphs: [
      '結合 MediaPipe 與網頁技術，讓使用者透過手勢與畫面進行互動，探索人工智慧在日常娛樂及技術教育中的應用。',
      '本作品亦證實，三小時的課程規劃不代表三小時內能夠結束。',
    ],
    image: './assets/aistudio/___2026-12-30_18.37.53_f2cd7eb4.png',
    alt: 'Gesture Tree 掌心聖誕手勢辨識互動網頁截圖，包含手勢預覽視窗與 3D ASCII 粒子樹畫面',
    linkStatus: '待補',
    contain: true,
  },
  {
    id: 'solar-storage',
    figureLabel: 'Fig. 3',
    title: '太陽能預測與儲能排程',
    paragraphs: [
      '嘗試透過機器學習預測太陽能發電量，並結合儲能排程進行能源管理最佳化。',
      '目前已深刻理解，預測誤差可以量化，但研究生的精神損耗尚缺乏統一的評估指標。',
    ],
    image: './src/assets/images/journal_fig3_studies_1798624776139.jpg',
    alt: '時序預測曲線與分鏡框架之期刊線性圖',
    linkStatus: '待補',
  },
] as const;

const REFERENCES = [
  {
    num: '[1]',
    text: 'Didi,〈為什麼別人的論文看起來都比我的有意義〉，《研究生深夜思考期刊》，2026。',
  },
  {
    num: '[2]',
    text: 'Didi,〈明天再看論文之可行性評估：一項長期縱貫研究〉，研究仍在進行中。',
  },
  {
    num: '[3]',
    text: 'Didi et al.,〈研究生的努力程度與畢業時間之相關性分析〉，實驗結果不具統計顯著性。',
  },
  {
    num: '[4]',
    text: 'Didi,〈從閱讀論文到購買新鍵盤：研究效率提升之錯誤歸因〉，2026。',
  },
  {
    num: '[5]',
    text: 'Didi,〈人工智慧輔助研究是否最終演變為人工智慧獨立研究〉，《生成式人工智慧倫理期刊》。',
  },
  {
    num: '[6]',
    text: 'Didi,〈程式明明可以執行，但沒有人知道為什麼〉，《軟體工程玄學研究》。',
  },
  {
    num: '[7]',
    text: 'Didi,〈原本只想修改一個按鈕，最後重構整個網站〉，《網頁開發災難案例彙編》。',
  },
  {
    num: '[8]',
    text: 'Didi,〈研究生開會前一晚之生產力突增現象〉，多次實驗均成功重現。',
  },
  {
    num: '[9]',
    text: 'Didi,〈指導教授一句「你再想想」所造成的研究方向偏移〉，《非線性動態系統研究》。',
  },
  {
    num: '[10]',
    text: 'Didi,〈再多讀一篇論文是否有助於減少焦慮〉，實驗結果顯示焦慮不減反增。',
  },
  {
    num: '[11]',
    text: 'Didi,〈太陽能發電量與研究生精神狀態之相關性分析〉，兩者皆具有間歇性及不確定性。',
  },
  {
    num: '[12]',
    text: 'Didi,〈模型成功收斂但人生尚未收斂之現象探討〉，《應用數學與存在主義》。',
  },
  {
    num: '[13]',
    text: 'Didi,〈以梯度下降法最小化研究生求知慾〉，實驗於入學後自然完成。',
  },
  {
    num: '[14]',
    text: 'Didi,〈研究創新性的定義：究竟是沒人做過，還是沒人想做〉，《學術哲學評論》。',
  },
  {
    num: '[15]',
    text: 'Didi,〈透過 Notion 建立完美的學習系統，並以此逃避實際學習〉，《現代拖延行為研究》。',
  },
  {
    num: '[16]',
    text: 'Didi,〈研究生待辦事項之指數成長模型〉，目前尚未找到穩定解。',
  },
  {
    num: '[17]',
    text: 'Didi,〈從改別人的計畫書到懷疑自己的閱讀理解能力〉，《高等教育精神損耗研究》。',
  },
  {
    num: '[18]',
    text: 'Didi,〈開啟第 37 個瀏覽器分頁對問題解決能力之影響〉，未找到原始問題。',
  },
  {
    num: '[19]',
    text: 'Didi,〈論文下載數量與實際閱讀數量之巨大落差〉，原始資料儲存於 Zotero，尚未整理。',
  },
  {
    num: '[20]',
    text: 'Didi,〈以貓咪為基礎之研究生情緒調節機制〉，實驗結果良好，惟維護成本偏高。',
  },
  {
    num: '[21]',
    text: 'Didi,〈技術社群中複製貼上行為是否可被視為知識傳遞〉，《教育品質與形式主義》。',
  },
  {
    num: '[22]',
    text: 'Didi,〈如何在不理解數學公式的情況下假裝理解整篇論文〉，因學術倫理疑慮未予收錄。',
  },
  {
    num: '[23]',
    text: 'Didi,〈增加模型複雜度是否能有效掩飾研究動機不足〉，審查委員建議大幅修改。',
  },
  {
    num: '[24]',
    text: 'Didi,〈以畢業為目標函數之研究生多目標最佳化問題〉，受限於指導教授所設定之未知約束條件，目前無可行解。',
  },
  {
    num: '[25]',
    text: 'Didi,〈當初到底為什麼要讀研究所〉，《人生重大決策回顧》，全文不公開。',
  },
  {
    num: '[26]',
    text: 'Didi,〈從改變世界到只想順利畢業：研究生價值觀之演化〉，《高等教育縱貫研究》。',
  },
  {
    num: '[27]',
    text: 'Didi,〈研究所是否為一種大型非自願密室逃脫〉，受試者目前仍未成功離開實驗場域。',
  },
  {
    num: '[28]',
    text: 'Didi,〈研究生於學術體制下維持人類身分之可行性研究〉，Under Review。',
  },
  {
    num: '[29]',
    text: 'Didi,〈努力是否真的有用：基於個人經驗之反例分析〉，因樣本數不足，暫不接受反駁。',
  },
  {
    num: '[30]',
    text: 'Didi,〈本研究最大的貢獻是讓作者順利畢業〉，預計發表，出版日期未知。',
  },
] as const;

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [isNewYear, setIsNewYear] = useState<boolean>(readInitialNewYearMode);
  const [showNewYearToast, setShowNewYearToast] = useState(false);
  const [selectedFortune, setSelectedFortune] = useState<FortuneItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPostcardOpen, setIsPostcardOpen] = useState(false);
  const [showDiscussion, setShowDiscussion] = useState(false);
  const [drawCount, setDrawCount] = useState(0);
  const [drawPhase, setDrawPhase] = useState<TreeDrawPhase>('idle');
  const [userWishes, setUserWishes] = useState<WishItem[]>(loadUserWishes);
  const [activeWishId, setActiveWishId] = useState<string | null>(null);
  const [highlightedWishId, setHighlightedWishId] = useState<string | null>(null);
  const [flyingWish, setFlyingWish] = useState<FlyingWishAnim | null>(null);
  const [annualReportRecord, setAnnualReportRecord] = useState<AnnualStudyRecord | null>(null);
  const drawTimersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    return () => {
      document.documentElement.classList.remove('dark');
    };
  }, [isDark]);

  function clearDrawTimers() {
    for (const id of drawTimersRef.current) {
      window.clearTimeout(id);
    }
    drawTimersRef.current = [];
  }

  useEffect(() => {
    saveUserWishes(userWishes);
  }, [userWishes]);

  useEffect(() => {
    return () => {
      clearDrawTimers();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  function handleToggleNewYear() {
    setIsNewYear((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(NEW_YEAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage write errors (e.g., restricted browsing mode)
      }

      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }

      if (next) {
        setActiveWishId(null);
        setHighlightedWishId(null);
        setFlyingWish(null);
        setShowNewYearToast(true);
        toastTimerRef.current = window.setTimeout(() => {
          setShowNewYearToast(false);
          toastTimerRef.current = null;
        }, 4200);
      } else {
        setShowNewYearToast(false);
      }

      window.scrollTo({top: 0, behavior: 'auto'});
      return next;
    });
  }

  function flashWishHighlight(wishId: string) {
    setHighlightedWishId(wishId);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedWishId((prev) => (prev === wishId ? null : prev));
      highlightTimerRef.current = null;
    }, 5200);
  }

  function handleSubmitWish(text: string, origin: {x: number; y: number}): WishItem | null {
    if (userWishes.length >= MAX_USER_WISHES) return null;
    const created = createUserWish(text, userWishes);
    setUserWishes((prev) => [created, ...prev].slice(0, MAX_USER_WISHES));
    setFlyingWish({
      key: Date.now(),
      startX: origin.x,
      startY: origin.y,
      wishId: created.id,
    });
    flashWishHighlight(created.id);
    return created;
  }

  function handleDeleteWish(wishId: string) {
    setUserWishes((prev) => prev.filter((w) => w.id !== wishId));
    setActiveWishId((prev) => (prev === wishId ? null : prev));
    setHighlightedWishId((prev) => (prev === wishId ? null : prev));
  }

  function handleViewMyStar(wishId: string) {
    flashWishHighlight(wishId);
    setActiveWishId(wishId);
  }

  const allWishes: WishItem[] = [...userWishes, ...DEFAULT_WISHES];

  async function handlePrintAnnualReport(record: AnnualStudyRecord) {
    setAnnualReportRecord(record);
    if (typeof document !== 'undefined' && 'fonts' in document) {
      try {
        await document.fonts.ready;
      } catch {
        // Proceed gracefully
      }
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.print();
      });
    });
  }

  function handleToggleTheme() {
    setIsDark((prev) => !prev);
  }

  function pickNextFortune(previousId?: string): FortuneItem {
    if (FORTUNES.length <= 1) return FORTUNES[0];
    let candidate = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    let guard = 0;
    while (candidate.id === previousId && guard < 10) {
      candidate = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
      guard += 1;
    }
    return candidate;
  }

  function revealDrawnFortune() {
    const next = pickNextFortune(selectedFortune?.id);
    setSelectedFortune(next);
    setShowDiscussion(false);
    setDrawCount((prev) => prev + 1);
    setIsModalOpen(true);
    setDrawPhase('idle');
  }

  function startDrawSequence() {
    if (drawPhase !== 'idle') return;
    clearDrawTimers();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      revealDrawnFortune();
      return;
    }

    // 1. Shake vigorously around base (0-680ms)
    setDrawPhase('shaking');

    // 2. Brief suspenseful pause (680-880ms)
    drawTimersRef.current.push(
      window.setTimeout(() => setDrawPhase('paused'), 680),
    );

    // 3. Spit cream-white paper slip out of tree mouth (880-1300ms)
    drawTimersRef.current.push(
      window.setTimeout(() => setDrawPhase('spitting'), 880),
    );

    // 4. Slip unfolds / expands in mid-air (1300-1750ms)
    drawTimersRef.current.push(
      window.setTimeout(() => setDrawPhase('expanding'), 1300),
    );

    // 5. Open original fortune modal after full ~1.75s sequence
    drawTimersRef.current.push(
      window.setTimeout(() => revealDrawnFortune(), 1750),
    );
  }

  function handleDrawFortune() {
    startDrawSequence();
  }

  function handleRedrawFortune() {
    if (drawPhase !== 'idle') return;
    // Close result modal first so the user sees the tree wobble & spit again
    setIsModalOpen(false);
    if (window.scrollY > 120) {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
    drawTimersRef.current.push(
      window.setTimeout(() => startDrawSequence(), 120),
    );
  }

  return (
    <>
    <div className="min-h-screen bg-desk dark:bg-dark-desk text-journal-ink dark:text-dark-ink transition-colors duration-200 px-0 sm:px-6 py-0 sm:py-8 print:hidden">
      {isNewYear ? (
        <NewYearSpecialIssue
          isDark={isDark}
          drawPhase={drawPhase}
          logoSrc={FUNNY_TREE_LOGO}
          onToggleTheme={handleToggleTheme}
          onExitSpecialIssue={handleToggleNewYear}
          onDrawFortune={handleDrawFortune}
        />
      ) : (
      /* Authentic Elsevier-style Personal Profile Academic Paper Sheet */
      <article className="max-w-[980px] mx-auto bg-sheet dark:bg-dark-sheet paper-sheet-shadow px-5 sm:px-14 pt-5 pb-16 transition-colors duration-200 overflow-x-clip">
        {/* Running header line with 模擬新年快樂 & 切換主題 toggles */}
        <div className="flex flex-wrap items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-2 pb-2.5 border-b border-journal-rule-light dark:border-dark-rule-light">
          <div className="hidden sm:block" aria-hidden="true" />
          <p className="text-left sm:text-center text-[11px] sm:text-xs text-journal-blue dark:text-dark-blue tracking-wide truncate min-w-0 max-w-full">
            Journal of Graduate Student Survival: X
          </p>
          <div className="flex items-center justify-end gap-1.5 shrink-0 ml-auto sm:ml-0">
            <button
              type="button"
              onClick={handleToggleNewYear}
              aria-pressed={isNewYear}
              className="font-ui inline-flex items-center justify-center h-7 px-2 text-[11px] font-medium rounded-xs border border-journal-rule-light dark:border-dark-rule bg-transparent text-journal-muted dark:text-dark-muted hover:border-journal-blue dark:hover:border-dark-blue hover:text-journal-blue dark:hover:text-dark-blue transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journal-blue dark:focus-visible:outline-dark-blue"
            >
              模擬新年快樂
            </button>
            <button
              type="button"
              onClick={handleToggleTheme}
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
        <section id="home" className="scroll-mt-6 pt-4 pb-8">
          {/* 3-column journal masthead with thick black underline */}
          <div className="grid grid-cols-[72px_1fr] sm:grid-cols-[118px_1fr_92px] gap-3 sm:gap-5 items-stretch pb-4 border-b-[2px] border-black dark:border-dark-ink">
            {/* Left: Interactive DIDI-TREE logo with full shake-pause-spit-expand animation */}
            <DidiTreeButton
              logoSrc={FUNNY_TREE_LOGO}
              drawPhase={drawPhase}
              onDrawFortune={handleDrawFortune}
            />

            {/* Center: Signature flat light-gray masthead banner */}
            <div className="bg-masthead-box dark:bg-dark-masthead-box px-3 sm:px-6 py-3 sm:py-3.5 flex flex-col justify-between items-center text-center transition-colors duration-200">
              <p className="text-[11px] sm:text-xs text-journal-ink dark:text-dark-ink">
                Contents lists available at{' '}
                <span className="text-journal-blue dark:text-dark-blue">GDGoC</span>
              </p>

              <p className="my-2 sm:my-3 text-base sm:text-[26px] leading-tight font-medium text-black dark:text-dark-ink tracking-tight">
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

            {/* Right: Miniature journal cover thumbnail */}
            <div className="hidden sm:flex flex-col justify-between w-[92px] h-[126px] bg-gradient-to-br from-[#061c1b] via-[#0c3f34] to-[#081f33] border border-black/30 p-2 text-white select-none shrink-0">
              <div className="border-t border-white/40 pt-1">
                <p className="text-[7px] leading-tight opacity-85">Journal of</p>
                <p className="text-[10px] font-semibold leading-[1.15] mt-0.5 text-[#d7f57f]">
                  Didi Notes: X
                </p>
              </div>
              <div className="flex justify-center my-1">
                <SafeImage
                  src={FUNNY_TREE_LOGO}
                  alt="期刊封面縮圖"
                  fallbackTitle="X"
                  className="w-10 h-10 object-contain invert opacity-90"
                />
              </div>
              <p className="text-[6.5px] tracking-wider uppercase opacity-75 border-t border-white/30 pt-0.5 text-center">
                GDGoC Edition
              </p>
            </div>
          </div>

          {/* Paper Article Title */}
          <div className="pt-7 sm:pt-9">
            <h1 className="text-[24px] sm:text-[32px] leading-[1.28] font-semibold text-black dark:text-dark-ink tracking-[-0.01em] max-w-4xl">
              關於 Didi：一名研究生在學術理想與畢業門檻之間的生存研究
            </h1>

            {/* Author line with superscript affiliation & star */}
            <p className="mt-4 text-lg sm:text-[21px] text-black dark:text-dark-ink leading-snug">
              <span>Didi</span>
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

            {/* Affiliation line */}
            <p className="mt-2.5 text-[11px] sm:text-xs italic text-journal-ink dark:text-dark-muted leading-relaxed">
              <sup className="not-italic mr-1">a</sup>
              資工研究生 · 研究方向：人工智慧、太陽能發電預測、儲能排程
            </p>
          </div>

          {/* Exact Elsevier 2-column ARTICLE INFO | ABSTRACT block */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-9">
            {/* Left narrow column: ARTICLE INFO */}
            <div className="md:col-span-5 lg:col-span-4 border-t border-b border-journal-rule dark:border-dark-rule py-2.5 flex flex-col">
              <p className="journal-spaced-label text-black dark:text-dark-ink pb-2 border-b border-journal-rule dark:border-dark-rule">
                Article Info
              </p>

              <div className="pt-2.5 text-[11.5px] leading-[1.55] text-black dark:text-dark-ink">
                <p className="italic text-journal-muted dark:text-dark-muted mb-1">Keywords:</p>
                <p className="text-black dark:text-dark-ink leading-[1.65]">
                  {KEYWORDS.map((kw, idx) => (
                    <span key={kw}>
                      {kw}
                      {idx < KEYWORDS.length - 1 && (
                        <span className="mx-1.5 text-journal-rule dark:text-dark-rule" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </p>

                <nav
                  aria-label="論文目錄"
                  className="mt-3 pt-2.5 border-t border-journal-rule-light dark:border-dark-rule-light"
                >
                  <p className="italic text-journal-muted dark:text-dark-muted mb-1.5">Contents:</p>
                  <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
                    {NAV_ITEMS.map((item) => (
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

            {/* Right wide column: ABSTRACT */}
            <div className="md:col-span-7 lg:col-span-8 border-t border-b border-journal-rule dark:border-dark-rule py-2.5 flex flex-col">
              <p className="journal-spaced-label text-black dark:text-dark-ink pb-2 border-b border-journal-rule dark:border-dark-rule">
                Abstract <span className="tracking-normal font-normal ml-1">摘要</span>
              </p>

              <div className="pt-2.5 text-[14.5px] sm:text-[15px] leading-[1.82] text-black dark:text-dark-ink text-justify">
                <p>
                  本研究以一名資工研究生為觀察對象，探討其在閱讀論文、修改程式與懷疑研究價值之間的生存現況。本研究對象平時透過網頁開發、人工智慧及各式小工具，試圖解決生活中的問題，卻時常衍生出更多問題。期望透過 GDGoC 認識願意共同探索技術、實踐有趣想法，且不甘於只會複製貼上的夥伴。目前研究仍在進行中，畢業時間尚待驗證，歡迎各界人士交流。
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: 關於我 Introduction */}
        <section id="about" className="scroll-mt-6 mt-4">
          <h2 className="text-[17px] font-bold text-black dark:text-dark-ink mb-3.5">
            1. 關於我 <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">Introduction</span>
          </h2>
          <div className="md:columns-2 md:gap-9 text-[14.5px] leading-[1.8] text-black dark:text-dark-ink text-justify space-y-3.5">
            <p>
              嗨，我是 Didi，目前是一名資工研究生，研究方向為人工智慧、太陽能發電預測及儲能排程。
            </p>
            <p>
              平時喜歡探索各種新技術，也熱衷於研究如何讓不同領域的知識產生連結。學習方式包含閱讀論文、實作驗證，以及在實驗結果不如預期時重新審視人生
              <a
                href="#references"
                className="text-journal-blue dark:text-dark-blue hover:underline mx-0.5"
              >
                [1, 2]
              </a>
              。
            </p>
            <div className="break-inside-avoid pt-1">
              <p className="font-semibold text-black dark:text-dark-ink mb-1.5">
                近期關注的議題：
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-left">
                {RECENT_TOPICS.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Unfulfilled Wishes Observation Project (directly below 1. 關於我, normal journal only) */}
        <UnfulfilledWishesSection
          userWishes={userWishes}
          onSubmitWish={handleSubmitWish}
          onDeleteWish={handleDeleteWish}
          onViewMyStar={handleViewMyStar}
        />

        {/* Section 2: 技能與興趣 Skills & Interests */}
        <section
          id="skills"
          className="scroll-mt-6 mt-12 pt-8 border-t border-journal-rule-light dark:border-dark-rule-light"
        >
          <h2 className="text-[17px] font-bold text-black dark:text-dark-ink mb-4">
            2. 技能與興趣 <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">Skills &amp; Interests</span>
          </h2>

          <p className="text-[12.5px] text-black dark:text-dark-ink mb-2">
            <strong>Table 1.</strong> 研究對象之技能與興趣調查結果
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-t-[1.5px] border-b-[1.5px] border-black dark:border-dark-ink text-[14px] border-collapse">
              <thead>
                <tr className="border-b border-journal-rule dark:border-dark-rule text-left">
                  <th className="py-2 pr-6 font-semibold text-black dark:text-dark-ink whitespace-nowrap w-[140px]">
                    項目
                  </th>
                  <th className="py-2 font-semibold text-black dark:text-dark-ink">
                    說明
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-journal-rule-light dark:divide-dark-rule-light">
                {SKILLS_AND_INTERESTS.map((row) => (
                  <tr key={row.item}>
                    <td className="py-2.5 pr-6 font-medium text-black dark:text-dark-ink align-top whitespace-nowrap">
                      {row.item}
                    </td>
                    <td className="py-2.5 text-journal-ink dark:text-dark-ink leading-relaxed align-top">
                      {row.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 3: 作品 Projects */}
        <section
          id="projects"
          className="scroll-mt-6 mt-12 pt-8 border-t border-journal-rule-light dark:border-dark-rule-light"
        >
          <h2 className="text-[17px] font-bold text-black dark:text-dark-ink mb-6">
            3. 作品 <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">Projects</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
            {PROJECTS.map((project) => (
              <figure key={project.id} className="flex flex-col">
                <div className="border border-journal-rule-light dark:border-dark-rule p-1.5 bg-[#fafafa] dark:bg-dark-masthead-box">
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <SafeImage
                      src={project.image}
                      alt={project.alt}
                      fallbackTitle={project.figureLabel}
                      className={`w-full h-full dark:brightness-95 transition-[filter] duration-200 ${
                        'contain' in project && project.contain
                          ? 'object-contain bg-white dark:bg-[#1f2024]'
                          : 'object-cover'
                      }`}
                    />
                  </div>
                </div>
                <figcaption className="mt-3 flex-1 flex flex-col text-[13.5px] leading-[1.7] text-black dark:text-dark-ink">
                  <h3 className="font-semibold text-[14.5px] text-black dark:text-dark-ink mb-1.5">
                    <span className="mr-1.5">{project.figureLabel}</span>
                    {project.title}
                  </h3>
                  <div className="space-y-2 text-journal-ink dark:text-dark-ink flex-1 text-justify">
                    {project.paragraphs.map((text) => (
                      <p key={text}>{text}</p>
                    ))}
                  </div>
                  <p className="mt-3 pt-2 border-t border-journal-rule-light dark:border-dark-rule-light flex items-center justify-between gap-3 text-[12px]">
                    <span className="text-journal-muted dark:text-dark-muted">作品連結</span>
                    <span className="text-journal-blue dark:text-dark-blue">
                      {project.linkStatus}
                    </span>
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Section 4: 實驗結果與圖表分析 (Fig. 4-9) */}
        <ResearchChartsSection />

        {/* Section 7: 2026 年度生存研究報告 (placed after Section 4, before Section 5 Contact) */}
        <AnnualStudySection
          onReportRecordChange={setAnnualReportRecord}
          onRequestPrintPdf={handlePrintAnnualReport}
        />

        {/* Section 5: 聯絡 Contact */}
        <section
          id="contact"
          className="scroll-mt-6 mt-12 pt-8 border-t border-journal-rule-light dark:border-dark-rule-light"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-7">
              <h2 className="text-[17px] font-bold text-black dark:text-dark-ink mb-3">
                5. 聯絡 <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">Contact</span>
              </h2>
              <p className="text-[14.5px] leading-[1.8] text-black dark:text-dark-ink text-justify">
                歡迎交流網頁開發、人工智慧、研究方向、社群課程規劃，以及任何看似不切實際但值得嘗試的想法。
              </p>
              <p className="mt-3 text-[12.5px] italic text-journal-muted dark:text-dark-muted">
                回覆速度受研究進度、教授行程及當日精神狀態影響。
              </p>
            </div>

            <div className="md:col-span-5">
              <dl className="border-t-[1.5px] border-b-[1.5px] border-black dark:border-dark-ink divide-y divide-journal-rule-light dark:divide-dark-rule-light text-[13.5px]">
                <div className="py-2.5 flex items-center justify-between gap-6">
                  <dt className="text-journal-muted dark:text-dark-muted">GitHub</dt>
                  <dd className="font-medium">
                    <a
                      href="https://github.com/diyun1225"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-journal-blue dark:text-dark-blue hover:underline break-all"
                    >
                      github.com/diyun1225
                    </a>
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-6">
                  <dt className="text-journal-muted dark:text-dark-muted">Email</dt>
                  <dd className="text-black dark:text-dark-ink font-medium">待補</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Section 6: DIDI-TREE 明信片 (placed above References & Declarations) */}
        <section
          id="postcard"
          className="scroll-mt-6 mt-12 pt-8 border-t border-journal-rule-light dark:border-dark-rule-light"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="text-[17px] font-bold text-black dark:text-dark-ink mb-2.5">
                6. DIDI-TREE 明信片{' '}
                <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">
                  Graduate Student Emotional Support Center
                </span>
              </h2>
              <p className="text-[14.5px] leading-[1.8] text-black dark:text-dark-ink text-justify">
                {POSTCARD_INTRO_COPY}
              </p>
            </div>
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => setIsPostcardOpen(true)}
                className="font-ui inline-flex items-center justify-center px-5 py-2.5 text-[13px] font-medium border border-black dark:border-dark-ink bg-black text-white dark:bg-dark-ink dark:text-black hover:bg-journal-blue hover:border-journal-blue dark:hover:bg-dark-blue dark:hover:border-dark-blue transition-colors cursor-pointer whitespace-nowrap"
              >
                抽取明信片
              </button>
            </div>
          </div>
        </section>

        {/* References 參考文獻 */}
        <section
          id="references"
          className="scroll-mt-6 mt-12 pt-8 border-t border-journal-rule-light dark:border-dark-rule-light"
        >
          <h2 className="text-[16px] font-bold text-black dark:text-dark-ink mb-4">
            References <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">參考文獻</span>
          </h2>
          <ol className="md:columns-2 md:gap-8 text-[12.5px] leading-[1.65] text-journal-ink dark:text-dark-ink space-y-2">
            {REFERENCES.map((ref) => (
              <li
                key={ref.num}
                className="break-inside-avoid grid grid-cols-[2.4rem_1fr] gap-1"
              >
                <span className="text-journal-blue dark:text-dark-blue tabular-nums">
                  {ref.num}
                </span>
                <span className="text-justify">{ref.text}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-[12px] italic text-journal-muted dark:text-dark-muted">
            上述文獻皆為虛構。作者的精神耗損則不一定。
          </p>
        </section>

        {/* Academic Declarations: Conflict of Interest, Acknowledgements, Limitations */}
        <section className="mt-10 pt-6 border-t border-journal-rule dark:border-dark-rule grid grid-cols-1 md:grid-cols-3 gap-6 text-[13px] leading-[1.75]">
          <div>
            <h3 className="font-bold text-black dark:text-dark-ink mb-1.5">
              Conflict of Interest <span className="font-normal text-journal-muted dark:text-dark-muted block text-[11.5px]">利益衝突聲明</span>
            </h3>
            <p className="text-journal-ink dark:text-dark-muted">
              作者聲明，學術理想與順利畢業之間存在潛在利益衝突。
            </p>
          </div>
          <div>
            <h3 className="font-bold text-black dark:text-dark-ink mb-1.5">
              Acknowledgements <span className="font-normal text-journal-muted dark:text-dark-muted block text-[11.5px]">致謝</span>
            </h3>
            <p className="text-journal-ink dark:text-dark-muted">
              感謝人工智慧、咖啡因及家中的貓，為本研究對象提供必要的生存支持。
            </p>
          </div>
          <div>
            <h3 className="font-bold text-black dark:text-dark-ink mb-1.5">
              Limitations <span className="font-normal text-journal-muted dark:text-dark-muted block text-[11.5px]">研究限制</span>
            </h3>
            <p className="text-journal-ink dark:text-dark-muted">
              受限於作者能力、時間及精神狀態，本頁面將不定期更新，且不保證更新。
            </p>
          </div>
        </section>

        {/* Subtle journal running footer */}
        <footer className="mt-12 pt-4 border-t border-journal-rule dark:border-dark-rule flex items-center justify-start text-[11px] text-journal-muted dark:text-dark-muted">
          <p>Didi · 個人頁</p>
        </footer>
      </article>
      )}

      {/* Quiet simulation notice toast shown briefly when entering the Special Issue */}
      {showNewYearToast && (
        <div
          role="status"
          aria-live="polite"
          onClick={() => setShowNewYearToast(false)}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-max max-w-[calc(100vw-2rem)] px-4 py-2.5 bg-ny-sky text-ny-ink border border-ny-gold/60 paper-sheet-shadow text-[12.5px] leading-snug text-center cursor-pointer animate-ny-fade-in"
        >
          已進入跨年特刊：SPECIAL ISSUE — JANUARY 2027。
        </div>
      )}

      <TreeFortuneModal
        isOpen={isModalOpen}
        fortune={selectedFortune}
        drawCount={drawCount}
        logoSrc={FUNNY_TREE_LOGO}
        isDrawing={drawPhase !== 'idle'}
        showDiscussion={showDiscussion}
        onToggleDiscussion={() => setShowDiscussion((prev) => !prev)}
        onRedraw={handleRedrawFortune}
        onClose={() => setIsModalOpen(false)}
      />
      <PostcardWorkshopModal
        isOpen={isPostcardOpen}
        logoSrc={FUNNY_TREE_LOGO}
        onClose={() => setIsPostcardOpen(false)}
      />

      {/* Quiet floating wish stars exclusively on the normal journal paper */}
      {!isNewYear && (
        <FloatingWishesLayer
          wishes={allWishes}
          activeWishId={activeWishId}
          highlightedWishId={highlightedWishId}
          flyingWish={flyingWish}
          onSelectWish={(id) => setActiveWishId((prev) => (prev === id ? null : id))}
          onCloseWish={() => setActiveWishId(null)}
          onFlyingComplete={() => setFlyingWish(null)}
        />
      )}
    </div>

    {/* Dedicated print-only A4 white-paper report sheet (always light mode, zero UI chrome) */}
    {annualReportRecord && (
      <div className="hidden print:block bg-white text-[#111111]">
        <AnnualReportDocument record={annualReportRecord} />
      </div>
    )}
    </>
  );
}
