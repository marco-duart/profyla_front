import { type ReactNode, useId } from "react";
import { Field, FieldError, FieldGroup, FieldHint, Meta } from "./styles";

export type FieldControlProps = {
  id: string;
  "aria-invalid": boolean;
  "aria-required": boolean;
  "aria-describedby"?: string;
};

export type GroupControlProps = {
  role: "group";
  "aria-labelledby": string;
  "aria-describedby"?: string;
};

type NotesProps = { error?: string; hint?: ReactNode };
type Props = NotesProps & { label: string; required?: boolean };

function useNotes({ error, hint }: NotesProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
  const notes = (
    <>
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
      {hint ? <FieldHint id={hintId}>{hint}</FieldHint> : null}
    </>
  );
  return { id, describedBy, notes };
}

const labelText = (label: string, required: boolean) => (
  <span>
    {label}
    {required ? <span aria-hidden="true"> *</span> : null}
  </span>
);

export function FormField({ label, required = false, error, hint, children }: Props & { children: (control: FieldControlProps) => ReactNode }) {
  const { id, describedBy, notes } = useNotes({ error, hint });

  return (
    <FieldGroup>
      <Field htmlFor={id}>{labelText(label, required)}</Field>
      {children({ id, "aria-invalid": Boolean(error), "aria-required": required, "aria-describedby": describedBy })}
      {notes}
    </FieldGroup>
  );
}

/** Para escolhas feitas com botões, que não têm um único input para o rótulo apontar. */
export function FormGroup({ label, required = false, error, hint, children }: Props & { children: (control: GroupControlProps) => ReactNode }) {
  const { id, describedBy, notes } = useNotes({ error, hint });

  return (
    <FieldGroup>
      <Field as="span" id={id}>{labelText(label, required)}</Field>
      {children({ role: "group", "aria-labelledby": id, "aria-describedby": describedBy })}
      {notes}
    </FieldGroup>
  );
}

export function RequiredNote() {
  return <Meta>* campo obrigatório</Meta>;
}
