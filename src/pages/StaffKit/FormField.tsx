import { type ReactNode, useId } from "react";
import { Field, FieldError, FieldGroup, FieldHint, Meta } from "./styles";

export type FieldControlProps = {
  id: string;
  "aria-invalid": boolean;
  "aria-required": boolean;
  "aria-describedby"?: string;
};

type Props = {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: (control: FieldControlProps) => ReactNode;
};

export function FormField({ label, required = false, error, hint, children }: Props) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ");

  return (
    <FieldGroup>
      <Field htmlFor={id}>
        <span>
          {label}
          {required ? <span aria-hidden="true"> *</span> : null}
        </span>
      </Field>
      {children({ id, "aria-invalid": Boolean(error), "aria-required": required, "aria-describedby": describedBy || undefined })}
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
      {hint ? <FieldHint id={hintId}>{hint}</FieldHint> : null}
    </FieldGroup>
  );
}

export function RequiredNote() {
  return <Meta>* campo obrigatório</Meta>;
}
