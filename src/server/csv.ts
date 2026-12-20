import 'server-only';

type Cell = string | number | null | undefined;

const PLAIN_NUMBER = /^-?\d+(\.\d+)?$/;

function cell(value: Cell): string {
  let text = value === null || value === undefined ? '' : String(value);
  if (!PLAIN_NUMBER.test(text)) {
    // Excel runs text that starts with these as formulas, and clients type some of this text. Where Excel
    // expects semicolons between cells, a new cell can also begin inside the text, with quotes or without.
    text = text.replace(/(^|[;\t\r\n])[ "]*(?=[=+\-@|])/g, "$&'").replace(/^(?=[\t\r])/, "'");
  } else if (/^(0\d+|\d{12,})$/.test(text)) {
    // A phone number: Excel would drop the leading zero, or show a long one as 2.01E+11.
    text = `'${text}`;
  }
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** A CSV download that opens correctly in Excel, Arabic included. */
export function csvResponse(filename: string, header: string[], rows: Cell[][]): Response {
  const safeName = filename.replace(/[^A-Za-z0-9._-]/g, '_') || 'export.csv';
  const body = [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
  return new Response(`\uFEFF${body}\r\n`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${safeName}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
