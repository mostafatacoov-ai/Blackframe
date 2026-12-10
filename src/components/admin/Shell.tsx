'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from '@/components/admin/Link';
import { usePathname } from 'next/navigation';
import {
  Banknote,
  Box,
  ChartLine,
  ExternalLink,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Plus,
  Receipt,
  Search,
  Settings,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { logout } from '@/app/admin/(auth)/actions';
import { AREAS, type Area } from '@/lib/crm/areas';
import type { UserRole } from '@/lib/crm/constants';
import { cn } from '@/lib/cn';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  ownerOnly?: boolean;
  /** Shows how many new requests this area has. */
  counts?: Area;
}

const NAV: { title?: string; items: NavItem[] }[] = [
  {
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/clients', label: 'Clients', icon: Users },
      { href: '/admin/tasks', label: 'Tasks', icon: ListChecks },
    ],
  },
  {
    title: AREAS.web.label,
    items: [
      { href: '/admin/web/requests', label: AREAS.web.requests, icon: Inbox, counts: 'web' },
      { href: '/admin/web/projects', label: AREAS.web.projects, icon: FolderKanban },
    ],
  },
  {
    title: AREAS.printing.label,
    items: [
      { href: '/admin/printing/requests', label: AREAS.printing.requests, icon: Inbox, counts: 'printing' },
      { href: '/admin/printing/projects', label: AREAS.printing.projects, icon: Box },
    ],
  },
  {
    title: 'Finance',
    items: [
      { href: '/admin/finance', label: 'Overview', icon: ChartLine, ownerOnly: true },
      { href: '/admin/finance/invoices', label: 'Invoices', icon: FileText, ownerOnly: true },
      { href: '/admin/finance/payments', label: 'Payments', icon: Banknote, ownerOnly: true },
      { href: '/admin/finance/expenses', label: 'Expenses', icon: Receipt, ownerOnly: true },
    ],
  },
  { items: [{ href: '/admin/settings', label: 'Settings', icon: Settings }] },
];

const CREATE: { href: string; label: string; ownerOnly?: boolean }[] = [
  { href: '/admin/web/requests/new', label: AREAS.web.request },
  { href: '/admin/web/projects/new', label: AREAS.web.project },
  { href: '/admin/printing/requests/new', label: AREAS.printing.request },
  { href: '/admin/printing/projects/new', label: AREAS.printing.project },
  { href: '/admin/clients/new', label: 'Client' },
  { href: '/admin/tasks/new', label: 'Task' },
  { href: '/admin/finance/invoices/new', label: 'Invoice', ownerOnly: true },
  { href: '/admin/finance/payments/new', label: 'Payment', ownerOnly: true },
  { href: '/admin/finance/expenses/new', label: 'Expense', ownerOnly: true },
];

const ALL_HREFS = NAV.flatMap((g) => g.items.map((i) => i.href));

/** The longest matching link wins, so /admin/finance/invoices doesn't also light up Overview. */
const activeHref = (pathname: string) =>
  ALL_HREFS.filter((href) => pathname === href || (href !== '/admin' && pathname.startsWith(`${href}/`))).sort(
    (a, b) => b.length - a.length
  )[0];

interface ShellProps {
  user: { name: string; email: string; role: UserRole };
  newRequests: Record<Area, number>;
  children: ReactNode;
}

export function Shell({ user, newRequests, children }: ShellProps) {
  const pathname = usePathname();
  const current = activeHref(pathname);
  const isOwner = user.role === 'owner';
  const drawer = useRef<HTMLDialogElement>(null);

  // Close the mobile menu after moving to another page.
  useEffect(() => drawer.current?.close(), [pathname]);

  const navigation = (
    <nav aria-label="CRM" className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
      {NAV.map((group, i) => {
        const items = group.items.filter((item) => isOwner || !item.ownerOnly);
        if (!items.length) return null;
        return (
          <div key={group.title ?? i}>
            {group.title && <p className="mb-1.5 px-3 text-xs font-medium text-zinc-400">{group.title}</p>}
            <ul className="space-y-0.5">
              {items.map(({ href, label, icon: Icon, counts }) => {
                const active = href === current;
                const fresh = counts ? newRequests[counts] : 0;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                        active ? 'bg-white/[0.09] text-white' : 'text-zinc-300 hover:bg-white/[0.05] hover:text-white'
                      )}
                    >
                      <Icon aria-hidden className={cn('h-4 w-4', active ? 'text-amber-400' : 'text-zinc-400')} />
                      <span className="flex-1">{label}</span>
                      {fresh > 0 && (
                        <span className="rounded-md bg-amber-500 px-1.5 text-xs font-semibold tabular-nums leading-5 text-black">
                          {fresh}
                          <span className="sr-only"> new</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  const account = (
    <div className="border-t border-[color:var(--crm-line)] p-3">
      <div className="flex items-center gap-2 px-3 py-2">
        <div className="min-w-0 flex-1">
          <p dir="auto" className="truncate text-start text-sm font-medium text-white">
            {user.name}
          </p>
          <p className="truncate text-xs text-zinc-400">{user.email}</p>
        </div>
        <form action={logout}>
          <button type="submit" className="crm-btn-icon" aria-label="Sign out" title="Sign out">
            <LogOut className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );

  const brand = (
    <Link href="/admin" className="flex h-16 items-center gap-3 px-6">
      <Image src="/images/logo.png" alt="" width={380} height={391} className="h-8 w-auto" />
      <span className="font-display text-sm font-semibold text-white">Black Frame CRM</span>
    </Link>
  );

  return (
    <div className="lg:ps-60">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-3 focus:z-[90] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>

      <aside className="crm-no-print fixed inset-y-0 start-0 z-40 hidden w-60 flex-col border-e border-[color:var(--crm-line)] bg-[#0d0d11] lg:flex">
        {brand}
        {navigation}
        {account}
      </aside>

      <dialog
        ref={drawer}
        aria-label="Menu"
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] border-e border-white/10 bg-[#0d0d11] p-0 text-zinc-100 lg:hidden"
        // Also after a link to the same page, which doesn't change the path.
        onClick={(e) => (e.target === e.currentTarget || (e.target as Element).closest('a')) && drawer.current?.close()}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between pe-3">
            {brand}
            <button type="button" className="crm-btn-icon" aria-label="Close menu" onClick={() => drawer.current?.close()}>
              <X className="h-5 w-5" />
            </button>
          </div>
          {navigation}
          {account}
        </div>
      </dialog>

      <header className="crm-no-print sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-[color:var(--crm-line)] bg-[color:var(--crm-bg)] px-4 sm:px-6">
        <button
          type="button"
          className="crm-btn-icon -ms-2 lg:hidden"
          aria-label="Open menu"
          onClick={() => drawer.current?.showModal()}
        >
          <Menu className="h-5 w-5" />
        </button>
        <form role="search" action="/admin/search" className="relative min-w-0 max-w-md flex-1">
          <Search aria-hidden className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-zinc-400" />
          <input
            type="search"
            name="q"
            dir="auto"
            aria-label="Search clients, requests, projects and invoices"
            placeholder="Search"
            className="crm-input ps-9"
          />
        </form>
        <div className="ms-auto flex items-center gap-1">
          <a href="/en" target="_blank" rel="noreferrer" className="crm-btn-ghost hidden sm:inline-flex">
            <ExternalLink aria-hidden className="h-4 w-4" />
            Website
          </a>
          <CreateMenu items={CREATE.filter((c) => isOwner || !c.ownerOnly)} pathname={pathname} />
        </div>
      </header>

      <main id="main" tabIndex={-1} className="mx-auto max-w-[88rem] px-4 py-6 outline-none sm:px-6 lg:py-8">
        {children}
      </main>
    </div>
  );
}

function CreateMenu({ items, pathname }: { items: typeof CREATE; pathname: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button ref={button} type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="crm-btn-secondary">
        <Plus aria-hidden className="h-4 w-4" />
        New
      </button>
      {open && (
        <ul className="absolute end-0 top-full mt-2 w-44 rounded-xl border border-white/15 bg-[#1c1c22] p-1.5 shadow-2xl">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm text-zinc-200 hover:bg-white/[0.08] hover:text-white"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
