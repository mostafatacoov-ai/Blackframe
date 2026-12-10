import { USER_ROLES } from '@/lib/crm/constants';
import type { TeamMember } from '@/server/users';
import { Field, Input, Select } from '../form';

export function MemberFields({ member }: { member?: TeamMember }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field name="name" label="Name" required>
        <Input name="name" defaultValue={member?.name} maxLength={120} />
      </Field>
      <Field name="email" label="Email" required hint="They sign in with this address.">
        <Input name="email" type="email" dir="ltr" defaultValue={member?.email} maxLength={190} />
      </Field>
      <Field
        name="role"
        label="Role"
        required
        className="sm:col-span-2"
        hint="Owners see everything, including finance and settings. Team members work with requests, clients, projects and tasks, and don't see invoices, payments or budgets."
      >
        <Select name="role" options={USER_ROLES} defaultValue={member?.role ?? 'staff'} className="sm:w-1/2" />
      </Field>
    </div>
  );
}
