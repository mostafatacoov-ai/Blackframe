import { PRINT_FIELDS, type PrintField } from '@/lib/crm/print';
import { Field, Input } from '../form';
import { Panel } from '../ui';

export const PRINT_PLACEHOLDERS: Partial<Record<PrintField, string>> = {
  print_file: 'Link to the STL, OBJ or STEP file',
  print_quantity: '3',
  print_size: '120 x 80 x 45 mm',
  print_color: 'Grey',
  print_finish: 'Supports removed, sanded, primed',
  print_volume: '180 ml',
  print_time: '6 hours',
};

/** The job ticket, for forms that create or edit a print order. */
export function PrintFields({ values }: { values: Partial<Record<string, string | null>> }) {
  return (
    <Panel title="Print details" description="What has to be printed, and how.">
      <div className="grid gap-4 sm:grid-cols-2">
        {PRINT_FIELDS.map(({ name, label, max }) => (
          <Field key={name} name={name} label={label} className={name === 'print_file' ? 'sm:col-span-2' : undefined}>
            <Input name={name} maxLength={max} dir="auto" defaultValue={values[name] ?? ''} placeholder={PRINT_PLACEHOLDERS[name]} />
          </Field>
        ))}
      </div>
    </Panel>
  );
}
