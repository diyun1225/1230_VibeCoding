import {useEffect, useRef, useState} from 'react';
import {Download, RefreshCw, RotateCw, X} from 'lucide-react';
import type {PostcardSide} from '../data/postcards';
import {generateRandomPostcard, type GeneratedPostcard} from '../data/postcardDatabase';
import {
  downloadPostcardPng,
  loadLocalImage,
  preloadPostcardAssets,
  renderPostcardBack,
  renderPostcardFront,
} from '../utils/renderPostcardCanvas';

interface PostcardWorkshopModalProps {
  isOpen: boolean;
  logoSrc: string;
  onClose: () => void;
}

export function PostcardWorkshopModal({isOpen, logoSrc, onClose}: PostcardWorkshopModalProps) {
  const [card, setCard] = useState<GeneratedPostcard>(() => generateRandomPostcard());
  const [side, setSide] = useState<PostcardSide>('front');
  const [cardSeq, setCardSeq] = useState(0);
  const [loadedImages, setLoadedImages] = useState<Record<string, HTMLImageElement | null>>({});
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [downloadNote, setDownloadNote] = useState('');

  const frontCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const backCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const noteTimerRef = useRef<number | null>(null);
  const hasOpenedOnceRef = useRef(false);

  // Lock page scroll & handle Escape cleanly without shifting journal scroll position
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    // Ensure front side is shown cleanly whenever reopened (keep fresh random card on first open)
    if (!hasOpenedOnceRef.current) {
      hasOpenedOnceRef.current = true;
    } else {
      setSide('front');
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (noteTimerRef.current !== null) {
        window.clearTimeout(noteTimerRef.current);
      }
    };
  }, []);

  // Load DIDI-TREE emblem once
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    loadLocalImage(logoSrc).then((img) => {
      if (active) setLogoImg(img);
    });
    return () => {
      active = false;
    };
  }, [isOpen, logoSrc]);

  // Preload active background image
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    preloadPostcardAssets(card.backgroundId, logoSrc).then(({images}) => {
      if (active) setLoadedImages((prev) => ({...prev, ...images}));
    });
    return () => {
      active = false;
    };
  }, [isOpen, card.backgroundId, logoSrc]);

  // Render exact 1500x1000 front canvas
  useEffect(() => {
    if (!isOpen || !frontCanvasRef.current) return;
    let cancelled = false;
    const draw = () => {
      if (cancelled || !frontCanvasRef.current) return;
      renderPostcardFront(frontCanvasRef.current, card, loadedImages);
    };
    draw();
    if ('fonts' in document) {
      document.fonts.ready.then(draw).catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [isOpen, card, loadedImages]);

  // Render exact 1500x1000 back canvas
  useEffect(() => {
    if (!isOpen || !backCanvasRef.current) return;
    let cancelled = false;
    const draw = () => {
      if (cancelled || !backCanvasRef.current) return;
      renderPostcardBack(backCanvasRef.current, card, logoImg);
    };
    draw();
    if ('fonts' in document) {
      document.fonts.ready.then(draw).catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [isOpen, card, logoImg]);

  if (!isOpen) return null;

  function showNote(msg: string) {
    setDownloadNote(msg);
    if (noteTimerRef.current !== null) {
      window.clearTimeout(noteTimerRef.current);
    }
    noteTimerRef.current = window.setTimeout(() => {
      setDownloadNote('');
      noteTimerRef.current = null;
    }, 2600);
  }

  function handleRedraw() {
    setCard((prev) => generateRandomPostcard(prev));
    setSide('front');
    setCardSeq((n) => n + 1);
    setDownloadNote('');
  }

  function handleFlip() {
    setSide((prev) => (prev === 'front' ? 'back' : 'front'));
    setDownloadNote('');
  }

  async function handleDownload() {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const ok = await downloadPostcardPng(side, card, logoSrc);
      showNote(ok ? '已下載 1500 × 1000 PNG。' : '下載失敗，請稍後再試。');
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/62 backdrop-blur-[1px] p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="postcard-generator-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[900px] bg-sheet dark:bg-dark-sheet text-journal-ink dark:text-dark-ink border border-journal-rule dark:border-dark-rule paper-sheet-shadow overflow-x-clip">
        {/* Minimal academic modal header */}
        <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3 border-b border-journal-rule-light dark:border-dark-rule-light">
          <div className="min-w-0">
            <h2
              id="postcard-generator-title"
              className="text-[16px] sm:text-[18px] font-bold text-black dark:text-dark-ink leading-tight truncate"
            >
              DIDI-TREE 情緒支持中心
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="shrink-0 inline-flex items-center justify-center w-8 h-8 border border-journal-rule-light dark:border-dark-rule text-journal-muted dark:text-dark-muted hover:text-black dark:hover:text-dark-ink hover:border-black dark:hover:border-dark-ink transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hero Postcard Preview */}
        <div className="px-4 sm:px-8 pt-5 pb-6 flex flex-col items-center gap-5">
          <div key={cardSeq} className="w-full max-w-[780px] postcard-swap-fade">
            <div className="postcard-flip-scene w-full aspect-[3/2] select-none">
              <div className={`postcard-flip-card ${side === 'back' ? 'is-flipped' : ''}`}>
                <div className="postcard-face border border-journal-rule dark:border-dark-rule bg-[#0d1930] overflow-hidden shadow-md">
                  <canvas
                    ref={frontCanvasRef}
                    className="block w-full h-full"
                    aria-label={`明信片正面：${card.frontQuote.title} ${card.frontQuote.subtitle}`}
                  />
                </div>
                <div className="postcard-face postcard-face-back border border-journal-rule dark:border-dark-rule bg-[#faf7f0] overflow-hidden shadow-md">
                  <canvas
                    ref={backCanvasRef}
                    className="block w-full h-full"
                    aria-label={`明信片背面慰問信：${card.backMessage.text}`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Strictly 3 Action Buttons */}
          <div className="w-full max-w-[780px] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleRedraw}
              className="font-ui inline-flex items-center justify-center gap-2 h-10 px-4 text-[13px] font-medium border border-black dark:border-dark-ink bg-black text-white dark:bg-dark-ink dark:text-black hover:bg-journal-blue hover:border-journal-blue dark:hover:bg-dark-blue dark:hover:border-dark-blue transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>再傷害我一次</span>
            </button>

            <button
              type="button"
              onClick={handleFlip}
              className="font-ui inline-flex items-center justify-center gap-2 h-10 px-4 text-[13px] font-medium border border-journal-rule dark:border-dark-rule bg-transparent text-black dark:text-dark-ink hover:border-black dark:hover:border-dark-ink transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{side === 'front' ? '翻到背面' : '翻回正面'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={isExporting}
              className="font-ui inline-flex items-center justify-center gap-2 h-10 px-4 text-[13px] font-medium bg-journal-blue dark:bg-dark-blue text-white dark:text-black hover:bg-journal-blue-hover dark:hover:bg-dark-blue-hover disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isExporting ? '匯出中…' : '保存傷害證據'}</span>
            </button>
          </div>

          {downloadNote && (
            <p
              role="status"
              aria-live="polite"
              className="font-ui text-[12px] text-journal-blue dark:text-dark-blue -mt-2"
            >
              {downloadNote}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
