import type { ReactNode } from 'react';

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer noopener" className="crm-link">
      {children}
    </a>
  );
}

const Name = ({ children }: { children: ReactNode }) => <strong className="font-medium text-white">{children}</strong>;

/** How to get the details that Meta's WhatsApp Cloud API needs, for someone who isn't a developer. */
export function MetaSteps({ open }: { open: boolean }) {
  return (
    <details open={open} className="rounded-lg border border-white/10 bg-white/[0.02]">
      <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-white">How to connect, step by step</summary>
      <div className="space-y-4 border-t border-white/10 px-4 py-4 text-sm leading-relaxed text-zinc-300">
        <ol className="list-decimal space-y-3 ps-5 marker:text-zinc-400">
          <li>
            Open <Out href="https://developers.facebook.com/apps">developers.facebook.com/apps</Out>, choose <Name>Create app</Name> and
            pick <Name>Connect with customers through WhatsApp</Name>.
          </li>
          <li>
            In the new app, open <Name>API Setup</Name> under WhatsApp. Copy the <Name>Phone number ID</Name> and the{' '}
            <Name>WhatsApp Business account ID</Name> into the form below. Under <Name>To</Name>, add the phone that should receive the
            alerts. They come from Meta&apos;s test number or from another number you add there. The sender can&apos;t be the number that
            receives them.
          </li>
          <li>
            The token on that page stops working within hours. For a permanent one, open{' '}
            <Out href="https://business.facebook.com/settings">business.facebook.com</Out> and go to <Name>Settings</Name>, then{' '}
            <Name>System users</Name>. Create a system user and give it the app and the WhatsApp account with full control. Then generate a
            token that never expires, with the permissions <code className="break-all text-zinc-100">whatsapp_business_messaging</code> and{' '}
            <code className="break-all text-zinc-100">whatsapp_business_management</code>.
          </li>
          <li>
            Paste everything below and save. Then create the message template, wait until Meta approves it (usually minutes, up to 24 hours)
            and send a test alert.
          </li>
        </ol>
        <p>
          <Name>You don&apos;t have to wait for the approval.</Name> Send any message from your phone to the sender number: for the next 24
          hours, alerts already reach you.
        </p>
        <p>
          <Name>What it costs.</Name> Once you use your own number as the sender, Meta charges for each delivered message.
        </p>
      </div>
    </details>
  );
}
