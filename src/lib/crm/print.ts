/** The job ticket of a print order: column in `projects`, label and longest value. All are optional. */
export const PRINT_FIELDS = [
  { name: 'print_file', label: 'File link', max: 500 },
  { name: 'print_quantity', label: 'Quantity', max: 60 },
  { name: 'print_size', label: 'Size', max: 160 },
  { name: 'print_resin', label: 'Resin', max: 120 },
  { name: 'print_color', label: 'Colour', max: 60 },
  { name: 'print_finish', label: 'Finish', max: 160 },
  { name: 'print_volume', label: 'Resin needed', max: 40 },
  { name: 'print_time', label: 'Print time', max: 40 },
] as const;

export type PrintField = (typeof PRINT_FIELDS)[number]['name'];
export type PrintTicket = Record<PrintField, string | null>;

export const EMPTY_TICKET = Object.fromEntries(PRINT_FIELDS.map((f) => [f.name, null])) as PrintTicket;

/** What a client is asked on the website. A request keeps these under their labels, in `extra`. */
export const REQUEST_PRINT_FIELDS = PRINT_FIELDS.slice(0, 3);

/** "Qty 3 · 12 x 8 cm", for lists. */
export const printSummary = (quantity: string | null | undefined, size: string | null | undefined) =>
  [quantity && `Qty ${quantity}`, size].filter(Boolean).join(' · ');

/** The same from the answers stored with a request. */
export const requestPrintSummary = (extra: Record<string, string>) => printSummary(extra.Quantity, extra.Size);
