import {useEffect, useRef, useState, type ChangeEvent, type FormEvent} from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Lock,
  Printer,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ANNUAL_STUDY_INTRO,
  ANNUAL_STUDY_PRIVACY_NOTE,
  ANNUAL_STUDY_QUESTIONS,
  clearAnnualStudyRecord,
  countCompletedAnswers,
  createAnnualStudyRecord,
  displayAuthorName,
  getQuestionUnlockState,
  loadAnnualStudyRecord,
  MAX_AUTHOR_CHARS,
  resolveAnnualStudyDateContext,
  saveAnnualStudyRecord,
  sliceStudyGraphemes,
  STUDY_PERIOD,
  validateAnnualStudyRecord,
  type AnnualStudyQuestion,
  type AnnualStudyRecord,
} from '../data/annualStudy';
import {
  DailyQuestionModal,
  ReportPreviewModal,
  StudyConfirmModal,
} from './AnnualStudyModals';

interface AnnualStudySectionProps {
  onReportRecordChange: (record: AnnualStudyRecord | null) => void;
  onRequestPrintPdf: (record: AnnualStudyRecord) => void;
}

export function AnnualStudySection({
  onReportRecordChange,
  onRequestPrintPdf,
}: AnnualStudySectionProps) {
  const [dateCtx] = useState(() =>
    resolveAnnualStudyDateContext(typeof window !== 'undefined' ? window.location.search : ''),
  );

  // Test mode NEVER loads from or writes to formal localStorage
  const [record, setRecord] = useState<AnnualStudyRecord | null>(() =>
    dateCtx.isTestMode ? createAnnualStudyRecord('Test Observer') : loadAnnualStudyRecord(),
  );

  const [authorDraft, setAuthorDraft] = useState('');
  const [activeQuestion, setActiveQuestion] = useState<AnnualStudyQuestion | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [lockedNotice, setLockedNotice] = useState('');
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState('');
  const [pendingImportRecord, setPendingImportRecord] = useState<AnnualStudyRecord | null>(null);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onReportRecordChange(record);
  }, [record, onReportRecordChange]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  function flashStatus(msg: string) {
    setStatusNotice(msg);
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusNotice('');
      noticeTimerRef.current = null;
    }, 3600);
  }

  function persistIfFormal(next: AnnualStudyRecord) {
    if (!dateCtx.isTestMode) {
      saveAnnualStudyRecord(next);
    }
  }

  function handleInitialize(e: FormEvent) {
    e.preventDefault();
    const created = createAnnualStudyRecord(authorDraft);
    setRecord(created);
    persistIfFormal(created);
    setAuthorDraft('');
  }

  function handleSaveAnswer(questionId: string, text: string) {
    if (!record) return;
    const nowIso = new Date().toISOString();
    const nextAnswers = {...record.answers};
    if (text.trim().length === 0) {
      delete nextAnswers[questionId];
    } else {
      const existing = record.answers[questionId];
      nextAnswers[questionId] = {
        questionId,
        text,
        createdAt: existing?.createdAt ?? nowIso,
        updatedAt: nowIso,
      };
    }

    const updated: AnnualStudyRecord = {
      ...record,
      updatedAt: nowIso,
      answers: nextAnswers,
    };
    setRecord(updated);
    persistIfFormal(updated);
  }

  function handleLockedClick(q: AnnualStudyQuestion) {
    setLockedNotice(`此題目將於 ${q.dateKey} 開放填寫。`);
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion) {
      setShakingId(q.id);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(() => {
        setShakingId(null);
        shakeTimerRef.current = null;
      }, 420);
    }
  }

  function handleExportJson() {
    if (!record) return;
    const blob = new Blob([JSON.stringify(record, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `annual-study-2026-${record.reportId.toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    flashStatus('已匯出研究紀錄 JSON 備份。');
  }

  function handleImportFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result ?? ''));
        const validated = validateAnnualStudyRecord(parsed);
        if (!validated) {
          flashStatus('匯入失敗：JSON 格式、版本、欄位或字數不符規定。');
          return;
        }
        if (record && countCompletedAnswers(record) > 0) {
          setPendingImportRecord(validated);
        } else {
          setRecord(validated);
          persistIfFormal(validated);
          flashStatus('已成功匯入研究紀錄。');
        }
      } catch {
        flashStatus('匯入失敗：無法解析 JSON 檔案。');
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  function handleConfirmOverwriteImport() {
    if (!pendingImportRecord) return;
    setRecord(pendingImportRecord);
    persistIfFormal(pendingImportRecord);
    setPendingImportRecord(null);
    flashStatus('已覆蓋並匯入研究紀錄。');
  }

  function handleConfirmClearRecord() {
    if (!dateCtx.isTestMode) {
      clearAnnualStudyRecord();
    }
    setRecord(null);
    setIsClearConfirmOpen(false);
    setIsAdvancedOpen(false);
    flashStatus('已清除本機研究紀錄。');
  }

  const completedCount = countCompletedAnswers(record);

  return (
    <section
      id="annual-study"
      className="scroll-mt-6 mt-12 pt-8 border-t border-journal-rule-light dark:border-dark-rule-light"
    >
      <div className="max-w-3xl">
        <h2 className="text-[17px] font-bold text-black dark:text-dark-ink mb-2">
          7. 2026 年度生存研究報告{' '}
          <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">
            Annual Self-Reflection Study
          </span>
        </h2>
        <p className="text-[14.5px] leading-[1.82] text-black dark:text-dark-ink text-justify">
          「{ANNUAL_STUDY_INTRO}」
        </p>
      </div>

      {/* Explicit simulation banner when ?day=1221..1231 is active */}
      {dateCtx.isTestMode && (
        <div
          role="status"
          className="mt-4 px-4 py-2.5 border border-[#b5944c] bg-[#faf7f0] dark:bg-[#232018] text-[12.5px] text-[#5e4a20] dark:text-[#e6d5a9] flex flex-wrap items-center justify-between gap-2"
        >
          <span>
            測試模式啟用中 · 模擬日期：<strong className="tabular-nums">{dateCtx.effectiveDateKey}</strong>
            （使用獨立暫存狀態，不會讀取、寫入或覆蓋正式紀錄）
          </span>
          <a
            href={window.location.pathname}
            className="font-ui underline underline-offset-4 hover:opacity-80 whitespace-nowrap"
          >
            離開測試模式
          </a>
        </div>
      )}

      {/* Initialization Form OR Active Study Archive */}
      {!record ? (
        <form
          onSubmit={handleInitialize}
          className="mt-6 max-w-xl border border-journal-rule dark:border-dark-rule bg-[#fafafa] dark:bg-dark-toolbar p-5 sm:p-6 space-y-4"
        >
          <div>
            <p className="journal-spaced-label text-journal-muted dark:text-dark-muted mb-1">
              Study Initialization
            </p>
            <p className="text-[14px] text-black dark:text-dark-ink">
              建立一份專屬於你的 2026 年度研究檔案，無須帳號或登入。
            </p>
          </div>

          <label className="block">
            <span className="block font-ui text-[11.5px] text-journal-muted dark:text-dark-muted mb-1.5">
              作者名稱或暱稱（選填，留白將顯示 Anonymous，最多 {MAX_AUTHOR_CHARS} 字）
            </span>
            <input
              type="text"
              value={authorDraft}
              onChange={(e) => setAuthorDraft(sliceStudyGraphemes(e.target.value, MAX_AUTHOR_CHARS))}
              placeholder="例如：Didi，或留白匿名"
              className="w-full h-10 px-3 text-[14px] border border-journal-rule dark:border-dark-rule bg-sheet dark:bg-dark-sheet text-black dark:text-dark-ink focus:outline-none focus:border-journal-blue dark:focus:border-dark-blue"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="font-ui h-10 px-5 text-[13px] font-medium bg-black text-white dark:bg-dark-ink dark:text-black hover:bg-journal-blue dark:hover:bg-dark-blue transition-colors cursor-pointer"
            >
              開始我的年度研究
            </button>
          </div>

          <p className="text-[11.5px] font-ui text-journal-muted dark:text-dark-muted pt-2 border-t border-journal-rule-light dark:border-dark-rule-light">
            {ANNUAL_STUDY_PRIVACY_NOTE}
          </p>
        </form>
      ) : (
        <div className="mt-6 space-y-6">
          {/* Study Metadata Panel */}
          <div className="border-t-[1.5px] border-b-[1.5px] border-black dark:border-dark-ink py-3.5 px-1">
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-x-5 gap-y-2.5 text-[12.5px]">
              <div>
                <dt className="font-ui text-[10px] uppercase tracking-wider text-journal-muted dark:text-dark-muted">
                  Report Title
                </dt>
                <dd className="font-semibold text-black dark:text-dark-ink mt-0.5">
                  2026 年度生存研究報告
                </dd>
              </div>
              <div>
                <dt className="font-ui text-[10px] uppercase tracking-wider text-journal-muted dark:text-dark-muted">
                  Author
                </dt>
                <dd className="font-medium text-black dark:text-dark-ink mt-0.5 break-words">
                  {displayAuthorName(record.author)}
                </dd>
              </div>
              <div>
                <dt className="font-ui text-[10px] uppercase tracking-wider text-journal-muted dark:text-dark-muted">
                  Study Period
                </dt>
                <dd className="tabular-nums text-black dark:text-dark-ink mt-0.5">
                  {STUDY_PERIOD}
                </dd>
              </div>
              <div>
                <dt className="font-ui text-[10px] uppercase tracking-wider text-journal-muted dark:text-dark-muted">
                  Research Progress
                </dt>
                <dd className="tabular-nums font-semibold text-journal-blue dark:text-dark-blue mt-0.5">
                  {completedCount} / {ANNUAL_STUDY_QUESTIONS.length}
                </dd>
              </div>
              <div>
                <dt className="font-ui text-[10px] uppercase tracking-wider text-journal-muted dark:text-dark-muted">
                  Access
                </dt>
                <dd className="text-black dark:text-dark-ink mt-0.5">
                  {dateCtx.isTestMode ? 'Private (Test Temp)' : 'Private Record'}
                </dd>
              </div>
            </dl>
            <p className="mt-3 pt-2.5 border-t border-journal-rule-light dark:border-dark-rule-light text-[11.5px] font-ui text-journal-muted dark:text-dark-muted">
              {ANNUAL_STUDY_PRIVACY_NOTE}
            </p>
          </div>

          {/* 11 Academic Archive File Cards (2 cols mobile, 3-4 cols desktop) */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-3.5">
            {ANNUAL_STUDY_QUESTIONS.map((q) => {
              const {isUnlocked, isToday} = getQuestionUnlockState(q, dateCtx);
              const isCompleted = (record.answers[q.id]?.text ?? '').trim().length > 0;
              const isShaking = shakingId === q.id;

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    if (isUnlocked) {
                      setLockedNotice('');
                      setActiveQuestion(q);
                    } else {
                      handleLockedClick(q);
                    }
                  }}
                  className={`text-left flex flex-col justify-between min-h-[146px] p-3.5 sm:p-4 border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journal-blue ${
                    isShaking ? 'annual-card-shake' : ''
                  } ${
                    isToday
                      ? 'border-[#b5944c] dark:border-[#d4bd83] bg-[#faf7f0] dark:bg-[#211e16]'
                      : isUnlocked
                        ? 'border-journal-rule dark:border-dark-rule bg-sheet dark:bg-dark-sheet hover:border-black dark:hover:border-dark-ink'
                        : 'border-journal-rule-light dark:border-dark-rule-light bg-[#f5f5f4] dark:bg-dark-toolbar opacity-80'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-1">
                      <span className="font-ui text-[9.5px] tracking-[0.2em] uppercase text-journal-muted dark:text-dark-muted">
                        December
                      </span>
                      {isToday && (
                        <span className="font-ui text-[9.5px] font-medium text-[#8c7036] dark:text-[#d8c28b] whitespace-nowrap">
                          今日問題
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[30px] sm:text-[34px] leading-none font-semibold tabular-nums mt-1 ${
                        isUnlocked
                          ? 'text-black dark:text-dark-ink'
                          : 'text-journal-muted dark:text-dark-muted'
                      }`}
                    >
                      {q.dayNumber}
                    </p>
                    <p className="mt-2.5 text-[13px] font-medium text-black dark:text-dark-ink leading-snug">
                      {q.theme}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-journal-rule-light/70 dark:border-dark-rule-light/70 flex items-center gap-1.5 font-ui text-[11px]">
                    {!isUnlocked ? (
                      <>
                        <Lock className="w-3 h-3 text-journal-muted dark:text-dark-muted shrink-0" aria-hidden="true" />
                        <span className="text-journal-muted dark:text-dark-muted">尚未解鎖</span>
                      </>
                    ) : isCompleted ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-journal-blue dark:text-dark-blue shrink-0" aria-hidden="true" />
                        <span className="text-journal-blue dark:text-dark-blue font-medium">
                          我的紀錄
                        </span>
                      </>
                    ) : (
                      <span className="text-journal-muted dark:text-dark-muted">尚未填寫</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {lockedNotice && (
            <p
              role="status"
              aria-live="polite"
              className="text-[12.5px] font-ui text-journal-muted dark:text-dark-muted"
            >
              {lockedNotice}
            </p>
          )}

          {/* Primary Report Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setIsReportOpen(true)}
              className="font-ui inline-flex items-center justify-center gap-1.5 h-10 px-4 text-[12.5px] font-medium bg-black text-white dark:bg-dark-ink dark:text-black hover:bg-journal-blue dark:hover:bg-dark-blue transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>查看我的年度研究報告</span>
            </button>

            <button
              type="button"
              onClick={() => onRequestPrintPdf(record)}
              className="font-ui inline-flex items-center justify-center gap-1.5 h-10 px-4 text-[12.5px] font-medium border border-journal-rule dark:border-dark-rule text-black dark:text-dark-ink hover:border-black dark:hover:border-dark-ink transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>下載年度研究報告 PDF</span>
            </button>
          </div>

          {statusNotice && (
            <p
              role="status"
              aria-live="polite"
              className="text-[12px] font-ui text-journal-blue dark:text-dark-blue"
            >
              {statusNotice}
            </p>
          )}

          {/* Collapsible Advanced Backup & Data Management */}
          <div className="pt-3 border-t border-journal-rule-light/70 dark:border-dark-rule-light/70">
            <button
              type="button"
              onClick={() => setIsAdvancedOpen((prev) => !prev)}
              aria-expanded={isAdvancedOpen}
              className="font-ui inline-flex items-center gap-1.5 text-[12px] text-journal-blue dark:text-dark-blue hover:underline cursor-pointer"
            >
              {isAdvancedOpen ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>進階紀錄管理</span>
            </button>

            {isAdvancedOpen && (
              <div className="mt-3 p-4 border border-journal-rule-light dark:border-dark-rule bg-[#fafafa] dark:bg-dark-toolbar flex flex-wrap gap-2.5 font-ui text-[12px] animate-slip-reveal">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 border border-journal-rule dark:border-dark-rule bg-sheet dark:bg-dark-sheet text-black dark:text-dark-ink hover:border-black dark:hover:border-dark-ink cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>匯出研究紀錄 JSON</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 border border-journal-rule dark:border-dark-rule bg-sheet dark:bg-dark-sheet text-black dark:text-dark-ink hover:border-black dark:hover:border-dark-ink cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>匯入研究紀錄 JSON</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={handleImportFileChange}
                />

                <button
                  type="button"
                  onClick={() => setIsClearConfirmOpen(true)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 border border-[#a8342e]/45 text-[#a8342e] dark:text-[#e58982] hover:bg-[#a8342e]/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>清除本機研究紀錄</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Daily Question Editor Modal */}
      <DailyQuestionModal
        question={activeQuestion}
        existingText={activeQuestion && record ? record.answers[activeQuestion.id]?.text ?? '' : ''}
        isTestMode={dateCtx.isTestMode}
        onSave={handleSaveAnswer}
        onClose={() => setActiveQuestion(null)}
      />

      {/* Full Report Preview Modal */}
      <ReportPreviewModal
        isOpen={isReportOpen}
        record={record}
        onPrintPdf={() => {
          if (record) onRequestPrintPdf(record);
        }}
        onClose={() => setIsReportOpen(false)}
      />

      {/* Overwrite JSON Confirmation Modal */}
      <StudyConfirmModal
        isOpen={pendingImportRecord !== null}
        title="覆蓋既有研究紀錄？"
        message="目前瀏覽器中已存在年度研究回答。匯入此 JSON 檔案將會覆蓋現有內容，建議確認前先匯出備份。"
        confirmLabel="確認覆蓋匯入"
        onConfirm={handleConfirmOverwriteImport}
        onCancel={() => setPendingImportRecord(null)}
      />

      {/* Clear Local Record Confirmation Modal */}
      <StudyConfirmModal
        isOpen={isClearConfirmOpen}
        title="清除本機研究紀錄？"
        message="此操作將移除目前瀏覽器中的 2026 年度生存研究報告與所有回答。清除前建議先下載 PDF 或匯出 JSON 備份。"
        confirmLabel="確認清除"
        destructive
        onConfirm={handleConfirmClearRecord}
        onCancel={() => setIsClearConfirmOpen(false)}
      />
    </section>
  );
}
