export interface AnnualStudyQuestion {
  id: string;
  observationId: string;
  /** YYYY-MM-DD */
  dateKey: string;
  /** MMDD parameter used by ?day=1221..1231 */
  dayParam: string;
  dayNumber: number;
  theme: string;
  question: string;
  reportSection:
    | 'results'
    | 'discussion'
    | 'limitations'
    | 'acknowledgements'
    | 'future'
    | 'conclusion';
}

export interface AnnualStudyAnswer {
  questionId: string;
  text: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnnualStudyRecord {
  version: 1;
  reportId: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  answers: Record<string, AnnualStudyAnswer>;
}

export interface AnnualStudyDateContext {
  /** YYYY-MM-DD string used to evaluate unlocks */
  effectiveDateKey: string;
  isTestMode: boolean;
  dayParam: string | null;
  /** True when >= 2027-01-01 */
  allUnlockedPermanently: boolean;
}

export const ANNUAL_STUDY_STORAGE_KEY = 'didi-annual-study-2026-v1';
export const ANNUAL_STUDY_VERSION = 1 as const;
export const MAX_AUTHOR_CHARS = 20;
export const MAX_ANSWER_CHARS = 500;
export const STUDY_PERIOD = '2026.01.01 – 2026.12.31';

export const ANNUAL_STUDY_INTRO =
  '本研究以自己為觀察對象，回顧過去一年所經歷的成長、困難、選擇與未竟之事。研究結果不具普遍性，亦無須通過同儕審查。這是一份只屬於自己的年度紀錄。';

export const ANNUAL_STUDY_PRIVACY_NOTE =
  '本研究紀錄僅儲存在目前的瀏覽器，不會公開或傳送給其他訪客。';

export const ANNUAL_REPORT_ABSTRACT =
  '本報告記錄研究對象於 2026 年所經歷的事件、成長、限制與未來期許。';

export const ANNUAL_REPORT_CLOSING_NOTE =
  '這一年無須符合任何成功定義，也不必證明自己的經歷具有統計顯著性。能夠走到這裡，本身就值得記下來。';

export const ANNUAL_REPORT_FOOTER_TAG = 'Private Edition — Not Subject to Peer Review';

export const ANNUAL_STUDY_QUESTIONS: readonly AnnualStudyQuestion[] = [
  {
    id: 'q-1221',
    observationId: 'OBS-2026-1221',
    dateKey: '2026-12-21',
    dayParam: '1221',
    dayNumber: 21,
    theme: '年度成就觀測',
    question: '今年有哪一件事，無論大小，都讓你覺得自己值得被肯定？',
    reportSection: 'results',
  },
  {
    id: 'q-1222',
    observationId: 'OBS-2026-1222',
    dateKey: '2026-12-22',
    dayParam: '1222',
    dayNumber: 22,
    theme: '困難事件分析',
    question: '今年有什麼事情比你想像中更困難？你又是如何走過來的？',
    reportSection: 'discussion',
  },
  {
    id: 'q-1223',
    observationId: 'OBS-2026-1223',
    dateKey: '2026-12-23',
    dayParam: '1223',
    dayNumber: 23,
    theme: '重大決策紀錄',
    question: '今年做過最勇敢的一個決定是什麼？',
    reportSection: 'results',
  },
  {
    id: 'q-1224',
    observationId: 'OBS-2026-1224',
    dateKey: '2026-12-24',
    dayParam: '1224',
    dayNumber: 24,
    theme: '自我致謝',
    question: '如果可以對今年的自己說一句謝謝，你想感謝自己什麼？',
    reportSection: 'acknowledgements',
  },
  {
    id: 'q-1225',
    observationId: 'OBS-2026-1225',
    dateKey: '2026-12-25',
    dayParam: '1225',
    dayNumber: 25,
    theme: '無效負擔識別',
    question: '有哪些期待、責任或事情，其實不需要再勉強自己承擔？',
    reportSection: 'limitations',
  },
  {
    id: 'q-1226',
    observationId: 'OBS-2026-1226',
    dateKey: '2026-12-26',
    dayParam: '1226',
    dayNumber: 26,
    theme: '重要人物觀測',
    question: '今年最想感謝誰？這個人為你的生活帶來了什麼？',
    reportSection: 'acknowledgements',
  },
  {
    id: 'q-1227',
    observationId: 'OBS-2026-1227',
    dateKey: '2026-12-27',
    dayParam: '1227',
    dayNumber: 27,
    theme: '失敗與成長分析',
    question: '今年有哪些沒有如願的事情？它們是否讓你更了解自己？',
    reportSection: 'discussion',
  },
  {
    id: 'q-1228',
    observationId: 'OBS-2026-1228',
    dateKey: '2026-12-28',
    dayParam: '1228',
    dayNumber: 28,
    theme: '未竟事項整理',
    question: '有沒有什麼遺憾、牽掛或執著，你希望能留在今年？',
    reportSection: 'limitations',
  },
  {
    id: 'q-1229',
    observationId: 'OBS-2026-1229',
    dateKey: '2026-12-29',
    dayParam: '1229',
    dayNumber: 29,
    theme: '自我需求評估',
    question: '如果暫時不考慮別人的期待，你現在真正想要的是什麼？',
    reportSection: 'discussion',
  },
  {
    id: 'q-1230',
    observationId: 'OBS-2026-1230',
    dateKey: '2026-12-30',
    dayParam: '1230',
    dayNumber: 30,
    theme: '未來研究方向',
    question: '明年，你想為自己做一件什麼事情？',
    reportSection: 'future',
  },
  {
    id: 'q-1231',
    observationId: 'OBS-2026-1231',
    dateKey: '2026-12-31',
    dayParam: '1231',
    dayNumber: 31,
    theme: '跨年度觀測結語',
    question: '如果明年此刻的自己會讀到這段文字，你想對未來的自己說什麼？',
    reportSection: 'conclusion',
  },
];

export const REPORT_SECTIONS_META = [
  {key: 'results', heading: 'Results', label: '研究結果'},
  {key: 'discussion', heading: 'Discussion', label: '結果討論'},
  {key: 'limitations', heading: 'Limitations', label: '研究限制'},
  {key: 'acknowledgements', heading: 'Acknowledgements', label: '致謝'},
  {key: 'future', heading: 'Future Work', label: '未來研究方向'},
  {key: 'conclusion', heading: 'Conclusion', label: '結論'},
] as const;

const VALID_QUESTION_IDS = new Set(ANNUAL_STUDY_QUESTIONS.map((q) => q.id));

/** Grapheme-safe segmentation so Traditional Chinese and emoji count accurately */
export function splitStudyGraphemes(text: string): string[] {
  if (!text) return [];
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('zh-Hant', {granularity: 'grapheme'});
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

export function countStudyGraphemes(text: string): number {
  return splitStudyGraphemes(text).length;
}

export function sliceStudyGraphemes(text: string, maxLen: number): string {
  if (maxLen <= 0) return '';
  return splitStudyGraphemes(text).slice(0, maxLen).join('');
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function resolveAnnualStudyDateContext(search = ''): AnnualStudyDateContext {
  const params = new URLSearchParams(search);
  const rawDay = params.get('day');
  if (rawDay && /^12(2[1-9]|3[01])$/.test(rawDay)) {
    const dd = rawDay.slice(2);
    return {
      effectiveDateKey: `2026-12-${dd}`,
      isTestMode: true,
      dayParam: rawDay,
      allUnlockedPermanently: false,
    };
  }

  const localKey = getLocalDateKey();
  return {
    effectiveDateKey: localKey,
    isTestMode: false,
    dayParam: null,
    allUnlockedPermanently: localKey >= '2027-01-01',
  };
}

export function getQuestionUnlockState(
  question: AnnualStudyQuestion,
  ctx: AnnualStudyDateContext,
): {isUnlocked: boolean; isToday: boolean} {
  if (ctx.allUnlockedPermanently) {
    return {isUnlocked: true, isToday: false};
  }
  const isToday = ctx.effectiveDateKey === question.dateKey;
  const isUnlocked = ctx.effectiveDateKey >= question.dateKey;
  return {isUnlocked, isToday};
}

export function generateReportId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ASR-2026-${suffix}`;
}

export function createAnnualStudyRecord(authorInput: string): AnnualStudyRecord {
  const nowIso = new Date().toISOString();
  return {
    version: ANNUAL_STUDY_VERSION,
    reportId: generateReportId(),
    author: sliceStudyGraphemes(authorInput.trim(), MAX_AUTHOR_CHARS),
    createdAt: getLocalDateKey(),
    updatedAt: nowIso,
    answers: {},
  };
}

export function displayAuthorName(author: string): string {
  const trimmed = author.trim();
  return trimmed.length > 0 ? trimmed : 'Anonymous';
}

export function validateAnnualStudyRecord(raw: unknown): AnnualStudyRecord | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  if (obj.version !== ANNUAL_STUDY_VERSION) return null;
  if (typeof obj.reportId !== 'string' || obj.reportId.trim().length === 0) return null;
  if (typeof obj.author !== 'string') return null;
  if (typeof obj.createdAt !== 'string' || obj.createdAt.trim().length === 0) return null;
  if (typeof obj.updatedAt !== 'string' || obj.updatedAt.trim().length === 0) return null;
  if (!obj.answers || typeof obj.answers !== 'object' || Array.isArray(obj.answers)) return null;

  const validatedAnswers: Record<string, AnnualStudyAnswer> = {};
  for (const [key, val] of Object.entries(obj.answers as Record<string, unknown>)) {
    if (!VALID_QUESTION_IDS.has(key)) return null;
    if (!val || typeof val !== 'object' || Array.isArray(val)) return null;
    const ans = val as Record<string, unknown>;
    if (ans.questionId !== key) return null;
    if (typeof ans.text !== 'string') return null;
    if (countStudyGraphemes(ans.text) > MAX_ANSWER_CHARS) return null;
    if (typeof ans.createdAt !== 'string' || typeof ans.updatedAt !== 'string') return null;

    const clean = ans.text.trim();
    if (clean.length > 0) {
      validatedAnswers[key] = {
        questionId: key,
        text: ans.text,
        createdAt: ans.createdAt,
        updatedAt: ans.updatedAt,
      };
    }
  }

  return {
    version: ANNUAL_STUDY_VERSION,
    reportId: obj.reportId.trim().slice(0, 48),
    author: sliceStudyGraphemes(obj.author.trim(), MAX_AUTHOR_CHARS),
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
    answers: validatedAnswers,
  };
}

export function loadAnnualStudyRecord(): AnnualStudyRecord | null {
  try {
    const raw = window.localStorage.getItem(ANNUAL_STUDY_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return validateAnnualStudyRecord(parsed);
  } catch {
    return null;
  }
}

export function saveAnnualStudyRecord(record: AnnualStudyRecord): void {
  try {
    window.localStorage.setItem(ANNUAL_STUDY_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage write errors
  }
}

export function clearAnnualStudyRecord(): void {
  try {
    window.localStorage.removeItem(ANNUAL_STUDY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function countCompletedAnswers(record: AnnualStudyRecord | null): number {
  if (!record) return 0;
  return ANNUAL_STUDY_QUESTIONS.reduce((count, q) => {
    const text = record.answers[q.id]?.text ?? '';
    return text.trim().length > 0 ? count + 1 : count;
  }, 0);
}
