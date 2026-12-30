import {useRef, useState, type FormEvent} from 'react';
import {ChevronDown, ChevronUp, Trash2} from 'lucide-react';
import {
  countWishGraphemes,
  MAX_USER_WISHES,
  MAX_WISH_CHARS,
  sliceWishGraphemes,
  type WishItem,
} from '../data/wishes';

interface UnfulfilledWishesSectionProps {
  userWishes: readonly WishItem[];
  onSubmitWish: (text: string, originRect: {x: number; y: number}) => WishItem | null;
  onDeleteWish: (wishId: string) => void;
  onViewMyStar: (wishId: string) => void;
}

export function UnfulfilledWishesSection({
  userWishes,
  onSubmitWish,
  onDeleteWish,
  onViewMyStar,
}: UnfulfilledWishesSectionProps) {
  const [input, setInput] = useState('');
  const [isManageOpen, setIsManageOpen] = useState(false);
  const [lastAddedWishId, setLastAddedWishId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const submitBtnRef = useRef<HTMLButtonElement | null>(null);

  const charCount = countWishGraphemes(input);
  const trimmed = input.trim();
  const isAtLimit = userWishes.length >= MAX_USER_WISHES;

  function handleChange(raw: string) {
    setInput(sliceWishGraphemes(raw, MAX_WISH_CHARS));
    if (errorMsg) setErrorMsg('');
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!trimmed) {
      setErrorMsg('請先輸入願望文字。');
      return;
    }
    if (isAtLimit) {
      setErrorMsg(`自行提交的願望已達上限（${MAX_USER_WISHES} 則），請先刪除部分紀錄。`);
      return;
    }

    const rect = submitBtnRef.current?.getBoundingClientRect();
    const origin = rect
      ? {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2}
      : {x: window.innerWidth / 2, y: window.innerHeight / 2};

    const created = onSubmitWish(trimmed, origin);
    if (created) {
      setInput('');
      setErrorMsg('');
      setLastAddedWishId(created.id);
    }
  }

  const lastAddedStillExists =
    lastAddedWishId !== null && userWishes.some((w) => w.id === lastAddedWishId);

  return (
    <section
      id="wishes"
      className="scroll-mt-6 mt-12 pt-8 border-t border-journal-rule-light dark:border-dark-rule-light"
    >
      <div className="max-w-3xl">
        <h2 className="text-[17px] font-bold text-black dark:text-dark-ink mb-2">
          1.1 未竟願望觀測計畫{' '}
          <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">
            Unfulfilled Wishes Observation Project
          </span>
        </h2>
        <p className="text-[14.5px] leading-[1.8] text-black dark:text-dark-ink text-justify">
          「並非所有願望都需要具有可行性、研究貢獻或統計顯著性。在這裡，你可以留下一個真正希望實現的願望。」
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-start">
            <div className="flex-1 min-w-0">
              <label htmlFor="wish-input" className="sr-only">
                寫下一個新年願望
              </label>
              <input
                id="wish-input"
                type="text"
                value={input}
                onChange={(e) => handleChange(e.target.value)}
                disabled={isAtLimit}
                placeholder={
                  isAtLimit
                    ? `已達 ${MAX_USER_WISHES} 則上限，可展開「我的願望」刪除舊紀錄`
                    : '寫下一個不需要統計顯著性的願望…'
                }
                className="w-full h-10 px-3 text-[14px] border border-journal-rule dark:border-dark-rule bg-sheet dark:bg-dark-toolbar text-black dark:text-dark-ink placeholder:text-journal-muted/75 dark:placeholder:text-dark-muted/70 focus:outline-none focus:border-[#9b8048] dark:focus:border-[#d4bd83] disabled:opacity-60"
              />
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] font-ui text-journal-muted dark:text-dark-muted">
                <span>
                  目前自行提交的願望僅存在此瀏覽器中，其他訪客無法查看。請勿輸入電話、地址及其他個人資料。
                </span>
                <span className="tabular-nums shrink-0 ml-auto">
                  {charCount} / {MAX_WISH_CHARS} 字
                </span>
              </div>
            </div>

            <button
              ref={submitBtnRef}
              type="submit"
              disabled={!trimmed || isAtLimit}
              className="font-ui h-10 px-5 text-[12.5px] font-medium border border-[#8c7036] dark:border-[#c9b27c] bg-[#faf7f0] dark:bg-[#1f1c16] text-[#5e4a20] dark:text-[#e6d5a9] hover:bg-[#8c7036] hover:text-white dark:hover:bg-[#c9b27c] dark:hover:text-[#161513] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              送上夜空
            </button>
          </div>

          {errorMsg && (
            <p role="alert" className="text-[12px] font-ui text-[#a8342e] dark:text-[#e58982]">
              {errorMsg}
            </p>
          )}

          {lastAddedStillExists && lastAddedWishId && (
            <div
              role="status"
              aria-live="polite"
              className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-black dark:text-dark-ink animate-ny-fade-in"
            >
              <span>你的願望已成為這份期刊的一部分。</span>
              <button
                type="button"
                onClick={() => onViewMyStar(lastAddedWishId)}
                className="font-ui text-[12px] text-[#8c7036] dark:text-[#d8c28b] underline underline-offset-4 hover:opacity-80 cursor-pointer whitespace-nowrap"
              >
                看看我的星星
              </button>
            </div>
          )}
        </form>

        {/* Collapsible "我的願望" management panel */}
        <div className="mt-4 pt-3 border-t border-journal-rule-light/70 dark:border-dark-rule-light/70">
          <button
            type="button"
            onClick={() => setIsManageOpen((prev) => !prev)}
            aria-expanded={isManageOpen}
            className="font-ui inline-flex items-center gap-1.5 text-[12px] text-journal-blue dark:text-dark-blue hover:underline cursor-pointer"
          >
            {isManageOpen ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              我的願望（{userWishes.length} / {MAX_USER_WISHES}）
            </span>
          </button>

          {isManageOpen && (
            <div className="mt-3 border border-journal-rule-light dark:border-dark-rule bg-[#fafafa] dark:bg-dark-toolbar px-4 py-3 animate-slip-reveal">
              {userWishes.length === 0 ? (
                <p className="text-[12.5px] text-journal-muted dark:text-dark-muted">
                  尚未自行提交願望。目前夜空中顯示的是預設示範願望，不占用儲存額度。
                </p>
              ) : (
                <ul className="divide-y divide-journal-rule-light dark:divide-dark-rule-light">
                  {userWishes.map((wish) => (
                    <li
                      key={wish.id}
                      className="py-2.5 flex items-start justify-between gap-3 text-[13.5px]"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-ui text-journal-muted dark:text-dark-muted tabular-nums">
                          Wish No. {wish.number} · {wish.createdAt}
                        </p>
                        <p className="text-black dark:text-dark-ink leading-relaxed break-words mt-0.5">
                          {wish.text}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 pt-1">
                        <button
                          type="button"
                          onClick={() => onViewMyStar(wish.id)}
                          className="font-ui text-[11px] text-[#8c7036] dark:text-[#d8c28b] hover:underline cursor-pointer whitespace-nowrap"
                        >
                          查看
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (lastAddedWishId === wish.id) setLastAddedWishId(null);
                            onDeleteWish(wish.id);
                          }}
                          aria-label={`刪除願望 Wish No. ${wish.number}`}
                          className="inline-flex items-center gap-1 font-ui text-[11px] text-[#a8342e] dark:text-[#e58982] hover:underline cursor-pointer whitespace-nowrap"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                          <span>刪除</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-2.5 pt-2 border-t border-journal-rule-light/70 dark:border-dark-rule-light/70 text-[11px] font-ui text-journal-muted dark:text-dark-muted">
                註：預設示範願望不計入 {MAX_USER_WISHES} 則上限。
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
