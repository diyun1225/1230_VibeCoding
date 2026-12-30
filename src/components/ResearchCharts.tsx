import {useState} from 'react';

interface FigureFrameProps {
  figNumber: string;
  panelLabel: string;
  captionTitle: string;
  captionNote: string;
  children: React.ReactNode;
}

function FigureFrame({
  figNumber,
  panelLabel,
  captionTitle,
  captionNote,
  children,
}: FigureFrameProps) {
  return (
    <figure className="flex flex-col">
      {/* Unboxed journal plate with classic A/B panel tag */}
      <div className="relative flex-1 flex flex-col justify-center py-1">
        <span
          aria-hidden="true"
          className="font-ui text-[11px] font-bold tracking-tight text-black dark:text-dark-ink leading-none mb-0.5 self-start"
        >
          {panelLabel}
        </span>
        {children}
      </div>

      {/* Classic Elsevier bottom caption only (no English sub-caption, no card box) */}
      <figcaption className="mt-2 text-[11.5px] leading-[1.58] text-journal-ink dark:text-dark-ink text-justify">
        <strong className="font-semibold text-black dark:text-dark-ink">{figNumber}.</strong>{' '}
        <span className="font-medium text-black dark:text-dark-ink">{captionTitle}。</span>
        <span className="text-journal-muted dark:text-dark-muted">{captionNote}</span>
      </figcaption>
    </figure>
  );
}

/* Fig. 4 — Classic MATLAB-style dual-line plot (4-sided inward ticks, no grid, in-plot legend) */
function EnthusiasmChart() {
  const labels = ['入學前', '碩一上', '碩一下', '碩二上', '碩二下'];
  const enthusiasm = [95, 81, 49, 23, 6];
  const graduation = [10, 23, 50, 85, 100];
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const W = 380;
  const H = 228;
  const pad = {t: 14, r: 14, b: 36, l: 46};
  const cw = W - pad.l - pad.r;
  const ch = H - pad.t - pad.b;

  const x = (i: number) => pad.l + (i / (labels.length - 1)) * cw;
  const y = (v: number) => pad.t + ch - (v / 100) * ch;
  const toPath = (arr: number[]) =>
    arr.map((v, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(v)}`).join(' ');

  return (
    <FigureFrame
      figNumber="Fig. 4"
      panelLabel="A"
      captionTitle="研究生的入學年資與心理狀態"
      captionNote="實驗結果顯示，隨著入學時間增加，研究對象之學術熱忱逐漸下降，而畢業意願呈現顯著上升趨勢。"
    >
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="研究生的入學年資與心理狀態折線圖">
          {/* Closed 4-sided academic axes box */}
          <rect
            x={pad.l}
            y={pad.t}
            width={cw}
            height={ch}
            className="fill-sheet dark:fill-dark-sheet stroke-black dark:stroke-dark-ink"
            strokeWidth={0.95}
          />

          {/* Inward Y ticks on both left & right sides (MATLAB/Origin style, no grid) */}
          {[0, 25, 50, 75, 100].map((tick) => (
            <g key={tick}>
              <line
                x1={pad.l}
                x2={pad.l + 4.5}
                y1={y(tick)}
                y2={y(tick)}
                className="stroke-black dark:stroke-dark-ink"
                strokeWidth={0.8}
              />
              <line
                x1={W - pad.r - 4.5}
                x2={W - pad.r}
                y1={y(tick)}
                y2={y(tick)}
                className="stroke-black dark:stroke-dark-ink"
                strokeWidth={0.8}
              />
              <text
                x={pad.l - 6}
                y={y(tick) + 3.5}
                textAnchor="end"
                className="fill-black dark:fill-dark-ink text-[9.5px] font-journal tabular-nums"
              >
                {tick}
              </text>
            </g>
          ))}

          {/* Inward X ticks on top side */}
          {labels.map((label, i) => (
            <line
              key={`tx-${label}`}
              x1={x(i)}
              x2={x(i)}
              y1={pad.t}
              y2={pad.t + 4.5}
              className="stroke-black dark:stroke-dark-ink"
              strokeWidth={0.8}
            />
          ))}

          <text
            x={13}
            y={pad.t + ch / 2}
            textAnchor="middle"
            transform={`rotate(-90 13 ${pad.t + ch / 2})`}
            className="fill-black dark:fill-dark-ink text-[10.5px] font-journal"
          >
            程度 [%]
          </text>

          {/* Subtle deadpan sample size note */}
          <text
            x={pad.l + 8}
            y={pad.t + ch - 8}
            className="fill-journal-muted dark:fill-dark-muted text-[8.5px] font-journal italic"
          >
            (n = 1)
          </text>

          {/* Hover vertical guide */}
          {hoverIdx !== null && (
            <line
              x1={x(hoverIdx)}
              x2={x(hoverIdx)}
              y1={pad.t}
              y2={pad.t + ch}
              className="stroke-journal-rule dark:stroke-dark-rule"
              strokeWidth={0.75}
              strokeDasharray="2 2"
            />
          )}

          {/* Crisp thin plot lines */}
          <path
            d={toPath(enthusiasm)}
            fill="none"
            className="stroke-[#356b9c] dark:stroke-[#6aa3d6]"
            strokeWidth={1.35}
          />
          <path
            d={toPath(graduation)}
            fill="none"
            className="stroke-[#b83c32] dark:stroke-[#e07b6b]"
            strokeWidth={1.35}
            strokeDasharray="4.5 2.5"
          />

          {/* Classic boxed in-plot legend */}
          <g transform={`translate(${W - pad.r - 82}, ${pad.t + 8})`}>
            <rect
              width={74}
              height={34}
              className="fill-sheet dark:fill-dark-sheet stroke-black dark:stroke-dark-ink"
              strokeWidth={0.7}
            />
            <line x1={6} x2={22} y1={11} y2={11} className="stroke-[#356b9c] dark:stroke-[#6aa3d6]" strokeWidth={1.25} />
            <circle cx={14} cy={11} r={2.2} className="fill-sheet dark:fill-dark-sheet stroke-[#356b9c] dark:stroke-[#6aa3d6]" strokeWidth={1.1} />
            <text x={27} y={14.5} className="fill-black dark:fill-dark-ink text-[9px] font-journal">
              學術熱忱
            </text>
            <line
              x1={6}
              x2={22}
              y1={24}
              y2={24}
              className="stroke-[#b83c32] dark:stroke-[#e07b6b]"
              strokeWidth={1.25}
              strokeDasharray="3.5 2"
            />
            <rect x={11.8} y={21.8} width={4.4} height={4.4} className="fill-sheet dark:fill-dark-sheet stroke-[#b83c32] dark:stroke-[#e07b6b]" strokeWidth={1.1} />
            <text x={27} y={27.5} className="fill-black dark:fill-dark-ink text-[9px] font-journal">
              畢業意願
            </text>
          </g>

          {/* Bottom ticks, hollow markers & hit areas */}
          {labels.map((label, i) => (
            <g
              key={label}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              <line
                x1={x(i)}
                x2={x(i)}
                y1={pad.t + ch}
                y2={pad.t + ch - 4.5}
                className="stroke-black dark:stroke-dark-ink"
                strokeWidth={0.8}
              />
              <circle
                cx={x(i)}
                cy={y(enthusiasm[i])}
                r={hoverIdx === i ? 3.8 : 2.8}
                className="fill-sheet dark:fill-dark-sheet stroke-[#356b9c] dark:stroke-[#6aa3d6]"
                strokeWidth={1.3}
              />
              <rect
                x={x(i) - (hoverIdx === i ? 3.5 : 2.6)}
                y={y(graduation[i]) - (hoverIdx === i ? 3.5 : 2.6)}
                width={hoverIdx === i ? 7 : 5.2}
                height={hoverIdx === i ? 7 : 5.2}
                className="fill-sheet dark:fill-dark-sheet stroke-[#b83c32] dark:stroke-[#e07b6b]"
                strokeWidth={1.3}
              />
              <text
                x={x(i)}
                y={H - 16}
                textAnchor="middle"
                className="fill-black dark:fill-dark-ink text-[9.5px] font-journal"
              >
                {label}
              </text>
              <rect x={x(i) - 24} y={pad.t} width={48} height={ch + 24} fill="transparent" />
            </g>
          ))}
        </svg>

        {hoverIdx !== null && (
          <div className="pointer-events-none absolute top-14 left-14 bg-sheet dark:bg-dark-sheet border border-black dark:border-dark-ink px-2 py-1 text-[10px] font-journal tabular-nums">
            <p className="font-semibold text-black dark:text-dark-ink">{labels[hoverIdx]}</p>
            <p className="text-[#356b9c] dark:text-[#6aa3d6]">學術熱忱：{enthusiasm[hoverIdx]}%</p>
            <p className="text-[#b83c32] dark:text-[#e07b6b]">畢業意願：{graduation[hoverIdx]}%</p>
          </div>
        )}
      </div>
    </FigureFrame>
  );
}

/* Fig. 5 — Classic Nature/Elsevier horizontal frequency bar chart (replaces modern donut) */
function TimeAllocationChart() {
  const rows = [
    {label: '懷疑研究方向', value: 30, fill: '#b83c32', darkFill: '#c95b50'},
    {label: '修改他人的計畫書', value: 25, fill: '#356b9c', darkFill: '#5a90c2'},
    {label: '與 AI 討論', value: 20, fill: '#5b8a62', darkFill: '#78a87f'},
    {label: '整理研究工具', value: 15, fill: '#c89a3b', darkFill: '#d4ab53'},
    {label: '實際閱讀論文', value: 5, fill: '#9aa2ad', darkFill: '#8b95a3'},
    {label: '摸貓', value: 5, fill: '#d1d5db', darkFill: '#b0b7c2'},
  ];
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const W = 380;
  const H = 228;
  const pad = {t: 14, r: 28, b: 36, l: 96};
  const cw = W - pad.l - pad.r;
  const ch = H - pad.t - pad.b;
  const maxVal = 35;
  const rowH = ch / rows.length;
  const barH = Math.min(18, rowH * 0.58);

  const x = (v: number) => pad.l + (v / maxVal) * cw;

  return (
    <FigureFrame
      figNumber="Fig. 5"
      panelLabel="B"
      captionTitle="研究生的時間分配"
      captionNote="值得注意的是，研究相關活動佔據了大部分時間，但實際研究進度與投入時間並不成正比。"
    >
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="研究生的時間分配長條圖">
          {/* Closed 4-sided academic plot box */}
          <rect
            x={pad.l}
            y={pad.t}
            width={cw}
            height={ch}
            className="fill-sheet dark:fill-dark-sheet stroke-black dark:stroke-dark-ink"
            strokeWidth={0.95}
          />

          {/* Inward X ticks on top & bottom */}
          {[0, 10, 20, 30].map((tick) => (
            <g key={tick}>
              <line
                x1={x(tick)}
                x2={x(tick)}
                y1={pad.t + ch}
                y2={pad.t + ch - 4.5}
                className="stroke-black dark:stroke-dark-ink"
                strokeWidth={0.8}
              />
              <line
                x1={x(tick)}
                x2={x(tick)}
                y1={pad.t}
                y2={pad.t + 4.5}
                className="stroke-black dark:stroke-dark-ink"
                strokeWidth={0.8}
              />
              <text
                x={x(tick)}
                y={pad.t + ch + 13}
                textAnchor="middle"
                className="fill-black dark:fill-dark-ink text-[9.5px] font-journal tabular-nums"
              >
                {tick}
              </text>
            </g>
          ))}

          <text
            x={pad.l + cw / 2}
            y={H - 6}
            textAnchor="middle"
            className="fill-black dark:fill-dark-ink text-[10px] font-journal"
          >
            每日時間佔比 [%]
          </text>

          {/* Crisp flat bars with thin black outlines */}
          {rows.map((row, i) => {
            const cy = pad.t + i * rowH + rowH / 2;
            const bw = (row.value / maxVal) * cw;
            const dimmed = hoverIdx !== null && hoverIdx !== i;
            return (
              <g
                key={row.label}
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
                className="cursor-pointer"
              >
                <line
                  x1={pad.l}
                  x2={pad.l + 3.5}
                  y1={cy}
                  y2={cy}
                  className="stroke-black dark:stroke-dark-ink"
                  strokeWidth={0.7}
                />
                <text
                  x={pad.l - 6}
                  y={cy + 3.5}
                  textAnchor="end"
                  className={`text-[9.5px] font-journal transition-opacity ${
                    dimmed ? 'fill-journal-muted dark:fill-dark-muted' : 'fill-black dark:fill-dark-ink'
                  }`}
                >
                  {row.label}
                </text>
                <rect
                  x={pad.l}
                  y={cy - barH / 2}
                  width={bw}
                  height={barH}
                  style={{fill: row.fill}}
                  className={`stroke-black dark:stroke-dark-ink transition-opacity ${
                    dimmed ? 'opacity-35' : 'opacity-100'
                  }`}
                  strokeWidth={0.65}
                />
                <text
                  x={pad.l + bw + 5}
                  y={cy + 3.2}
                  className="fill-black dark:fill-dark-ink text-[9px] font-journal tabular-nums"
                >
                  {row.value}%
                </text>
                <rect x={0} y={pad.t + i * rowH} width={W} height={rowH} fill="transparent" />
              </g>
            );
          })}
        </svg>
      </div>
    </FigureFrame>
  );
}

/* Fig. 6 — Classic scientific polar/radar plot (自我懷疑 protrudes past 100%) */
function CompetencyRadarChart() {
  const axes = [
    {label: '閱讀論文', ideal: 88, actual: 40},
    {label: '程式開發', ideal: 80, actual: 50},
    {label: 'Vibe Coding', ideal: 72, actual: 96},
    {label: '自我懷疑', ideal: 85, actual: 135},
    {label: '時間管理', ideal: 80, actual: 32},
    {label: '提出新想法', ideal: 74, actual: 98},
  ];
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const cx = 190;
  const cy = 104;
  const R = 68;

  const angleFor = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / axes.length;
  const pointFor = (i: number, pct: number) => {
    const a = angleFor(i);
    const rr = (pct / 100) * R;
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr] as const;
  };
  const polygonPoints = (key: 'ideal' | 'actual') =>
    axes.map((d, i) => pointFor(i, d[key]).join(',')).join(' ');
  const gridPolygon = (pct: number) =>
    axes.map((_, i) => pointFor(i, pct).join(',')).join(' ');

  return (
    <FigureFrame
      figNumber="Fig. 6"
      panelLabel="C"
      captionTitle="自我認知與實際能力評估"
      captionNote="研究對象具有優異的自我懷疑能力，惟該項能力對畢業之直接貢獻尚未獲得證實。"
    >
      <div className="relative">
        <svg viewBox="0 0 380 236" className="w-full h-auto" role="img" aria-label="自我認知與實際能力評估雷達圖">
          {/* Thin concentric scientific polygon rings */}
          {[25, 50, 75, 100].map((lvl) => (
            <polygon
              key={lvl}
              points={gridPolygon(lvl)}
              fill="none"
              className={
                lvl === 100
                  ? 'stroke-black dark:stroke-dark-ink'
                  : 'stroke-journal-rule dark:stroke-dark-rule'
              }
              strokeDasharray={lvl === 100 ? undefined : '2 2'}
              strokeWidth={lvl === 100 ? 0.9 : 0.55}
            />
          ))}

          {/* Scale tick labels along top spoke */}
          {[50, 100].map((lvl) => (
            <text
              key={`lvl-${lvl}`}
              x={cx + 3}
              y={cy - (lvl / 100) * R + 3}
              className="fill-journal-muted dark:fill-dark-muted text-[7.5px] font-journal tabular-nums"
            >
              {lvl}
            </text>
          ))}

          {/* Classic boxed in-plot legend at top-right */}
          <g transform="translate(302, 8)">
            <rect
              width={72}
              height={32}
              className="fill-sheet dark:fill-dark-sheet stroke-black dark:stroke-dark-ink"
              strokeWidth={0.7}
            />
            <line x1={6} x2={21} y1={10.5} y2={10.5} className="stroke-[#356b9c] dark:stroke-[#6aa3d6]" strokeWidth={1.25} />
            <circle cx={13.5} cy={10.5} r={2} className="fill-sheet dark:fill-dark-sheet stroke-[#356b9c] dark:stroke-[#6aa3d6]" strokeWidth={1} />
            <text x={25} y={13.5} className="fill-black dark:fill-dark-ink text-[8.5px] font-journal">
              理想狀態
            </text>
            <line
              x1={6}
              x2={21}
              y1={22.5}
              y2={22.5}
              className="stroke-[#b83c32] dark:stroke-[#e07b6b]"
              strokeWidth={1.25}
              strokeDasharray="3.5 2"
            />
            <rect x={11.5} y={20.5} width={4} height={4} className="fill-sheet dark:fill-dark-sheet stroke-[#b83c32] dark:stroke-[#e07b6b]" strokeWidth={1} />
            <text x={25} y={25.5} className="fill-black dark:fill-dark-ink text-[8.5px] font-journal">
              實際狀態
            </text>
          </g>

          {axes.map((ax, i) => {
            const axisEndPct = ax.actual > 100 ? ax.actual : 100;
            const [x2, y2] = pointFor(i, axisEndPct);
            const labelPct = ax.actual > 100 ? ax.actual + 28 : 124;
            const [lx, ly] = pointFor(i, labelPct);
            const anchor = Math.abs(lx - cx) < 10 ? 'middle' : lx > cx ? 'start' : 'end';
            return (
              <g
                key={ax.label}
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
                className="cursor-pointer"
              >
                <line
                  x1={cx}
                  y1={cy}
                  x2={x2}
                  y2={y2}
                  className={
                    ax.actual > 100
                      ? 'stroke-black dark:stroke-dark-ink'
                      : 'stroke-journal-rule dark:stroke-dark-rule'
                  }
                  strokeDasharray={ax.actual > 100 ? '2 2' : undefined}
                  strokeWidth={0.65}
                />
                <text
                  x={lx}
                  y={ly + 4}
                  textAnchor={anchor}
                  className={`text-[10px] font-journal transition-colors ${
                    hoverIdx === i
                      ? 'fill-journal-blue dark:fill-dark-blue font-semibold'
                      : 'fill-black dark:fill-dark-ink'
                  }`}
                >
                  {ax.label}
                </text>
              </g>
            );
          })}

          <polygon
            points={polygonPoints('ideal')}
            className="fill-[#356b9c]/7 stroke-[#356b9c] dark:fill-[#6aa3d6]/10 dark:stroke-[#6aa3d6]"
            strokeWidth={1.35}
          />
          <polygon
            points={polygonPoints('actual')}
            className="fill-[#b83c32]/8 stroke-[#b83c32] dark:fill-[#e07b6b]/12 dark:stroke-[#e07b6b]"
            strokeWidth={1.35}
            strokeDasharray="4.5 2.5"
          />

          {/* Emphasize the protruding 自我懷疑 vertex (hollow square marker) */}
          {(() => {
            const [sx, sy] = pointFor(3, axes[3].actual);
            return (
              <rect
                x={sx - 3}
                y={sy - 3}
                width={6}
                height={6}
                className="fill-sheet dark:fill-dark-sheet stroke-[#b83c32] dark:stroke-[#e07b6b] cursor-pointer"
                strokeWidth={1.4}
                onMouseEnter={() => setHoverIdx(3)}
                onMouseLeave={() => setHoverIdx(null)}
              />
            );
          })()}

          {hoverIdx !== null && (() => {
            const [ix, iy] = pointFor(hoverIdx, axes[hoverIdx].ideal);
            const [ax, ay] = pointFor(hoverIdx, axes[hoverIdx].actual);
            return (
              <>
                <circle
                  cx={ix}
                  cy={iy}
                  r={3.2}
                  className="fill-sheet dark:fill-dark-sheet stroke-[#356b9c] dark:stroke-[#6aa3d6]"
                  strokeWidth={1.35}
                />
                {hoverIdx !== 3 && (
                  <rect
                    x={ax - 3}
                    y={ay - 3}
                    width={6}
                    height={6}
                    className="fill-sheet dark:fill-dark-sheet stroke-[#b83c32] dark:stroke-[#e07b6b]"
                    strokeWidth={1.35}
                  />
                )}
              </>
            );
          })()}
        </svg>

        {hoverIdx !== null && (
          <div className="pointer-events-none absolute top-2 left-1 bg-sheet dark:bg-dark-sheet border border-black dark:border-dark-ink px-2 py-1 text-[10px] font-journal tabular-nums">
            <p className="font-semibold text-black dark:text-dark-ink">{axes[hoverIdx].label}</p>
            <p className="text-[#356b9c] dark:text-[#6aa3d6]">理想：{axes[hoverIdx].ideal}</p>
            <p className="text-[#b83c32] dark:text-[#e07b6b]">實際：{axes[hoverIdx].actual}</p>
          </div>
        )}
      </div>
    </FigureFrame>
  );
}

/* Fig. 7 — Classic MATLAB line plot: Deadline vs Productivity (4-sided inward ticks, no grid, no area fill) */
function DeadlineChart() {
  const labels = ['14 天前', '7 天前', '3 天前', '2 天前', '1 天前', '當天', '隔天'];
  const values = [5, 10, 16, 30, 95, 100, 0];
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const W = 380;
  const H = 228;
  const pad = {t: 14, r: 14, b: 36, l: 46};
  const cw = W - pad.l - pad.r;
  const ch = H - pad.t - pad.b;

  const x = (i: number) => pad.l + (i / (labels.length - 1)) * cw;
  const y = (v: number) => pad.t + ch - (v / 120) * ch;
  const linePath = values.map((v, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(v)}`).join(' ');

  return (
    <FigureFrame
      figNumber="Fig. 7"
      panelLabel="D"
      captionTitle="距離 Deadline 與工作效率的關係"
      captionNote="本研究發現，截稿日期為目前已知最有效的研究生效能最佳化機制，惟其效果不具持續性。"
    >
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="距離 Deadline 與工作效率折線圖">
          {/* Closed 4-sided academic axes box */}
          <rect
            x={pad.l}
            y={pad.t}
            width={cw}
            height={ch}
            className="fill-sheet dark:fill-dark-sheet stroke-black dark:stroke-dark-ink"
            strokeWidth={0.95}
          />

          {/* Inward Y ticks on left & right sides (no horizontal gridlines) */}
          {[0, 30, 60, 90, 120].map((tick) => (
            <g key={tick}>
              <line
                x1={pad.l}
                x2={pad.l + 4.5}
                y1={y(tick)}
                y2={y(tick)}
                className="stroke-black dark:stroke-dark-ink"
                strokeWidth={0.8}
              />
              <line
                x1={W - pad.r - 4.5}
                x2={W - pad.r}
                y1={y(tick)}
                y2={y(tick)}
                className="stroke-black dark:stroke-dark-ink"
                strokeWidth={0.8}
              />
              <text
                x={pad.l - 6}
                y={y(tick) + 3.5}
                textAnchor="end"
                className="fill-black dark:fill-dark-ink text-[9.5px] font-journal tabular-nums"
              >
                {tick}
              </text>
            </g>
          ))}

          <text
            x={13}
            y={pad.t + ch / 2}
            textAnchor="middle"
            transform={`rotate(-90 13 ${pad.t + ch / 2})`}
            className="fill-black dark:fill-dark-ink text-[10.5px] font-journal"
          >
            工作效率 [%]
          </text>

          {/* Subtle deadpan statistical annotation */}
          <text
            x={pad.l + 10}
            y={pad.t + 16}
            className="fill-black dark:fill-dark-ink text-[9px] font-journal italic"
          >
            Peak = 100% (t = 0)
          </text>

          {/* Crisp thin MATLAB line (no translucent gradient fill) */}
          <path
            d={linePath}
            fill="none"
            className="stroke-[#356b9c] dark:stroke-[#6aa3d6]"
            strokeWidth={1.35}
          />

          {labels.map((label, i) => (
            <g
              key={label}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              {/* Top & bottom inward X ticks */}
              <line
                x1={x(i)}
                x2={x(i)}
                y1={pad.t}
                y2={pad.t + 4.5}
                className="stroke-black dark:stroke-dark-ink"
                strokeWidth={0.8}
              />
              <line
                x1={x(i)}
                x2={x(i)}
                y1={pad.t + ch}
                y2={pad.t + ch - 4.5}
                className="stroke-black dark:stroke-dark-ink"
                strokeWidth={0.8}
              />
              <circle
                cx={x(i)}
                cy={y(values[i])}
                r={hoverIdx === i ? 3.8 : 2.7}
                className="fill-sheet dark:fill-dark-sheet stroke-[#356b9c] dark:stroke-[#6aa3d6]"
                strokeWidth={1.3}
              />
              <text
                x={x(i)}
                y={H - 16}
                textAnchor="middle"
                className="fill-black dark:fill-dark-ink text-[8.8px] font-journal"
              >
                {label}
              </text>
              <rect x={x(i) - 22} y={pad.t} width={44} height={ch + 24} fill="transparent" />
            </g>
          ))}
        </svg>

        {hoverIdx !== null && (
          <div className="pointer-events-none absolute top-5 right-5 bg-sheet dark:bg-dark-sheet border border-black dark:border-dark-ink px-2 py-1 text-[10px] font-journal tabular-nums">
            <p className="font-semibold text-black dark:text-dark-ink">{labels[hoverIdx]}</p>
            <p className="text-[#356b9c] dark:text-[#6aa3d6]">工作效率：{values[hoverIdx]}%</p>
          </div>
        )}
      </div>
    </FigureFrame>
  );
}

/* Fig. 8 — Pure monochrome LaTeX/TikZ block diagram flowchart */
function SurvivalFlowchart() {
  return (
    <FigureFrame
      figNumber="Fig. 8"
      panelLabel="E"
      captionTitle="研究生生存流程圖"
      captionNote="本流程在理想條件下可能於無限迴圈中收斂；目前尚未觀測到穩定出口節點。"
    >
      <svg viewBox="0 0 380 278" className="w-full h-auto" role="img" aria-label="研究生生存流程圖">
        <defs>
          <marker
            id="journal-arrow-black"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.8 L 9 5 L 0 8.2 z" className="fill-black dark:fill-dark-ink" />
          </marker>
        </defs>

        {[
          {y: 10, text: '產生一個很棒的研究想法'},
          {y: 62, text: '搜尋相關文獻'},
          {y: 114, text: '發現別人早就做過了'},
          {y: 166, text: '嘗試加入新的機制'},
        ].map((step) => (
          <g key={step.text}>
            <rect
              x={84}
              y={step.y}
              width={212}
              height={32}
              className="fill-sheet dark:fill-dark-sheet stroke-black dark:stroke-dark-ink"
              strokeWidth={0.95}
            />
            <text
              x={190}
              y={step.y + 20}
              textAnchor="middle"
              className="fill-black dark:fill-dark-ink text-[11px] font-journal"
            >
              {step.text}
            </text>
          </g>
        ))}

        {[42, 94, 146, 198].map((sy) => (
          <line
            key={sy}
            x1={190}
            x2={190}
            y1={sy}
            y2={sy + 19}
            className="stroke-black dark:stroke-dark-ink"
            strokeWidth={0.95}
            markerEnd="url(#journal-arrow-black)"
          />
        ))}

        <polygon
          points="190,219 258,246 190,273 122,246"
          className="fill-sheet dark:fill-dark-sheet stroke-black dark:stroke-dark-ink"
          strokeWidth={0.95}
        />
        <text
          x={190}
          y={250}
          textAnchor="middle"
          className="fill-black dark:fill-dark-ink text-[10.5px] font-journal"
        >
          有研究價值嗎？
        </text>

        <path
          d="M 122 246 L 40 246 L 40 26 L 82 26"
          fill="none"
          className="stroke-black dark:stroke-dark-ink"
          strokeWidth={0.95}
          markerEnd="url(#journal-arrow-black)"
        />
        <text x={46} y={239} className="fill-black dark:fill-dark-ink text-[9.5px] font-journal">
          沒有
        </text>

        <path
          d="M 258 246 L 340 246 L 340 182 L 298 182"
          fill="none"
          className="stroke-black dark:stroke-dark-ink"
          strokeWidth={0.95}
          markerEnd="url(#journal-arrow-black)"
        />
        <text
          x={334}
          y={239}
          textAnchor="end"
          className="fill-black dark:fill-dark-ink text-[9.5px] font-journal"
        >
          不確定
        </text>
      </svg>
    </FigureFrame>
  );
}

/* Fig. 9 — Classic Nature/MATLAB hatched grouped bar chart (B&W-printable style) */
function AiImpactChart() {
  const categories = [
    {label: '產出速度', before: 28, after: 96},
    {label: '文件品質', before: 60, after: 90},
    {label: '知識吸收', before: 70, after: 40},
    {label: '提問能力', before: 45, after: 90},
    {label: '獨立思考', before: 80, after: 45},
  ];
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const W = 380;
  const H = 228;
  const pad = {t: 14, r: 14, b: 36, l: 44};
  const cw = W - pad.l - pad.r;
  const ch = H - pad.t - pad.b;
  const groupW = cw / categories.length;
  const barW = 16;

  const y = (v: number) => pad.t + ch - (v / 100) * ch;

  return (
    <FigureFrame
      figNumber="Fig. 9"
      panelLabel="F"
      captionTitle="AI 輔助前後的學習成效"
      captionNote="實驗結果顯示，AI 有效提升研究對象的產出效率，但產出內容是否存在於研究對象的大腦中，仍有待進一步驗證。"
    >
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="AI 輔助前後的學習成效分組長條圖">
          <defs>
            {/* Subtle diagonal hatch for print-ready series differentiation */}
            <pattern
              id="journal-hatch-before"
              width="5"
              height="5"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="5" height="5" className="fill-[#e5e7eb] dark:fill-[#4b5563]" />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="5"
                className="stroke-[#6b7280] dark:stroke-[#9ca3af]"
                strokeWidth="1.2"
              />
            </pattern>
          </defs>

          {/* Closed 4-sided academic axes box */}
          <rect
            x={pad.l}
            y={pad.t}
            width={cw}
            height={ch}
            className="fill-sheet dark:fill-dark-sheet stroke-black dark:stroke-dark-ink"
            strokeWidth={0.95}
          />

          {/* Inward Y ticks on both left & right (no gridlines) */}
          {[0, 25, 50, 75, 100].map((tick) => (
            <g key={tick}>
              <line
                x1={pad.l}
                x2={pad.l + 4.5}
                y1={y(tick)}
                y2={y(tick)}
                className="stroke-black dark:stroke-dark-ink"
                strokeWidth={0.8}
              />
              <line
                x1={W - pad.r - 4.5}
                x2={W - pad.r}
                y1={y(tick)}
                y2={y(tick)}
                className="stroke-black dark:stroke-dark-ink"
                strokeWidth={0.8}
              />
              <text
                x={pad.l - 6}
                y={y(tick) + 3.5}
                textAnchor="end"
                className="fill-black dark:fill-dark-ink text-[9.5px] font-journal tabular-nums"
              >
                {tick}
              </text>
            </g>
          ))}

          <text
            x={13}
            y={pad.t + ch / 2}
            textAnchor="middle"
            transform={`rotate(-90 13 ${pad.t + ch / 2})`}
            className="fill-black dark:fill-dark-ink text-[10.5px] font-journal"
          >
            指標評分 [%]
          </text>

          {/* Classic boxed in-plot legend */}
          <g transform={`translate(${pad.l + 8}, ${pad.t + 8})`}>
            <rect
              width={76}
              height={34}
              className="fill-sheet dark:fill-dark-sheet stroke-black dark:stroke-dark-ink"
              strokeWidth={0.7}
            />
            <rect
              x={6}
              y={7.5}
              width={11}
              height={7}
              fill="url(#journal-hatch-before)"
              className="stroke-black dark:stroke-dark-ink"
              strokeWidth={0.65}
            />
            <text x={22} y={14.5} className="fill-black dark:fill-dark-ink text-[9px] font-journal">
              使用 AI 前
            </text>
            <rect
              x={6}
              y={20.5}
              width={11}
              height={7}
              className="fill-[#356b9c] dark:fill-[#5a90c2] stroke-black dark:stroke-dark-ink"
              strokeWidth={0.65}
            />
            <text x={22} y={27.5} className="fill-black dark:fill-dark-ink text-[9px] font-journal">
              使用 AI 後
            </text>
          </g>

          {categories.map((cat, i) => {
            const gx = pad.l + i * groupW + groupW / 2;
            const dimmed = hoverIdx !== null && hoverIdx !== i;
            return (
              <g
                key={cat.label}
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={gx - barW - 1}
                  y={y(cat.before)}
                  width={barW}
                  height={y(0) - y(cat.before)}
                  fill="url(#journal-hatch-before)"
                  className={`stroke-black dark:stroke-dark-ink transition-opacity ${
                    dimmed ? 'opacity-35' : 'opacity-100'
                  }`}
                  strokeWidth={0.65}
                />
                <rect
                  x={gx + 1}
                  y={y(cat.after)}
                  width={barW}
                  height={y(0) - y(cat.after)}
                  className={`fill-[#356b9c] dark:fill-[#5a90c2] stroke-black dark:stroke-dark-ink transition-opacity ${
                    dimmed ? 'opacity-35' : 'opacity-100'
                  }`}
                  strokeWidth={0.65}
                />
                <text
                  x={gx}
                  y={H - 16}
                  textAnchor="middle"
                  className="fill-black dark:fill-dark-ink text-[9.5px] font-journal"
                >
                  {cat.label}
                </text>
                <rect x={gx - groupW / 2} y={pad.t} width={groupW} height={ch + 24} fill="transparent" />
              </g>
            );
          })}
        </svg>

        {hoverIdx !== null && (
          <div className="pointer-events-none absolute top-5 right-5 bg-sheet dark:bg-dark-sheet border border-black dark:border-dark-ink px-2 py-1 text-[10px] font-journal tabular-nums">
            <p className="font-semibold text-black dark:text-dark-ink">{categories[hoverIdx].label}</p>
            <p className="text-journal-muted dark:text-dark-muted">使用 AI 前：{categories[hoverIdx].before}</p>
            <p className="text-[#356b9c] dark:text-[#6aa3d6]">使用 AI 後：{categories[hoverIdx].after}</p>
          </div>
        )}
      </div>
    </FigureFrame>
  );
}

export function ResearchChartsSection() {
  return (
    <section
      id="results"
      className="scroll-mt-6 mt-12 pt-8 border-t border-journal-rule-light dark:border-dark-rule-light"
    >
      <h2 className="text-[17px] font-bold text-black dark:text-dark-ink mb-4">
        4. 實驗結果與圖表分析{' '}
        <span className="font-normal italic text-journal-muted dark:text-dark-muted ml-1">
          Results &amp; Discussion
        </span>
      </h2>

      {/* 4.1 */}
      <div className="space-y-4">
        <h3 className="text-[14.5px] font-semibold italic text-black dark:text-dark-ink">
          4.1. 心理狀態與時間分配分析
        </h3>
        <p className="text-[14px] leading-[1.78] text-black dark:text-dark-ink text-justify md:columns-2 md:gap-9">
          針對研究對象在不同入學階段之追蹤結果如{' '}
          <span className="text-journal-blue dark:text-dark-blue">Fig. 4</span>{' '}
          所示，學術熱忱與畢業意願呈現明顯之負相關趨勢，兩者於碩一下階段產生交叉。進一步觀察每日時間配置（
          <span className="text-journal-blue dark:text-dark-blue">Fig. 5</span>
          ），「懷疑研究方向」與「修改他人的計畫書」合計佔據超過半數工時，而實際閱讀論文僅佔極小比例。
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-9 gap-y-8 pt-2">
          <EnthusiasmChart />
          <TimeAllocationChart />
        </div>
      </div>

      {/* 4.2 */}
      <div className="mt-10 pt-6 border-t border-journal-rule-light/70 dark:border-dark-rule-light space-y-4">
        <h3 className="text-[14.5px] font-semibold italic text-black dark:text-dark-ink">
          4.2. 能力落差與截稿效應
        </h3>
        <p className="text-[14px] leading-[1.78] text-black dark:text-dark-ink text-justify md:columns-2 md:gap-9">
          由{' '}
          <span className="text-journal-blue dark:text-dark-blue">Fig. 6</span>{' '}
          之雷達圖比較可見，理想狀態與實際能力之間存在結構性落差，尤其於「閱讀論文」與「時間管理」兩項指標最為顯著；相對地，「Vibe Coding」與「提出新想法」則遠超預期基準。另一方面，
          <span className="text-journal-blue dark:text-dark-blue">Fig. 7</span>{' '}
          指出工作日誌效率於截稿前 24 小時出現劇烈躍升，並於隔日驟降至零。
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-9 gap-y-8 pt-2">
          <CompetencyRadarChart />
          <DeadlineChart />
        </div>
      </div>

      {/* 4.3 */}
      <div className="mt-10 pt-6 border-t border-journal-rule-light/70 dark:border-dark-rule-light space-y-4">
        <h3 className="text-[14.5px] font-semibold italic text-black dark:text-dark-ink">
          4.3. 研究迭代流程與生成式 AI 影響評估
        </h3>
        <p className="text-[14px] leading-[1.78] text-black dark:text-dark-ink text-justify md:columns-2 md:gap-9">
          綜合上述現象，本研究將研究對象之日常循環抽象化為如{' '}
          <span className="text-journal-blue dark:text-dark-blue">Fig. 8</span>{' '}
          所示之閉迴路控制系統。此外，導入生成式 AI 工具前後之對照實驗（
          <span className="text-journal-blue dark:text-dark-blue">Fig. 9</span>
          ）顯示，產出速度與文件品質均大幅提升，惟知識吸收與獨立思考指標出現反向變動。
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-9 gap-y-8 pt-2">
          <SurvivalFlowchart />
          <AiImpactChart />
        </div>
      </div>
    </section>
  );
}
