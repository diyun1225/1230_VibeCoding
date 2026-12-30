export type PostcardBackgroundId =
  | 'fireworks'
  | 'city'
  | 'fuji'
  | 'aurora'
  | 'vintage-study'
  | 'midnight-lab'
  | 'lonely-boat'
  | 'sisyphus';

export type PostcardSide = 'front' | 'back';

export interface PostcardBackgroundOption {
  id: PostcardBackgroundId;
  label: string;
  /** Local same-origin image path for graduate-themed plates; undefined for vector Canvas scenes */
  imageSrc?: string;
  /** Luminance tone used to pick high-contrast typography and scrim automatically */
  tone: 'dark' | 'light' | 'muted';
}

export const POSTCARD_WIDTH = 1500;
export const POSTCARD_HEIGHT = 1000;
export const POSTCARD_SERIES_LABEL = 'DIDI-TREE EMOTIONAL SUPPORT SERIES';
export const POSTCARD_POSTMARK_DATE = '2027.01.01';
export const POSTCARD_SALUTATION = '親愛的研究生：';
export const POSTCARD_SIGNOFF = 'DIDI-TREE 情緒支持中心 敬上';
export const POSTCARD_RECIPIENT = '致仍在研究路上的你';

export const POSTCARD_INTRO_COPY =
  'Didi 將平日對自己的祝福與期許分享給各位，若不慎感到破防，還請見諒。以上皆為作者日常使用的自我勉勵語錄，並無針對任何人的意思。❤️';

export const POSTCARD_BACKGROUNDS: PostcardBackgroundOption[] = [
  {id: 'fireworks', label: '煙火夜空', tone: 'dark'},
  {id: 'city', label: '城市夜景', tone: 'dark'},
  {id: 'fuji', label: '富士山日出', tone: 'muted'},
  {id: 'aurora', label: '極光雪夜', tone: 'dark'},
  {
    id: 'vintage-study',
    label: '古典黑白研究室',
    imageSrc: './assets/aistudio/___2026-12-30_18.55.51_74a21b71.png',
    tone: 'light',
  },
  {
    id: 'midnight-lab',
    label: '凌晨實驗室',
    imageSrc: './assets/aistudio/___2026-12-30_18.56.07_ff8ef92c.png',
    tone: 'dark',
  },
  {
    id: 'lonely-boat',
    label: '孤獨的海上小船',
    imageSrc: './assets/aistudio/___2026-12-30_18.56.13_f5bc8d55.png',
    tone: 'muted',
  },
  {
    id: 'sisyphus',
    label: '不斷推動巨石的研究者',
    imageSrc: './assets/aistudio/___2026-12-30_18.56.10_a35eff20.png',
    tone: 'dark',
  },
];

/** Segment text into user-perceived graphemes so CJK & emoji never split during line wrapping */
export function splitGraphemes(text: string): string[] {
  if (!text) return [];
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('zh-Hant', {granularity: 'grapheme'});
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

export function getBackgroundById(id: PostcardBackgroundId): PostcardBackgroundOption {
  return POSTCARD_BACKGROUNDS.find((bg) => bg.id === id) ?? POSTCARD_BACKGROUNDS[0];
}
