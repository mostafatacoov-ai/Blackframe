'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { formatMonth } from '@/lib/crm/dates';
import { formatMoney, type Cents } from '@/lib/crm/money';
import type { MonthFlow } from '@/server/finance-reports';
import { Panel, TableScroll } from '../ui';

const SERIES = [
  { key: 'received', label: 'Received', color: 'var(--crm-series-1)' },
  { key: 'expenses', label: 'Expenses', color: 'var(--crm-series-2)' },
] as const;

const HEIGHT = 260;
const TOP = 10;
const BASELINE = HEIGHT - 40;
const TOOLTIP_WIDTH = 190;

/** Round values from 0 to just above the largest amount, in whole currency units. */
export function axisTicks(largest: Cents): number[] {
  const max = largest / 100;
  const rough = max / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, ([1, 2, 2.5, 5].find((m) => m * power >= rough) ?? 10) * power);
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
}

const plain = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 });

/** A column with a rounded top that stands flat on the baseline. */
function column(x: number, width: number, height: number): string {
  const top = BASELINE - height;
  const r = Math.min(4, width / 2, height);
  return `M${x},${BASELINE}V${top + r}Q${x},${top} ${x + r},${top}H${x + width - r}Q${x + width},${top} ${x + width},${top + r}V${BASELINE}Z`;
}

/** Money in and out per month as grouped columns, or as a table. */
export function FlowChart({ months, currency }: { months: MonthFlow[]; currency: string }) {
  const [asTable, setAsTable] = useState(false);
  const largest = Math.max(...months.flatMap((m) => [m.received, m.expenses]));
  const range = `${formatMonth(months[0].month)} to ${formatMonth(months[months.length - 1].month)}`;

  return (
    <Panel
      title={`Received and expenses per month, ${currency}`}
      description={range}
      actions={
        largest > 0 && (
          <button type="button" className="crm-btn-secondary" onClick={() => setAsTable((v) => !v)}>
            {asTable ? 'Show as chart' : 'Show as table'}
          </button>
        )
      }
      flush={asTable}
    >
      {largest === 0 ? (
        <p className="py-10 text-center text-sm text-zinc-400">No money was received or spent in these months.</p>
      ) : asTable ? (
        <FlowTable months={months} currency={currency} />
      ) : (
        <Columns months={months} currency={currency} largest={largest} />
      )}
    </Panel>
  );
}

function Columns({ months, currency, largest }: { months: MonthFlow[]; currency: string; largest: Cents }) {
  const box = useRef<HTMLDivElement>(null);
  const slots = useRef<(SVGGElement | null)[]>([]);
  const [width, setWidth] = useState(720);
  const [active, setActive] = useState<number | null>(null);
  // Only one month is in the tab order; the arrow keys move between them.
  const [tabStop, setTabStop] = useState(months.length - 1);

  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, entry.contentRect.width)));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const ticks = axisTicks(largest);
  const top = ticks[ticks.length - 1];
  const tickText = top >= 10_000 ? compact : plain;
  const left = Math.max(...ticks.map((t) => tickText.format(t).length)) * 7 + 10;
  const slot = (width - left) / months.length;
  const bar = Math.min(24, Math.max(2, Math.floor((slot * 0.72 - 2) / 2)));
  const centre = (i: number) => left + slot * (i + 0.5);
  const heightOf = (cents: Cents) => (cents > 0 ? Math.max(2, ((BASELINE - TOP) * cents) / 100 / top) : 0);

  // As many month names as fit, counted from the latest. The year appears where it changes.
  const every = Math.ceil(34 / slot);
  const labelled = months.map((_, i) => i).filter((i) => (months.length - 1 - i) % every === 0);
  const year = (i: number) => months[i].month.slice(0, 4);

  const onKeyDown = (event: KeyboardEvent, i: number) => {
    const last = months.length - 1;
    const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = Math.min(last, Math.max(0, next));
    setTabStop(target);
    slots.current[target]?.focus();
  };

  const shown = active === null ? null : months[active];
  const tooltipLeft = () => {
    if (active === null) return 0;
    const right = centre(active) + slot / 2 + 4;
    const wanted = right + TOOLTIP_WIDTH <= width ? right : centre(active) - slot / 2 - 4 - TOOLTIP_WIDTH;
    return Math.max(0, Math.min(width - TOOLTIP_WIDTH, wanted));
  };

  return (
    <>
      <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-zinc-300">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span aria-hidden className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />
            {s.label}
          </li>
        ))}
      </ul>
      <div ref={box} className="relative">
        <svg
          role="group"
          aria-label="Received and expenses per month. Use the left and right arrow keys to move between months."
          viewBox={`0 0 ${width} ${HEIGHT}`}
          height={HEIGHT}
          className="block w-full"
          onPointerLeave={(event) => event.pointerType === 'mouse' && setActive(null)}
        >
          <g aria-hidden>
            {ticks.map((tick) => {
              const y = BASELINE - ((BASELINE - TOP) * tick) / top;
              return (
                <g key={tick}>
                  <line x1={left} x2={width} y1={y} y2={y} stroke="#fff" strokeOpacity={tick === 0 ? 0.28 : 0.08} />
                  <text x={left - 8} y={y} dy="0.32em" textAnchor="end" className="fill-zinc-400 text-[11px] tabular-nums">
                    {tickText.format(tick)}
                  </text>
                </g>
              );
            })}
            {labelled.map((i, n) => (
              <text key={i} x={centre(i)} y={BASELINE + 18} textAnchor="middle" className="fill-zinc-300 text-[11px]">
                {formatMonth(months[i].month).slice(0, 3)}
                {(n === 0 || year(i) !== year(labelled[n - 1])) && (
                  <tspan x={centre(i)} dy={15} className="fill-zinc-400">
                    {year(i)}
                  </tspan>
                )}
              </text>
            ))}
          </g>

          {months.map((month, i) => (
            <g
              key={month.month}
              ref={(element) => {
                slots.current[i] = element;
              }}
              role="img"
              tabIndex={i === tabStop ? 0 : -1}
              aria-label={`${formatMonth(month.month)}: ${SERIES.map((s) => `${s.label.toLowerCase()} ${formatMoney(month[s.key], currency)}`).join(', ')}`}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onKeyDown={(event) => onKeyDown(event, i)}
            >
              {/* The whole slot reacts, so that months with little or no money can be read too. */}
              <rect
                x={left + slot * i}
                y={TOP}
                width={slot}
                height={BASELINE - TOP}
                rx={4}
                fill="#fff"
                fillOpacity={i === active ? 0.06 : 0}
              />
              {SERIES.map((s, n) => {
                const height = heightOf(month[s.key]);
                if (!height) return null;
                // A gap of 2px between the two columns.
                const x = centre(i) + (n === 0 ? -1 - bar : 1);
                return <path key={s.key} d={column(x, bar, height)} style={{ fill: s.color }} />;
              })}
            </g>
          ))}
        </svg>

        {shown && (
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 z-10 rounded-lg border border-white/15 bg-[#1c1c22] px-3 py-2.5 text-[13px] shadow-2xl"
            style={{ left: tooltipLeft(), width: TOOLTIP_WIDTH }}
          >
            <p className="mb-1.5 text-zinc-300">{formatMonth(shown.month)}</p>
            {SERIES.map((s) => (
              <p key={s.key} className="mt-1 flex items-start gap-2">
                <span className="mt-2 h-0.5 w-3 shrink-0 rounded-full" style={{ background: s.color }} />
                <span>
                  <span className="block font-semibold tabular-nums text-white">{formatMoney(shown[s.key], currency)}</span>
                  <span className="text-xs text-zinc-400">{s.label}</span>
                </span>
              </p>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function FlowTable({ months, currency }: { months: MonthFlow[]; currency: string }) {
  const received = months.reduce((sum, m) => sum + m.received, 0);
  const expenses = months.reduce((sum, m) => sum + m.expenses, 0);
  const row = (label: string, inflow: Cents, outflow: Cents) => (
    <tr key={label}>
      <th scope="row" className="!text-sm !text-zinc-200">
        {label}
      </th>
      {[inflow, outflow, inflow - outflow].map((cents, i) => (
        <td key={i} className="num whitespace-nowrap">
          {formatMoney(cents, currency)}
        </td>
      ))}
    </tr>
  );

  return (
    <TableScroll label="Received and expenses per month">
      <table className="crm-table">
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col" className="num">
              Received
            </th>
            <th scope="col" className="num">
              Expenses
            </th>
            <th scope="col" className="num">
              Net
            </th>
          </tr>
        </thead>
        <tbody>{months.map((m) => row(formatMonth(m.month), m.received, m.expenses))}</tbody>
        <tfoot className="font-semibold">{row('Total', received, expenses)}</tfoot>
      </table>
    </TableScroll>
  );
}
