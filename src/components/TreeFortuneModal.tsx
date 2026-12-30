import {useEffect} from 'react';
import {ChevronDown, ChevronUp, RotateCw, X} from 'lucide-react';
import {SafeImage} from './SafeImage';
import type {FortuneItem} from '../data/fortunes';

interface TreeFortuneModalProps {
  isOpen: boolean;
  fortune: FortuneItem | null;
  drawCount: number;
  logoSrc: string;
  isDrawing: boolean;
  showDiscussion: boolean;
  onToggleDiscussion: () => void;
  onRedraw: () => void;
  onClose: () => void;
}

export function TreeFortuneModal({
  isOpen,
  fortune,
  drawCount,
  logoSrc,
  isDrawing,
  showDiscussion,
  onToggleDiscussion,
  onRedraw,
  onClose,
}: TreeFortuneModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !fortune) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 dark:bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fortune-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-sheet dark:bg-dark-sheet border border-black dark:border-dark-ink paper-sheet-shadow px-6 py-5 animate-slip-reveal"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-3 border-b-[2px] border-black dark:border-dark-ink">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 overflow-hidden shrink-0 ${
                isDrawing ? 'animate-tree-shake' : ''
              }`}
            >
              <SafeImage
                src={logoSrc}
                alt="DIDI-TREE 徽章"
                fallbackTitle="T"
                className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-screen dark:invert"
              />
            </div>
            <div className="min-w-0">
              <p className="journal-spaced-label text-journal-muted dark:text-dark-muted">
                Random Sampling System
              </p>
              <h2
                id="fortune-modal-title"
                className="text-lg sm:text-[19px] font-bold text-black dark:text-dark-ink mt-1"
              >
                學術運勢隨機抽樣系統
              </h2>
              <p className="text-[11.5px] italic text-journal-muted dark:text-dark-muted mt-0.5">
                這都是Didi平常會對自己說的一些勉勵的話
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="font-ui inline-flex items-center justify-center w-8 h-8 rounded-xs border border-transparent text-journal-muted dark:text-dark-muted hover:border-journal-rule dark:hover:border-dark-rule hover:text-black dark:hover:text-dark-ink transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Sample metadata strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 border-b border-journal-rule-light dark:border-dark-rule-light text-xs text-journal-muted dark:text-dark-muted tabular-nums">
          <span>
            Sample No.{' '}
            <strong className="text-journal-blue dark:text-dark-blue font-semibold">
              {fortune.id}
            </strong>
            <span className="mx-2 text-journal-rule dark:text-dark-rule">|</span>
            {fortune.retracted ? (
              <strong className="text-[#b84a39] dark:text-[#e07b6b]">
                <span className="line-through mr-1 opacity-75">大吉</span>
                （撤稿）
              </strong>
            ) : (
              <strong className="text-[#b84a39] dark:text-[#e07b6b] font-semibold">
                {fortune.level}
              </strong>
            )}
          </span>
          <span>
            Draw <strong className="text-black dark:text-dark-ink">#{drawCount}</strong>
          </span>
        </div>

        {/* Fortune Poem */}
        <div
          key={`${fortune.id}-${drawCount}`}
          className="py-6 text-center animate-slip-reveal"
        >
          <p className="text-[11px] uppercase tracking-[0.2em] text-journal-muted dark:text-dark-muted mb-2.5">
            籤詩
          </p>
          <p
            className={`text-[18px] sm:text-[20px] font-semibold leading-[1.8] text-black dark:text-dark-ink ${
              fortune.retracted ? 'line-through decoration-[#b84a39]/70 decoration-2' : ''
            }`}
          >
            {fortune.poem}
          </p>
        </div>

        {/* Expandable Discussion（結果討論） */}
        <div className="border-t border-journal-rule-light dark:border-dark-rule-light pt-3 pb-1">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onToggleDiscussion}
              aria-expanded={showDiscussion}
              className="font-ui inline-flex items-center justify-center gap-1.5 h-8 px-3 text-xs font-medium rounded-xs border border-journal-rule dark:border-dark-rule bg-transparent text-journal-blue dark:text-dark-blue hover:border-journal-blue dark:hover:border-dark-blue hover:bg-masthead-box/50 dark:hover:bg-dark-masthead-box transition-colors cursor-pointer whitespace-nowrap"
            >
              {showDiscussion ? (
                <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{showDiscussion ? '隱藏分析結果' : '解籤（結果分析）'}</span>
            </button>
          </div>

          {showDiscussion && (
            <div className="mt-4 p-4 bg-masthead-box/70 dark:bg-dark-masthead-box border-t border-b border-journal-rule dark:border-dark-rule animate-slip-reveal">
              <p className="text-[12px] font-bold text-black dark:text-dark-ink mb-1.5">
                Discussion<span className="font-normal text-journal-muted dark:text-dark-muted ml-1">（結果討論）</span>
              </p>
              <p className="text-[14.5px] leading-[1.75] text-black dark:text-dark-ink text-justify">
                {fortune.discussion}
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-5 pt-4 border-t border-journal-rule dark:border-dark-rule flex items-center justify-between gap-3 font-ui">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 text-xs font-medium rounded-xs border border-journal-rule dark:border-dark-rule bg-transparent text-journal-ink dark:text-dark-ink hover:border-black dark:hover:border-dark-ink transition-colors cursor-pointer whitespace-nowrap"
          >
            接受現實
          </button>

          <button
            type="button"
            onClick={onRedraw}
            disabled={isDrawing}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 text-xs font-medium rounded-xs bg-journal-blue dark:bg-dark-blue text-white dark:text-dark-desk hover:bg-journal-blue-hover dark:hover:bg-dark-blue-hover disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCw
              className={`w-3.5 h-3.5 shrink-0 ${isDrawing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>重新抽樣</span>
          </button>
        </div>
      </div>
    </div>
  );
}
