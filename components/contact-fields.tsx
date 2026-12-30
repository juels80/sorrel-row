import type { ContactErrors } from "@/lib/contact";

export function ContactFields({ errors }: { errors: ContactErrors }) {
  return (
    <div className="pair">
      <Field name="name" label="Name" autoComplete="name" error={errors.name} />
      <Field name="phone" label="Phone" type="tel" autoComplete="tel" error={errors.phone} />
    </div>
  );
}

/** A labelled text box that can show what's wrong with it. */
export function Field({ name, label, error, ...input }: { name: string; label: string; error?: string } & React.ComponentProps<"input">) {
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <input
        maxLength={80}
        {...input}
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
      />
      {error && <p id={`${name}-error`} className="error">{error}</p>}
    </div>
  );
}
