import type { CatalogEntry } from "../../services/admin/catalog";
import { Chip, ChipRow, Field, Meta } from "../StaffKit/styles";

// Click a chip to want it; click again to make it required (*), once more to drop it.
export function RequirementPicker({ label, catalog, wanted, onChange }: {
  label: string;
  catalog: CatalogEntry[];
  wanted: Map<number, boolean>;
  onChange: (next: Map<number, boolean>) => void;
}) {
  function cycle(id: number) {
    const next = new Map(wanted);
    if (!next.has(id)) next.set(id, false);
    else if (next.get(id) === false) next.set(id, true);
    else next.delete(id);
    onChange(next);
  }

  return (
    <Field as="div">
      {label}
      <Meta>Toque para desejar; toque de novo para tornar obrigatória (*, vale o dobro no cálculo de aderência).</Meta>
      <ChipRow>
        {catalog.map((entry) => (
          <Chip key={entry.id} type="button" selected={wanted.has(entry.id)} required={wanted.get(entry.id) === true} aria-pressed={wanted.has(entry.id)} onClick={() => cycle(entry.id)}>
            {entry.title}{wanted.get(entry.id) ? " *" : ""}
          </Chip>
        ))}
        {catalog.length === 0 ? <Meta>Nenhum item no catálogo.</Meta> : null}
      </ChipRow>
    </Field>
  );
}
