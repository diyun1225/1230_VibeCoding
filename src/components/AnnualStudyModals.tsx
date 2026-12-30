import {useEffect, useState} from 'react';
import {Printer, X} from 'lucide-react';
import {
  ANNUAL_REPORT_ABSTRACT,
  ANNUAL_REPORT_CLOSING_NOTE,
  ANNUAL_REPORT_FOOTER_TAG,
  ANNUAL_STUDY_QUESTIONS,
  countStudyGraphemes,
  displayAuthorName,
  MAX_ANSWER_CHARS,
  REPORT_SECTIONS_META,
  sliceStudyGraphemes,
  STUDY_PERIOD,
  type AnnualStudyQuestion,
  type AnnualStudyRecord,
} from '../data/annualStudy';

/* -------------------------------------------------------------------------- */
/* Daily Question Editor Modal                                                */
/* -------------------------------------------------------------------------- */

interface DailyQuestionModalProps {
  question: AnnualStudyQuestion | null;
  existingText: string;
  isTestMode: boolean;
  onSave: (questionId: string, text: string) => void;
  onClose: () => void;
}

export function DailyQuestionModal({
  question,
  existingText,
  isTestMode,
  onSave,
  onClose,
}: DailyQuestionModalProps) {
  const [draft, setDraft] = useState(existingText);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmUnsaved, setConfirmUnsaved] = useState(false);

  useEffect(() => {
    setDraft(existingText);
    setSavedNotice(false);
    setConfirmUnsaved(false);
  }, [question?.id, existingText]);

  const isDirty = draft !== existingText;

  useEffect(() => {
    if (!question) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmUnsaved) {
          setConfirmUnsaved(false);
        } else if (draft !== existingText) {
          setConfirmUnsaved(true);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [question, draft, existingText, confirmUnsaved, onClose]);

  if (!question) return null;

  const charCount = countStudyGraphemes(draft);

  function handleRequestClose() {
    if (isDirty) {
      setConfirmUnsaved(true);
    } else {
      onClose();
    }
  }

  function handleSaveOnly() {
    if (!question) return;
    onSave(question.id, draft);
    setSavedNotice(true);
    setConfirmUnsaved(false);
  }

  function handleSaveAndClose() {
    if (!question) return;
    onSave(question.id, draft);
    setConfirmUnsaved(false);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[1px] p-3 sm:p-6 overflow-y-auto print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="annual-question-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleRequestClose();
      }}
    >
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto bg-sheet dark:bg-dark-sheet text-journal-ink dark:text-dark-ink border border-black dark:border-dark-ink paper-sheet-shadow px-5 sm:px-7 py-5 animate-slip-reveal">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-3 border-b-[2px] border-black dark:border-dark-ink">
          <div className="min-w-0">
            <p className="font-ui text-[10.5px] uppercase tracking-[0.18em] text-journal-muted dark:text-dark-muted tabular-nums">
              {question.observationId} · {question.dateKey}
              {isTestMode ? ' · 模擬暫存' : ''}
            </p>
            <h3
              id="annual-question-title"
              className="text-[18px] sm:text-[20px] font-bold text-black dark:text-dark-ink mt-1"
            >
              {question.theme}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleRequestClose}
            aria-label="關閉回答視窗"
            className="shrink-0 inline-flex items-center justify-center w-8 h-8 border border-transparent text-journal-muted dark:text-dark-muted hover:border-journal-rule dark:hover:border-dark-rule hover:text-black dark:hover:text-dark-ink transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Question prompt */}
        <p className="mt-4 text-[15.5px] sm:text-[16.5px] leading-[1.75] text-black dark:text-dark-ink font-medium">
          「{question.question}」
        </p>

        {/* Multiline input */}
        <div className="mt-4">
          <label htmlFor="annual-answer-textarea" className="sr-only">
            當日觀測紀錄
          </label>
          <textarea
            id="annual-answer-textarea"
            rows={7}
            value={draft}
            onChange={(e) => {
              setDraft(sliceStudyGraphemes(e.target.value, MAX_ANSWER_CHARS));
              if (savedNotice) setSavedNotice(false);
            }}
            placeholder="寫下你此刻想記住的片段…（留白亦可略過此題）"
            className="w-full px-3.5 py-3 text-[14.5px] leading-[1.8] border border-journal-rule dark:border-dark-rule bg-[#fafafa] dark:bg-dark-toolbar text-black dark:text-dark-ink placeholder:text-journal-muted/70 dark:placeholder:text-dark-muted/70 focus:outline-none focus:border-journal-blue dark:focus:border-dark-blue resize-y min-h-[160px]"
          />
          <div className="mt-1.5 flex items-center justify-between gap-2 font-ui text-[11.5px] text-journal-muted dark:text-dark-muted">
            <span>{savedNotice ? '本次觀測紀錄已保存。' : isDirty ? '尚未儲存修改' : ''}</span>
            <span className="tabular-nums">
              {charCount} / {MAX_ANSWER_CHARS} 字
            </span>
          </div>
        </div>

        {/* Unsaved changes confirmation bar */}
        {confirmUnsaved && (
          <div
            role="alert"
            className="mt-4 p-3.5 border border-[#b5944c] bg-[#faf7f0] dark:bg-[#232018] text-[13px] space-y-2.5"
          >
            <p className="text-black dark:text-dark-ink font-medium">
              尚有未儲存的修改，是否先儲存紀錄再關閉？
            </p>
            <div className="flex flex-wrap gap-2 font-ui text-[12px]">
              <button
                type="button"
                onClick={handleSaveAndClose}
                className="px-3 py-1.5 bg-black text-white dark:bg-dark-ink dark:text-black cursor-pointer"
              >
                儲存並關閉
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 border border-journal-rule dark:border-dark-rule text-journal-ink dark:text-dark-ink hover:border-black cursor-pointer"
              >
                捨棄修改
              </button>
              <button
                type="button"
                onClick={() => setConfirmUnsaved(false)}
                className="px-3 py-1.5 text-journal-muted dark:text-dark-muted hover:text-black dark:hover:text-dark-ink cursor-pointer"
              >
                繼續編輯
              </button>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-5 pt-4 border-t border-journal-rule-light dark:border-dark-rule-light flex items-center justify-between gap-3 font-ui">
          <button
            type="button"
            onClick={handleRequestClose}
            className="h-9 px-4 text-[12.5px] font-medium border border-journal-rule dark:border-dark-rule text-journal-ink dark:text-dark-ink hover:border-black dark:hover:border-dark-ink transition-colors cursor-pointer"
          >
            關閉
          </button>
          <button
            type="button"
            onClick={handleSaveOnly}
            className="h-9 px-5 text-[12.5px] font-medium bg-black text-white dark:bg-dark-ink dark:text-black hover:bg-journal-blue dark:hover:bg-dark-blue transition-colors cursor-pointer"
          >
            儲存紀錄
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Printable / Preview A4 Journal Report Document (ALWAYS crisp white paper)  */
/* -------------------------------------------------------------------------- */

export function AnnualReportDocument({record}: {record: AnnualStudyRecord}) {
  const authorDisplay = displayAuthorName(record.author);
  const sectionGroups = REPORT_SECTIONS_META.map((sec) => {
    const items = ANNUAL_STUDY_QUESTIONS.filter((q) => q.reportSection === sec.key)
      .map((q) => ({question: q, answer: record.answers[q.id]}))
      .filter((entry) => entry.answer && entry.answer.text.trim().length > 0);
    return {...sec, items};
  }).filter((sec) => sec.items.length > 0);

  return (
    <div className="bg-white text-[#111111] font-journal leading-[1.82] px-7 sm:px-12 py-10">
      {/* Archival Journal Header */}
      <div className="flex items-center justify-between gap-4 pb-2.5 border-b border-[#9ca3af] text-[11px] tracking-wide text-[#4b5563]">
        <span>Journal of Graduate Student Survival · Annual Archive</span>
        <span className="tabular-nums">{record.reportId}</span>
      </div>

      <header className="pt-6 pb-5 border-b-[2px] border-[#111111]">
        <h1 className="text-[26px] sm:text-[30px] font-bold leading-[1.28] text-[#000000]">
          2026 年度生存研究報告
        </h1>
        <p className="mt-1.5 text-[16px] italic text-[#374151]">
          A Longitudinal Study of Myself
        </p>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[12.5px] text-[#374151]">
          <span>
            <strong className="text-[#111111]">Author:</strong> {authorDisplay}
          </span>
          <span className="tabular-nums">
            <strong className="text-[#111111]">Study Period:</strong> {STUDY_PERIOD}
          </span>
          <span>
            <strong className="text-[#111111]">Access:</strong> Private Record
          </span>
        </div>
      </header>

      {/* Fixed Abstract */}
      <section className="mt-6 pb-5 border-b border-[#d1d5db] break-inside-avoid">
        <p className="journal-spaced-label text-[#111111] font-bold mb-2">
          Abstract <span className="tracking-normal font-normal ml-1">摘要</span>
        </p>
        <p className="text-[14.5px] text-[#111111] text-justify">{ANNUAL_REPORT_ABSTRACT}</p>
      </section>

      {/* Dynamic Sections — only renders answered items verbatim */}
      {sectionGroups.length === 0 ? (
        <section className="py-10 text-center text-[14px] text-[#6b7280] italic">
          尚未有已填寫的觀測紀錄。寫下任何一題後，內容將自動編排至此報告。
        </section>
      ) : (
        <div className="mt-6 space-y-7">
          {sectionGroups.map((sec, idx) => (
            <section key={sec.key} className="space-y-3.5">
              <h2 className="text-[17px] font-bold text-[#000000] pb-1 border-b border-[#d1d5db] break-after-avoid">
                {idx + 1}. {sec.heading}{' '}
                <span className="font-normal italic text-[#4b5563] ml-1">{sec.label}</span>
              </h2>
              <div className="space-y-4">
                {sec.items.map(({question, answer}) => (
                  <article key={question.id} className="break-inside-avoid">
                    <p className="text-[12.5px] text-[#4b5563] mb-1">
                      <span className="font-semibold text-[#111111] mr-1.5">
                        {question.theme}
                      </span>
                      <span className="tabular-nums mr-1.5">({question.dateKey})</span>
                      <span>— {question.question}</span>
                    </p>
                    <p className="text-[14.5px] text-[#111111] leading-[1.85] whitespace-pre-wrap break-words text-justify pl-3 border-l-[2px] border-[#d1d5db]">
                      {answer!.text}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Closing Reflection & Required Footer */}
      <footer className="mt-10 pt-5 border-t border-[#111111] break-inside-avoid space-y-3">
        <p className="text-[13.5px] leading-[1.8] text-[#1f2937] italic text-justify">
          「{ANNUAL_REPORT_CLOSING_NOTE}」
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[10.5px] tracking-wider uppercase text-[#6b7280] font-ui">
          <span>{ANNUAL_REPORT_FOOTER_TAG}</span>
          <span className="tabular-nums">{STUDY_PERIOD}</span>
        </div>
      </footer>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Full Report Preview Modal                                                  */
/* -------------------------------------------------------------------------- */

interface ReportPreviewModalProps {
  isOpen: boolean;
  record: AnnualStudyRecord | null;
  onPrintPdf: () => void;
  onClose: () => void;
}

export function ReportPreviewModal({
  isOpen,
  record,
  onPrintPdf,
  onClose,
}: ReportPreviewModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !record) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/62 backdrop-blur-[1px] p-2 sm:p-6 overflow-y-auto print:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="2026 年度生存研究報告預覽"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[820px] my-auto bg-white border border-journal-rule paper-sheet-shadow overflow-hidden">
        {/* Modal controls bar (not printed) */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-[#f5f5f5] border-b border-journal-rule-light font-ui">
          <span className="text-[12px] text-[#374151] font-medium">
            A4 報告預覽（輸出固定為白底深色文字）
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrintPdf}
              className="inline-flex items-center gap-1.5 h-8 px-3.5 text-[12px] font-medium bg-[#111111] text-white hover:bg-[#0073a8] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>下載年度研究報告 PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉報告預覽"
              className="inline-flex items-center justify-center w-8 h-8 border border-[#d1d5db] bg-white text-[#374151] hover:border-[#111111] hover:text-[#111111] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* White paper preview */}
        <AnnualReportDocument record={record} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Confirmation Modal (JSON Overwrite / Clear Local Record)                   */
/* -------------------------------------------------------------------------- */

interface StudyConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function StudyConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: StudyConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="study-confirm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md bg-sheet dark:bg-dark-sheet text-journal-ink dark:text-dark-ink border border-black dark:border-dark-ink paper-sheet-shadow px-6 py-5 animate-slip-reveal">
        <h3
          id="study-confirm-title"
          className="text-[17px] font-bold text-black dark:text-dark-ink"
        >
          {title}
        </h3>
        <p className="mt-2.5 text-[14px] leading-[1.75] text-journal-ink dark:text-dark-muted">
          {message}
        </p>
        <div className="mt-5 pt-4 border-t border-journal-rule-light dark:border-dark-rule-light flex items-center justify-end gap-2.5 font-ui">
          <button
            type="button"
            onClick={onCancel}
            className="h-9 px-4 text-[12.5px] border border-journal-rule dark:border-dark-rule text-journal-ink dark:text-dark-ink hover:border-black dark:hover:border-dark-ink cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`h-9 px-4 text-[12.5px] font-medium cursor-pointer ${
              destructive
                ? 'bg-[#a8342e] text-white hover:bg-[#8c2a24]'
                : 'bg-black text-white dark:bg-dark-ink dark:text-black hover:bg-journal-blue dark:hover:bg-dark-blue'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
