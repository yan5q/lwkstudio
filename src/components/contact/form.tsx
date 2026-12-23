/* eslint-disable react-refresh/only-export-components -- shared helpers live next to their components on purpose */
/**
 * Form parts for the contact, booking, inquiry and client-zone forms (brand manual 04.10/04.12):
 * square inputs with 1px lines, labels in Funnel Sans 500, errors in accent text,
 * inline validation (checked when you leave a field, re-checked as you fix it), 48px targets.
 */
import { useCallback, useRef, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import type { Lang } from "@/lib/contract";

export const inputClass =
  "block w-full min-h-12 border border-input-border bg-card px-4 text-base text-foreground placeholder:text-muted-foreground/80 " +
  "transition-[border-color,box-shadow] duration-150 ease-[var(--ease-out)] " +
  "focus:border-foreground focus:outline-none focus:shadow-[inset_0_0_0_1px_var(--fg)] " +
  "aria-[invalid=true]:border-accent-text aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--accent-text)] " +
  "disabled:opacity-60";
export const textareaClass = `${inputClass} py-3 leading-[1.5] resize-y min-h-28`;
export const labelClass = "mb-2 flex items-baseline justify-between gap-3 text-[15px] font-medium text-foreground";

/* ------------------------------------------------------------ validation */

export type Rule<V> = (value: string, all: V) => string | null;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const msgs = {
  cs: {
    nameMissing: "Napište prosím, jak vám máme říkat.",
    emailMissing: "Bez e-mailu se vám neozveme.",
    emailBad: "Tohle nevypadá jako e-mail. Chybí zavináč nebo tečka?",
    phoneBad: "Číslo má mít aspoň 9 číslic.",
    phoneForCall: "Na hovor potřebujeme vaše číslo.",
    optional: "nepovinné",
  },
  en: {
    nameMissing: "Please tell us what to call you.",
    emailMissing: "We need an email to reply to.",
    emailBad: "That doesn't look like an email. Missing an @ or a dot?",
    phoneBad: "The number should have at least 9 digits.",
    phoneForCall: "We need your number for the call.",
    optional: "optional",
  },
} satisfies Record<Lang, Record<string, string>>;

export const rules = {
  name: (lang: Lang) => (v: string) => (v.trim().length < 2 ? msgs[lang].nameMissing : null),
  email: (lang: Lang) => (v: string) =>
    !v.trim() ? msgs[lang].emailMissing : !EMAIL.test(v.trim()) ? msgs[lang].emailBad : null,
  phone: (lang: Lang, required = false, missing?: string) => (v: string) => {
    const digits = v.replace(/\D/g, "").length;
    if (!v.trim()) return required ? missing ?? msgs[lang].phoneForCall : null;
    return digits < 9 ? msgs[lang].phoneBad : null;
  },
};

/**
 * Tiny form state: errors appear when a field is left (blur) or on submit, and
 * disappear as soon as the value is fixed. `check()` validates everything and focuses
 * the first field that needs attention.
 */
export function useForm<V extends Record<string, string>>(initial: V, validators: Partial<{ [K in keyof V]: Rule<V> }>, idPrefix: string) {
  const [values, setValues] = useState<V>(initial);
  const [shown, setShown] = useState<Partial<Record<keyof V, boolean>>>({});
  const refs = useRef<Partial<Record<keyof V, HTMLElement | null>>>({});

  const errorOf = useCallback(
    (key: keyof V, vals: V = values) => validators[key]?.(vals[key], vals) ?? null,
    [validators, values],
  );

  const set = (key: keyof V, value: string) => setValues((v) => ({ ...v, [key]: value }));

  const field = (key: keyof V) => {
    const err = shown[key] ? errorOf(key) : null;
    const id = `${idPrefix}-${String(key)}`;
    return {
      id,
      name: String(key),
      value: values[key],
      ref: (el: HTMLElement | null) => {
        refs.current[key] = el;
      },
      onChange: (e: { target: { value: string } }) => set(key, e.target.value),
      onBlur: () => {
        if (values[key].trim() || shown[key]) setShown((s) => ({ ...s, [key]: true }));
      },
      "aria-invalid": err ? true : undefined,
      "aria-describedby": err ? `${id}-err` : undefined,
      error: err,
    };
  };

  /** Validate all; returns true when the form can be sent. */
  const check = () => {
    const keys = Object.keys(validators) as (keyof V)[];
    const bad = keys.filter((k) => errorOf(k));
    setShown((s) => ({ ...s, ...Object.fromEntries(keys.map((k) => [k, true])) }));
    if (bad.length) refs.current[bad[0]]?.focus();
    return bad.length === 0;
  };

  const reset = (next: V = initial) => {
    setValues(next);
    setShown({});
  };

  return { values, set, field, check, reset };
}

/* ---------------------------------------------------------------- fields */

type FieldProps = ReturnType<ReturnType<typeof useForm>["field"]>;

export function Field({
  label,
  optional,
  hint,
  f,
  lang,
  className = "",
  ...input
}: {
  label: ReactNode;
  optional?: boolean;
  hint?: ReactNode;
  f: FieldProps;
  lang: Lang;
  className?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "onBlur" | "id" | "name">) {
  const { error, ref, ...props } = f;
  return (
    <div className={className}>
      <label htmlFor={f.id} className={labelClass}>
        <span>
          {label}
          {optional && <span className="font-normal"> ({msgs[lang].optional})</span>}
        </span>
      </label>
      <input {...input} {...props} ref={ref} className={inputClass} />
      <FieldError id={`${f.id}-err`} error={error} hint={hint} />
    </div>
  );
}

export function AreaField({
  label,
  optional,
  hint,
  f,
  lang,
  className = "",
  ...input
}: {
  label: ReactNode;
  optional?: boolean;
  hint?: ReactNode;
  f: FieldProps;
  lang: Lang;
  className?: string;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange" | "onBlur" | "id" | "name">) {
  const { error, ref, ...props } = f;
  return (
    <div className={className}>
      <label htmlFor={f.id} className={labelClass}>
        <span>
          {label}
          {optional && <span className="font-normal"> ({msgs[lang].optional})</span>}
        </span>
      </label>
      <textarea {...input} {...props} ref={ref} className={textareaClass} />
      <FieldError id={`${f.id}-err`} error={error} hint={hint} />
    </div>
  );
}

/** Error text in accent text; the hint takes the same line when there is no error, so nothing jumps. */
export function FieldError({ id, error, hint }: { id: string; error: string | null; hint?: ReactNode }) {
  if (error) {
    return (
      <p id={id} className="mt-2 flex items-start gap-2 text-sm text-accent-text" role="alert">
        <span aria-hidden="true" className="mt-[7px] inline-block h-1.5 w-1.5 shrink-0 bg-accent-text" />
        {error}
      </p>
    );
  }
  return hint ? <p className="mt-2 text-sm">{hint}</p> : null;
}

/** Hidden field only bots fill in. People never see it, screen readers skip it. */
export function Honeypot({ id, value, onChange, label }: { id: string; value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
      <label htmlFor={id}>{label}</label>
      <input id={id} name="website" type="text" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

/** Calm notice for a failed send or a failed load, with a way out. */
export function Notice({ children, tone = "error" }: { children: ReactNode; tone?: "error" | "info" }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`border-l-2 bg-card px-4 py-3 text-[15px] leading-[1.5] ${tone === "error" ? "border-accent-text" : "border-line"}`}
    >
      {children}
    </div>
  );
}

/** Square radio cell (channel, person, wizard choices). Keyboard: arrows move inside the group. */
export function RadioCell({
  name,
  checked,
  onChange,
  children,
  className = "",
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label
      className={`press relative flex min-h-12 cursor-pointer items-center gap-3 border px-4 py-2 text-[15px] font-medium transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-foreground ${
        checked ? "border-foreground bg-foreground text-background" : "border-input-border bg-card text-foreground hover-line"
      } ${className}`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  );
}

/** Shared CSS that the primitives above rely on (kept local so shared files stay untouched). */
export function FormStyles() {
  return (
    <style>{`
      /* headings that receive focus programmatically (step changes, success) need no ring */
      .no-ring:focus, .no-ring:focus-visible { outline: none; }
      .press { transition-property: transform, background-color, border-color, color; }
      .press:active { transform: scale(.97); }
      @media (hover: hover) and (pointer: fine) {
        .hover-line:hover { border-color: var(--fg); }
      }
      @media (prefers-reduced-motion: reduce) {
        .press:active { transform: none; }
      }
      @keyframes lwk-fade-up { from { opacity: 0; transform: translateY(6px) scale(.98); } }
      @keyframes lwk-fade { from { opacity: 0; } }
      .enter { animation: lwk-fade-up 220ms var(--ease-out) both; }
      @media (prefers-reduced-motion: reduce) { .enter { animation: lwk-fade 160ms linear both; } }
    `}</style>
  );
}
