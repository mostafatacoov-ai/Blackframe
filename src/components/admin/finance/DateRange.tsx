import { Input } from '../form';

/** From and to, both days included, for the filters of a list. */
export function DateRange({ from, to }: { from: string; to: string }) {
  return (
    <>
      <label className="flex items-center gap-2 text-[13px] text-zinc-400">
        From
        <Input type="date" name="from" dir="ltr" defaultValue={from} className="w-40" />
      </label>
      <label className="flex items-center gap-2 text-[13px] text-zinc-400">
        To
        <Input type="date" name="to" dir="ltr" defaultValue={to} className="w-40" />
      </label>
    </>
  );
}
