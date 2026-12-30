export interface WishItem {
  id: string;
  number: string;
  text: string;
  createdAt: string;
  status: string;
  isDefault: boolean;
}

export const WISHES_STORAGE_KEY = 'didi-unfulfilled-wishes-v1';
export const MAX_USER_WISHES = 20;
export const MAX_WISH_CHARS = 40;
export const WISH_STATUS_TEXT = 'Pending Fulfillment（尚待實現）';

export const DEFAULT_WISH_TEXTS: readonly string[] = [
  '希望今年能順利畢業。',
  '希望找到自己真正喜歡的研究方向。',
  '希望家人與朋友都平安健康。',
  '希望自己的努力能得到好的結果。',
  '希望有一天能做出真正有意義的研究。',
  '希望不再因為別人的進度而焦慮。',
  '希望我的貓可以一直健健康康。',
  '希望未來的自己可以活得自由一點。',
  '希望有勇氣做出自己真正想要的選擇。',
  '希望即使沒有成為很厲害的人，也能過得很快樂。',
];

export const DEFAULT_WISHES: readonly WishItem[] = DEFAULT_WISH_TEXTS.map((text, idx) => ({
  id: `default-${String(idx + 1).padStart(3, '0')}`,
  number: String(idx + 1).padStart(3, '0'),
  text,
  createdAt: '2026-12-30',
  status: WISH_STATUS_TEXT,
  isDefault: true,
}));

/** Grapheme-safe segmentation so Traditional Chinese and emoji count accurately */
export function splitWishGraphemes(text: string): string[] {
  if (!text) return [];
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('zh-Hant', {granularity: 'grapheme'});
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

export function countWishGraphemes(text: string): number {
  return splitWishGraphemes(text).length;
}

export function sliceWishGraphemes(text: string, maxLen: number): string {
  if (maxLen <= 0) return '';
  return splitWishGraphemes(text).slice(0, maxLen).join('');
}

export function formatTodayDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadUserWishes(): WishItem[] {
  try {
    const raw = window.localStorage.getItem(WISHES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => {
        if (!item || typeof item !== 'object') return false;
        const r = item as Record<string, unknown>;
        return (
          typeof r.id === 'string' &&
          typeof r.text === 'string' &&
          r.text.trim().length > 0 &&
          typeof r.createdAt === 'string'
        );
      })
      .slice(0, MAX_USER_WISHES)
      .map((item, idx) => ({
        id: item.id as string,
        number:
          typeof item.number === 'string' && item.number.trim()
            ? item.number
            : String(DEFAULT_WISHES.length + idx + 1).padStart(3, '0'),
        text: sliceWishGraphemes(item.text as string, MAX_WISH_CHARS),
        createdAt: item.createdAt as string,
        status: WISH_STATUS_TEXT,
        isDefault: false,
      }));
  } catch {
    return [];
  }
}

export function saveUserWishes(wishes: readonly WishItem[]): void {
  try {
    const userOnly = wishes.filter((w) => !w.isDefault).slice(0, MAX_USER_WISHES);
    window.localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(userOnly));
  } catch {
    // Ignore storage write errors (e.g., restricted browsing mode)
  }
}

export function createUserWish(text: string, existingUserWishes: readonly WishItem[]): WishItem {
  const cleanText = sliceWishGraphemes(text.trim(), MAX_WISH_CHARS);
  const existingMaxNum = existingUserWishes.reduce((max, w) => {
    const n = Number.parseInt(w.number, 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, DEFAULT_WISHES.length);
  const nextNumber = String(existingMaxNum + 1).padStart(3, '0');

  return {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    number: nextNumber,
    text: cleanText,
    createdAt: formatTodayDate(),
    status: WISH_STATUS_TEXT,
    isDefault: false,
  };
}
