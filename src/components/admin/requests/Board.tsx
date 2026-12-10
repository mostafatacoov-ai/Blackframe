'use client';

import { useEffect, useOptimistic, useRef, useState, useTransition } from 'react';
import Link from '@/components/admin/Link';
import { REQUEST_STATUSES, findOption, labelOf, type Currency, type RequestStatus } from '@/lib/crm/constants';
import { addTo, formatMoney, moneyEntries, type Cents, type MoneyByCurrency } from '@/lib/crm/money';
import { cn } from '@/lib/cn';
import { setRequestStatus } from '@/app/admin/(crm)/requests/actions';
import { useToast } from '../toast';
import { Badge, toneDot } from '../ui';
import { callAction } from './call-action';
import { ChoiceSelect } from './ChoiceSelect';
import type { FollowUpLabel } from './follow-up';
import { LostDialog } from './LostDialog';

// Dates arrive as finished text: worked out in the browser, they could differ from what the server rendered.

export interface BoardCard {
  id: number;
  name: string;
  company: string | null;
  href: string;
  /** The service, or quantity and size for a print. */
  about: string;
  is24h: boolean;
  hasProject: boolean;
  value: Cents;
  currency: Currency;
  followUp: FollowUpLabel | null;
  age: string;
  received: string;
  /** Milliseconds, for sorting. */
  createdAt: number;
}

export interface BoardColumn {
  status: RequestStatus;
  cards: BoardCard[];
  /** The whole column, which can be more than the cards shown. */
  count: number;
  totals: MoneyByCurrency;
  note?: string;
  listHref: string;
  /** Won and lost: the newest closed request is on top. */
  closed: boolean;
}

interface Move {
  id: number;
  from: RequestStatus;
  to: RequestStatus;
}

function applyMove(columns: BoardColumn[], { id, from, to }: Move): BoardColumn[] {
  const card = columns.find((c) => c.status === from)?.cards.find((c) => c.id === id);
  if (!card) return columns;
  return columns.map((column) => {
    if (column.status === from) {
      return {
        ...column,
        cards: column.cards.filter((c) => c.id !== id),
        count: column.count - 1,
        totals: addTo({ ...column.totals }, card.currency, -card.value),
      };
    }
    if (column.status === to) {
      const cards = [card, ...column.cards];
      // The order the server will use once it has saved the move.
      if (!column.closed) cards.sort((a, b) => Number(b.is24h) - Number(a.is24h) || b.createdAt - a.createdAt);
      return {
        ...column,
        cards,
        count: column.count + 1,
        totals: addTo({ ...column.totals }, card.currency, card.value),
      };
    }
    return column;
  });
}

const moveSelectId = (id: number) => `move-request-${id}`;

export function Board({ columns: stored, convertLabel }: { columns: BoardColumn[]; convertLabel: string }) {
  const toast = useToast();
  const [, start] = useTransition();
  // Shows each move at once. When the server refuses it, the stored columns come back by themselves.
  const [columns, showMove] = useOptimistic(stored, applyMove);
  const [dragged, setDragged] = useState<{ card: BoardCard; from: RequestStatus } | null>(null);
  const [over, setOver] = useState<RequestStatus | null>(null);
  const [losing, setLosing] = useState<{ card: BoardCard; from: RequestStatus; focus: boolean } | null>(null);
  const [announcement, setAnnouncement] = useState('');

  // A card moved with the keyboard takes the focus along to its new column.
  const focusNext = useRef<number | null>(null);
  useEffect(() => {
    if (focusNext.current === null) return;
    document.getElementById(moveSelectId(focusNext.current))?.focus();
    focusNext.current = null;
  }, [columns]);

  const save = (card: BoardCard, from: RequestStatus, to: RequestStatus, lostReason = '') =>
    start(async () => {
      showMove({ id: card.id, from, to });
      const result = await callAction(setRequestStatus, { id: card.id, status: to, from, lostReason });
      if (result.ok) setAnnouncement(`${card.name} moved to ${labelOf(REQUEST_STATUSES, to)}.`);
      else toast(false, `${card.name} was not moved. ${result.message ?? ''}`);
    });

  const move = (card: BoardCard, from: RequestStatus, to: RequestStatus, focus: boolean) => {
    if (from === to) return;
    if (to === 'lost') return setLosing({ card, from, focus });
    if (focus) focusNext.current = card.id;
    save(card, from, to);
  };

  const endDrag = () => {
    setDragged(null);
    setOver(null);
  };

  return (
    <>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      <div
        role="region"
        aria-label="Pipeline"
        tabIndex={0}
        className="relative -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:snap-none"
      >
        {columns.map((column) => {
          const { label, tone } = findOption(REQUEST_STATUSES, column.status);
          const droppable = dragged !== null && dragged.from !== column.status;
          return (
            <section
              key={column.status}
              aria-label={label}
              className={cn(
                'flex min-h-[16rem] w-[82vw] max-w-[19rem] shrink-0 snap-start flex-col rounded-xl border bg-[color:var(--crm-panel)] transition-colors lg:w-auto lg:min-w-[13.25rem] lg:max-w-none lg:flex-1',
                droppable && over === column.status ? 'border-amber-500/70 bg-amber-500/[0.06]' : 'border-[color:var(--crm-line)]'
              )}
              onDragOver={(e) => {
                if (!droppable) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (over !== column.status) setOver(column.status);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver((o) => (o === column.status ? null : o));
              }}
              onDrop={(e) => {
                if (!dragged || !droppable) return;
                e.preventDefault();
                // Not left to dragend: the dragged element is gone by then.
                endDrag();
                move(dragged.card, dragged.from, column.status, false);
              }}
            >
              <header className="border-b border-[color:var(--crm-line)] px-3.5 py-3">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                  <span aria-hidden className={cn('h-1.5 w-1.5 rounded-full', toneDot(tone))} />
                  {label}
                  <span className="font-medium tabular-nums text-zinc-400">
                    {column.count}
                    <span className="sr-only"> requests</span>
                  </span>
                  {column.note && <span className="ms-auto text-xs font-normal text-zinc-400">{column.note}</span>}
                </h2>
                {moneyEntries(column.totals).map(([currency, cents]) => (
                  <p key={currency} className="mt-1 text-[13px] tabular-nums text-zinc-300">
                    {formatMoney(cents, currency, { compact: true })}
                  </p>
                ))}
              </header>

              {column.cards.length === 0 ? (
                <p className="px-3.5 py-4 text-[13px] text-zinc-400">No requests</p>
              ) : (
                <ul className="space-y-2 p-2">
                  {column.cards.map((card) => (
                    <li
                      key={card.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = 'move';
                        // Firefox only starts dragging when there is some data.
                        e.dataTransfer.setData('text/plain', card.name);
                        setDragged({ card, from: column.status });
                      }}
                      onDragEnd={endDrag}
                      className={cn(
                        'rounded-lg border border-white/[0.08] bg-[color:var(--crm-raised)] p-3 text-[13px] text-zinc-300 hover:border-white/20 lg:cursor-grab',
                        dragged?.card.id === card.id && 'opacity-50'
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                        <Link
                          href={card.href}
                          draggable={false}
                          dir="auto"
                          className="min-w-0 break-words text-start text-sm font-medium text-white underline-offset-4 hover:underline"
                        >
                          {card.name}
                        </Link>
                        {card.is24h && <Badge tone="accent">24-hour</Badge>}
                      </div>
                      {card.company && (
                        <p dir="auto" className="break-words text-start text-zinc-400">
                          {card.company}
                        </p>
                      )}
                      <p className="mt-1.5 flex flex-wrap justify-between gap-x-3">
                        <span dir="auto" className="min-w-0 break-words">
                          {card.about}
                        </span>
                        {card.value > 0 && (
                          <span className="tabular-nums text-zinc-100">{formatMoney(card.value, card.currency, { compact: true })}</span>
                        )}
                      </p>
                      {card.followUp && (
                        <p title={card.followUp.title} className={cn('mt-1', card.followUp.overdue && 'text-rose-300')}>
                          Follow-up: {card.followUp.overdue ? card.followUp.text.toLowerCase() : card.followUp.text}
                        </p>
                      )}
                      <p title={card.received} className="mt-1 text-zinc-400">
                        Received {card.age}
                      </p>
                      {column.status === 'won' && !card.hasProject && (
                        <Link href={`${card.href}/convert`} draggable={false} className="crm-link mt-1 inline-block">
                          {convertLabel}
                        </Link>
                      )}
                      <div className="mt-2.5">
                        <ChoiceSelect
                          id={moveSelectId(card.id)}
                          label={`Move ${card.name} to`}
                          value=""
                          placeholder="Move to…"
                          options={REQUEST_STATUSES.filter((s) => s.value !== column.status)}
                          confirmLabel="Move"
                          className="text-[13px] lg:h-8"
                          onChoose={(to, { confirmed }) => move(card, column.status, to as RequestStatus, confirmed)}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {(column.closed || column.count > column.cards.length) && (
                <p className="mt-auto px-3.5 pb-3 pt-1 text-[13px]">
                  <Link href={column.listHref} className="crm-link">
                    View all<span className="sr-only"> in {label}</span>
                  </Link>
                </p>
              )}
            </section>
          );
        })}
      </div>

      {losing && (
        <LostDialog
          name={losing.card.name}
          onClose={() => setLosing(null)}
          onConfirm={(reason) => {
            if (losing.focus) focusNext.current = losing.card.id;
            setLosing(null);
            save(losing.card, losing.from, 'lost', reason);
          }}
        />
      )}
    </>
  );
}
