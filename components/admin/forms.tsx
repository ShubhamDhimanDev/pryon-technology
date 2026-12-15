"use client";

import { createContext, startTransition, useActionState, useContext, type FormEvent, type ReactNode } from "react";
import type { FormState } from "@/app/admin/actions/auth";
import { Notice } from "./ui";

const Pending = createContext(false);

/** The submit button of an ActionForm: disabled, and relabelled, while the server works. */
export function Submit({ children, busy, className }: { children: ReactNode; busy?: string; className?: string }) {
  const pending = useContext(Pending);
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending && busy ? busy : children}
    </button>
  );
}

/**
 * A form wired to a server action. Submitting through onSubmit (not `action`) keeps what
 * was typed when the server answers with an error.
 */
export function ActionForm({
  action,
  children,
  className,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  /** a function form is for client components only */
  children: ReactNode | ((pending: boolean) => ReactNode);
  className?: string;
}) {
  const [state, send, pending] = useActionState(action, null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(event.currentTarget, submitter);
    startTransition(() => send(data));
  }

  return (
    <form onSubmit={onSubmit} className={className}>
      <Pending value={pending}>{typeof children === "function" ? children(pending) : children}</Pending>
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      {state?.ok && <Notice tone="ok">{state.ok}</Notice>}
    </form>
  );
}

/** Runs a server action after the person confirms. */
export function ConfirmButton({
  action,
  confirm,
  className,
  children,
}: {
  action: () => Promise<void>;
  confirm: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirm)) event.preventDefault();
      }}
    >
      <button type="submit" className={className}>
        {children}
      </button>
    </form>
  );
}
