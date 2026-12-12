import type { InputHTMLAttributes, SelectHTMLAttributes, ReactNode } from 'react';

interface FieldMeta {
  label: string;
  error?: string;
  hint?: string;
}

interface FormFieldProps extends FieldMeta {
  htmlFor: string;
  children?: ReactNode;
}

export function FormField({ label, htmlFor, error, hint, children }: FormFieldProps) {
  return (
    <div className="form-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {hint ? <span className="hint">{hint}</span> : null}
      {error ? <span className="error">{error}</span> : null}
    </div>
  );
}

type TextInputProps = FieldMeta &
  InputHTMLAttributes<HTMLInputElement> & {
    id: string;
  };

export function TextInput({ label, error, hint, id, ...rest }: TextInputProps) {
  return (
    <FormField label={label} htmlFor={id} error={error} hint={hint}>
      <input id={id} {...rest} />
    </FormField>
  );
}

type TextSelectProps = FieldMeta &
  SelectHTMLAttributes<HTMLSelectElement> & {
    id: string;
    children?: ReactNode;
  };

export function TextSelect({
  label,
  error,
  hint,
  id,
  children,
  ...rest
}: TextSelectProps) {
  return (
    <FormField label={label} htmlFor={id} error={error} hint={hint}>
      <select id={id} {...rest}>
        {children}
      </select>
    </FormField>
  );
}
