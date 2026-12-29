import { LevelBar } from "../../components/LevelBar";
import type { AdminInDepthDisc } from "../../services/admin/in-depth-disc/dto";
import { Meta, PanelTitle } from "../StaffKit/styles";
import { Block, Card, Cards } from "./styles";

// Todo texto vem da API e é mostrado como texto puro (o React escapa), nunca como HTML.
function TextContent({ paragraphs, items }: AdminInDepthDisc.Block) {
  return (
    <>
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
      {items.length > 0 ? (
        <ul>
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

export function SectionBlock({ id, section }: { id: string; section: AdminInDepthDisc.Section }) {
  return (
    <Block id={id}>
      <PanelTitle as="h2">{section.title}</PanelTitle>
      <TextContent paragraphs={section.paragraphs} items={section.items} />
      {section.subsections.map((subsection, index) => (
        <Card key={index}>
          <h3>{subsection.title}</h3>
          <TextContent paragraphs={subsection.paragraphs} items={subsection.items} />
        </Card>
      ))}
    </Block>
  );
}

export function FactorsBlock({ id, factors }: { id: string; factors: AdminInDepthDisc.Factor[] }) {
  return (
    <Block id={id}>
      <PanelTitle as="h2">Fatores</PanelTitle>
      <Cards>
        {factors.map((factor) => (
          <Card key={factor.key}>
            <h3>{factor.name}</h3>
            <Meta>{factor.summary}</Meta>
            <strong>{factor.level_label}</strong>
            <LevelBar step={factor.step} label={`${factor.name}: ${factor.level_label}`} />
            <p>{factor.text}</p>
          </Card>
        ))}
      </Cards>
    </Block>
  );
}

export function MomentBlock({ id, moment }: { id: string; moment: AdminInDepthDisc.Report["moment"] }) {
  return (
    <Block id={id}>
      <PanelTitle as="h2">Momento atual</PanelTitle>
      <Cards>
        {moment.map((item) => (
          <Card key={item.key}>
            <h3>{item.title}</h3>
            <strong>{item.level_label}</strong>
            <p>{item.text}</p>
          </Card>
        ))}
      </Cards>
    </Block>
  );
}

export function DecisionStyleBlock({ id, style }: { id: string; style: AdminInDepthDisc.Report["decision_style"] }) {
  return (
    <Block id={id}>
      <PanelTitle as="h2">Estilo de decisão</PanelTitle>
      <strong>{style.label}</strong>
      <p>{style.text}</p>
    </Block>
  );
}

export function ConsistencyBlock({ id, notes }: { id: string; notes: string[] }) {
  return (
    <Block id={id}>
      <PanelTitle as="h2">Observações de consistência</PanelTitle>
      <TextContent paragraphs={[]} items={notes} />
    </Block>
  );
}
