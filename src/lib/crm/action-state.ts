/** What a CRM server action returns to the form that called it. */
export interface ActionState {
  ok: boolean;
  /** Shown as a toast. */
  message?: string;
  /** Errors by input name, shown under the inputs. */
  fieldErrors?: Record<string, string>;
  /** Changes on every submission, so the same message can be shown twice. */
  at?: number;
}

export type FormAction = (state: ActionState | null, form: FormData) => Promise<ActionState>;

export const success = (message: string): ActionState => ({ ok: true, message, at: Date.now() });

export const failure = (message: string, fieldErrors?: Record<string, string>): ActionState => ({
  ok: false,
  message,
  fieldErrors,
  at: Date.now(),
});
