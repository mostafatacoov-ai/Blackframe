// Vocabulary shared by the CRM's database layer, forms and screens.
// Values are stored in the database: add new ones freely, but don't rename existing ones.

export const CRM_TIME_ZONE = 'Africa/Cairo';

export type Tone = 'neutral' | 'info' | 'accent' | 'violet' | 'success' | 'warning' | 'danger';

export interface Option<V extends string = string> {
  value: V;
  label: string;
  tone: Tone;
}

const define = <V extends string>(options: Option<V>[]) => options;

/* ---------------------------------------------------------------- Money */

export const CURRENCIES = ['EGP', 'SAR', 'USD', 'AED', 'EUR'] as const;
export type Currency = (typeof CURRENCIES)[number];
export const isCurrency = (v: unknown): v is Currency => (CURRENCIES as readonly unknown[]).includes(v);

/* ---------------------------------------------------------------- People */

export const USER_ROLES = define([
  { value: 'owner', label: 'Admin', tone: 'accent' },
  { value: 'manager', label: 'Manager', tone: 'violet' },
  { value: 'hr', label: 'HR', tone: 'info' },
  { value: 'sales', label: 'Sales', tone: 'success' },
  { value: 'finance', label: 'Finance', tone: 'warning' },
  { value: 'staff', label: 'Employee', tone: 'neutral' },
]);
export type UserRole = 'owner' | 'manager' | 'hr' | 'sales' | 'finance' | 'staff';

/* ---------------------------------------------------------------- HR */

export const DEPARTMENTS = define([
  { value: 'management', label: 'Management', tone: 'accent' },
  { value: 'engineering', label: 'Engineering', tone: 'info' },
  { value: 'design', label: 'Design', tone: 'violet' },
  { value: 'printing', label: '3D Printing', tone: 'accent' },
  { value: 'sales', label: 'Sales & Marketing', tone: 'success' },
  { value: 'operations', label: 'Operations', tone: 'neutral' },
  { value: 'finance', label: 'Finance', tone: 'warning' },
  { value: 'hr', label: 'HR', tone: 'info' },
  { value: 'other', label: 'Other', tone: 'neutral' },
]);
export type Department = 'management' | 'engineering' | 'design' | 'printing' | 'sales' | 'operations' | 'finance' | 'hr' | 'other';

export const EMPLOYMENT_TYPES = define([
  { value: 'full_time', label: 'Full-time', tone: 'info' },
  { value: 'part_time', label: 'Part-time', tone: 'violet' },
  { value: 'freelance', label: 'Freelance', tone: 'accent' },
  { value: 'intern', label: 'Intern', tone: 'neutral' },
]);
export type EmploymentType = 'full_time' | 'part_time' | 'freelance' | 'intern';

export const EMPLOYEE_STATUSES = define([
  { value: 'active', label: 'Active', tone: 'success' },
  { value: 'probation', label: 'Probation', tone: 'info' },
  { value: 'on_leave', label: 'On leave', tone: 'warning' },
  { value: 'resigned', label: 'Resigned', tone: 'neutral' },
  { value: 'terminated', label: 'Terminated', tone: 'danger' },
]);
export type EmployeeStatus = 'active' | 'probation' | 'on_leave' | 'resigned' | 'terminated';

export const ATTENDANCE_STATUSES = define([
  { value: 'present', label: 'Present', tone: 'success' },
  { value: 'remote', label: 'Remote', tone: 'info' },
  { value: 'late', label: 'Late', tone: 'warning' },
  { value: 'half_day', label: 'Half day', tone: 'violet' },
  { value: 'on_leave', label: 'On leave', tone: 'accent' },
  { value: 'absent', label: 'Absent', tone: 'danger' },
]);
export type AttendanceStatus = 'present' | 'remote' | 'late' | 'half_day' | 'on_leave' | 'absent';

export const LEAVE_KINDS = define([
  { value: 'annual', label: 'Annual leave', tone: 'info' },
  { value: 'sick', label: 'Sick leave', tone: 'warning' },
  { value: 'casual', label: 'Casual leave', tone: 'violet' },
  { value: 'unpaid', label: 'Unpaid leave', tone: 'neutral' },
  { value: 'other', label: 'Other', tone: 'neutral' },
]);
export type LeaveKind = 'annual' | 'sick' | 'casual' | 'unpaid' | 'other';

export const LEAVE_STATUSES = define([
  { value: 'pending', label: 'Pending', tone: 'warning' },
  { value: 'approved', label: 'Approved', tone: 'success' },
  { value: 'rejected', label: 'Rejected', tone: 'danger' },
  { value: 'cancelled', label: 'Cancelled', tone: 'neutral' },
]);
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

/* ---------------------------------------------------------------- Services (shared by requests and projects) */

export const SERVICE_TYPES = define([
  { value: 'website', label: 'Website', tone: 'info' },
  { value: 'ecommerce', label: 'Online store', tone: 'info' },
  { value: 'webapp', label: 'Web application', tone: 'violet' },
  { value: 'mobile', label: 'Mobile app', tone: 'violet' },
  { value: 'uiux', label: 'UI/UX design', tone: 'neutral' },
  { value: 'print3d', label: '3D printing', tone: 'accent' },
  { value: 'other', label: 'Other', tone: 'neutral' },
]);
export type ServiceType = 'website' | 'ecommerce' | 'webapp' | 'mobile' | 'uiux' | 'print3d' | 'other';

/* ---------------------------------------------------------------- Requests (leads) */

export const REQUEST_STATUSES = define([
  { value: 'new', label: 'New', tone: 'accent' },
  { value: 'contacted', label: 'Contacted', tone: 'info' },
  { value: 'qualified', label: 'Qualified', tone: 'violet' },
  { value: 'proposal', label: 'Proposal sent', tone: 'warning' },
  { value: 'won', label: 'Won', tone: 'success' },
  { value: 'lost', label: 'Lost', tone: 'danger' },
]);
export type RequestStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost';
export const OPEN_REQUEST_STATUSES: RequestStatus[] = ['new', 'contacted', 'qualified', 'proposal'];

export const REQUEST_SOURCES = define([
  { value: 'website', label: 'Website form', tone: 'info' },
  { value: 'offer24', label: '24-hour offer', tone: 'accent' },
  { value: 'whatsapp', label: 'WhatsApp', tone: 'success' },
  { value: 'phone', label: 'Phone call', tone: 'neutral' },
  { value: 'email', label: 'Email', tone: 'neutral' },
  { value: 'referral', label: 'Referral', tone: 'violet' },
  { value: 'social', label: 'Social media', tone: 'neutral' },
  { value: 'other', label: 'Other', tone: 'neutral' },
]);
export type RequestSource =
  | 'website'
  | 'offer24'
  | 'whatsapp'
  | 'phone'
  | 'email'
  | 'referral'
  | 'social'
  | 'other';

export const PRIORITIES = define([
  { value: 'low', label: 'Low', tone: 'neutral' },
  { value: 'normal', label: 'Normal', tone: 'neutral' },
  { value: 'high', label: 'High', tone: 'warning' },
  { value: 'urgent', label: 'Urgent', tone: 'danger' },
]);
export type Priority = 'low' | 'normal' | 'high' | 'urgent';

/* ---------------------------------------------------------------- Clients */

export const CLIENT_STATUSES = define([
  { value: 'active', label: 'Active', tone: 'success' },
  { value: 'prospect', label: 'Prospect', tone: 'info' },
  { value: 'inactive', label: 'Inactive', tone: 'neutral' },
]);
export type ClientStatus = 'active' | 'prospect' | 'inactive';

/* ---------------------------------------------------------------- Projects and tasks */

export const PROJECT_STATUSES = define<ProjectStatus>([
  { value: 'planning', label: 'Planning', tone: 'neutral' },
  { value: 'in_progress', label: 'In progress', tone: 'info' },
  { value: 'review', label: 'In review', tone: 'violet' },
  { value: 'on_hold', label: 'On hold', tone: 'warning' },
  { value: 'completed', label: 'Completed', tone: 'success' },
  { value: 'cancelled', label: 'Cancelled', tone: 'danger' },
]);
/** The same column for print orders, which go through other stages. Use statusesIn() from areas.ts to get the right list. */
export const PRINT_STATUSES = define<ProjectStatus>([
  { value: 'planning', label: 'File check', tone: 'neutral' },
  { value: 'in_progress', label: 'Printing', tone: 'info' },
  { value: 'curing', label: 'Washing and curing', tone: 'violet' },
  { value: 'review', label: 'Finishing', tone: 'violet' },
  { value: 'ready', label: 'Ready to hand over', tone: 'accent' },
  { value: 'on_hold', label: 'On hold', tone: 'warning' },
  { value: 'completed', label: 'Delivered', tone: 'success' },
  { value: 'cancelled', label: 'Cancelled', tone: 'danger' },
]);
export type ProjectStatus = 'planning' | 'in_progress' | 'curing' | 'review' | 'ready' | 'on_hold' | 'completed' | 'cancelled';
export const OPEN_PROJECT_STATUSES: ProjectStatus[] = ['planning', 'in_progress', 'curing', 'review', 'ready', 'on_hold'];

export const TASK_STATUSES = define([
  { value: 'todo', label: 'To do', tone: 'neutral' },
  { value: 'doing', label: 'In progress', tone: 'info' },
  { value: 'done', label: 'Done', tone: 'success' },
]);
export type TaskStatus = 'todo' | 'doing' | 'done';

/* ---------------------------------------------------------------- Finance */

/** What is stored on an invoice. Paid and overdue are worked out from payments and dates. */
export type InvoiceState = 'draft' | 'sent' | 'void';

/** What people see. See INVOICES_SQL in src/server/finance.ts. */
export const INVOICE_STATUSES = define([
  { value: 'draft', label: 'Draft', tone: 'neutral' },
  { value: 'sent', label: 'Awaiting payment', tone: 'info' },
  { value: 'partial', label: 'Partly paid', tone: 'warning' },
  { value: 'overdue', label: 'Overdue', tone: 'danger' },
  { value: 'paid', label: 'Paid', tone: 'success' },
  { value: 'void', label: 'Void', tone: 'neutral' },
]);
export type InvoiceStatus = 'draft' | 'sent' | 'partial' | 'overdue' | 'paid' | 'void';

export const PAYMENT_METHODS = define([
  { value: 'bank', label: 'Bank transfer', tone: 'neutral' },
  { value: 'cash', label: 'Cash', tone: 'neutral' },
  { value: 'instapay', label: 'InstaPay', tone: 'neutral' },
  { value: 'wallet', label: 'Mobile wallet', tone: 'neutral' },
  { value: 'card', label: 'Card', tone: 'neutral' },
  { value: 'cheque', label: 'Cheque', tone: 'neutral' },
  { value: 'other', label: 'Other', tone: 'neutral' },
]);
export type PaymentMethod = 'bank' | 'cash' | 'instapay' | 'wallet' | 'card' | 'cheque' | 'other';

export const EXPENSE_CATEGORIES = define([
  { value: 'hosting', label: 'Hosting and domains', tone: 'neutral' },
  { value: 'software', label: 'Software and subscriptions', tone: 'neutral' },
  { value: 'materials', label: 'Resin and print materials', tone: 'neutral' },
  { value: 'equipment', label: 'Equipment', tone: 'neutral' },
  { value: 'freelancers', label: 'Freelancers', tone: 'neutral' },
  { value: 'salaries', label: 'Salaries', tone: 'neutral' },
  { value: 'marketing', label: 'Marketing', tone: 'neutral' },
  { value: 'office', label: 'Office and utilities', tone: 'neutral' },
  { value: 'travel', label: 'Travel and delivery', tone: 'neutral' },
  { value: 'taxes', label: 'Taxes and fees', tone: 'neutral' },
  { value: 'other', label: 'Other', tone: 'neutral' },
]);
export type ExpenseCategory =
  | 'hosting'
  | 'software'
  | 'materials'
  | 'equipment'
  | 'freelancers'
  | 'salaries'
  | 'marketing'
  | 'office'
  | 'travel'
  | 'taxes'
  | 'other';

/* ---------------------------------------------------------------- Timeline */

/** Kinds a person can log by hand. 'system' entries are written by the CRM itself. */
export const ACTIVITY_KINDS = define([
  { value: 'note', label: 'Note', tone: 'neutral' },
  { value: 'whatsapp', label: 'WhatsApp', tone: 'success' },
  { value: 'call', label: 'Call', tone: 'info' },
  { value: 'email', label: 'Email', tone: 'violet' },
  { value: 'meeting', label: 'Meeting', tone: 'warning' },
]);
export type ActivityKind = 'note' | 'whatsapp' | 'call' | 'email' | 'meeting' | 'system';
export type ActivityEntity = 'request' | 'client' | 'project' | 'invoice';

/* ---------------------------------------------------------------- Helpers */

const FALLBACK: Option = { value: '', label: 'Unknown', tone: 'neutral' };

export const findOption = (options: Option[], value: string | null | undefined): Option =>
  options.find((o) => o.value === value) ?? (value ? { value, label: value, tone: 'neutral' } : FALLBACK);

export const labelOf = (options: Option[], value: string | null | undefined) => findOption(options, value).label;

export const isOneOf = <V extends string>(options: Option<V>[], value: unknown): value is V =>
  options.some((o) => o.value === value);

/** Human reference shown to staff and in WhatsApp alerts, for example R-0042. */
export const requestRef = (id: number) => `R-${String(id).padStart(4, '0')}`;
export const projectRef = (id: number) => `P-${String(id).padStart(4, '0')}`;
export const employeeRef = (id: number) => `E-${String(id).padStart(4, '0')}`;
