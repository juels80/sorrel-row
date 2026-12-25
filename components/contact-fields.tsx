import type { ContactErrors } from "@/lib/contact";

export function ContactFields({ errors }: { errors: ContactErrors }) {
  return (
    <div className="pair">
      <Field name="name" label="Name" autoComplete="name" error={errors.name} />
      <Field name="phone" label="Phone" type="tel" autoComplete="tel" error={errors.phone} />
    </div>
  );
}

function Field({ name, label, error, ...input }: { name: string; label: string; error?: string } & React.ComponentProps<"input">) {
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <input
        {...input}
        id={name}
        name={name}
        maxLength={80}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
      />
      {error && <p id={`${name}-error`} className="error">{error}</p>}
    </div>
  );
}
