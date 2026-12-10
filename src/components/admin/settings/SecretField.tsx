import type { ReactNode } from 'react';
import { Checkbox, Field, Input } from '../form';

/** A password or token that is stored but never shown again. Empty keeps the saved one. */
export function SecretField({
  name,
  label,
  saved,
  hint,
  removeLabel,
}: {
  name: string;
  label: string;
  saved: boolean;
  hint: ReactNode;
  removeLabel: string;
}) {
  return (
    <>
      <Field name={name} label={label} hint={saved ? 'Saved. Leave empty to keep it.' : hint}>
        <Input
          name={name}
          type="password"
          dir="ltr"
          // Keeps browsers and password managers from filling in the CRM password.
          autoComplete="new-password"
          data-1p-ignore
          data-lpignore="true"
          data-bwignore
        />
      </Field>
      {saved && <Checkbox name={`${name}Remove`} label={removeLabel} className="mt-2.5" />}
    </>
  );
}
