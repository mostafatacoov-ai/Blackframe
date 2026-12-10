import 'server-only';
import type { Area } from '@/lib/crm/areas';

/** Condition for the requests or projects of one area. */
export const areaSql = (column: 'r.type' | 'p.type', area: Area) => `${column} ${area === 'printing' ? '=' : '<>'} 'print3d'`;

/** The MoneyArea of an invoice or a payment whose project is joined as `p`. */
export const MONEY_AREA_SQL = "CASE WHEN p.type IS NULL THEN 'none' WHEN p.type = 'print3d' THEN 'printing' ELSE 'web' END";

/** The same for an expense `e`. Resin is for printing, also when it wasn't bought for one order. */
export const EXPENSE_AREA_SQL = `CASE WHEN p.type IS NULL AND e.category = 'materials' THEN 'printing' ELSE ${MONEY_AREA_SQL} END`;
