import { PageSkeleton } from "../../components/PageSkeleton";
import { useAuth } from "../../hooks/useAuth";
import { formatCurrency } from "../../utils/masks";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiArrowRight, FiCheck } from "react-icons/fi";
import {
  addKnowledge,
  addSkill,
  deleteAcademic,
  deleteDocument,
  deleteEmployment,
  deleteProfessionalLink,
  deleteSocialLink,
  getCurriculum,
  getKnowledgesCatalog,
  getSkillsCatalog,
  removeKnowledge,
  removeSkill,
  uploadCurriculumFile,
  deleteCurriculumFile,
} from "../../services/curriculum";
import type { CatalogItem, CurriculumData } from "../../services/curriculum/dto";
import { getApiErrorMessage } from "../../utils/api-error";
import { ConfirmDialog } from "../CandidateKit/ConfirmDialog";
import { useWatch } from "react-hook-form";
import { RequiredNote } from "../StaffKit/FormField";
import { AcademicEntryForm, DocumentEntryForm, EmploymentEntryForm, LinkEntryForm } from "./EntryForms";
import { ProfileStep } from "./ProfileSteps";
import { isProfileStep, QUESTION_KEYS } from "./profileSchema";
import { OPEN_QUESTIONS } from "./texts";
import { useEntryForms } from "./useEntryForms";
import { useProfileForm } from "./useProfileForm";
import {
  Actions,
  Badge,
  Button,
  Chip,
  ChipRow,
  Dropzone,
  Empty,
  Hero,
  Item,
  ItemTop,
  Lead,
  List,
  Meta,
  Page,
  Panel,
  PanelTitle,
  ReviewLabel,
  ReviewRow,
  ReviewValue,
  StepBody,
  StepCount,
  StepFill,
  StepHelp,
  FieldNote,
  StepNav,
  StepQuestion,
  StepTrack,
  WizardShell,
} from "../CandidateKit/styles";

const STEP_IDS = [
  "phones", "address", "personal", "family", "habits", "resume", "questions",
  "academic", "employment", "links", "skills", "knowledges", "documents", "pdf", "review",
] as const;
type StepId = (typeof STEP_IDS)[number];

const STEP_LABELS: Record<StepId, string> = {
  phones: "Contato",
  address: "Endereço",
  personal: "Dados pessoais",
  family: "Família",
  habits: "Moradia e hábitos",
  resume: "Resumo profissional",
  questions: "Sobre você",
  academic: "Formação acadêmica",
  employment: "Experiência profissional",
  links: "Links",
  skills: "Habilidades",
  knowledges: "Conhecimentos",
  documents: "Documentos",
  pdf: "Currículo em PDF",
  review: "Revisão",
};

function displayValue(value?: string | number | null): string {
  if (value === undefined || value === null || value === "") return "-";
  return String(value);
}

function displayBool(value?: boolean): string {
  if (value === undefined) return "-";
  return value ? "Sim" : "Não";
}

function displayDate(value?: string): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("pt-BR");
}

function formatSize(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

// What is wrong with a chosen résumé file, if anything (the server checks type and size again).
function pdfProblem(file: File): string | null {
  if (file.type !== "application/pdf") return "O currículo deve ser um arquivo PDF.";
  if (file.size > 5 * 1024 * 1024) return "O PDF deve ter no máximo 5 MB.";
  return null;
}

// Starts the PDF import (WP-42): disabled until the personal data exists; the note says why.
function ImportButton({ canImport, importing, onImport }: { canImport: boolean; importing: boolean; onImport: () => void }) {
  return (
    <>
      <Button type="button" tone="brand" disabled={!canImport || importing} onClick={onImport}>
        {importing ? "Enviando..." : "Preencher a partir do PDF"}
      </Button>
      {!canImport ? <FieldNote>Preencha seus dados pessoais primeiro.</FieldNote> : null}
    </>
  );
}

// Upload / replace / remove the résumé PDF (server checks type and the 5 MB limit too).
function CurriculumFileSection({ file, onChange }: { file: CurriculumData.Response["curriculum_file"]; onChange: (next: CurriculumData.Response) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(chosen: File | undefined) {
    if (!chosen) return;
    const problem = pdfProblem(chosen);
    if (problem) {
      toast.error(problem);
      return;
    }
    setBusy(true);
    try {
      onChange(await uploadCurriculumFile(chosen));
      toast.success("Currículo enviado.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível enviar o currículo."));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function handleRemove() {
    setBusy(true);
    try {
      onChange(await deleteCurriculumFile());
      toast.success("Currículo removido.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível remover o currículo."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <input ref={input} type="file" accept="application/pdf" hidden onChange={(event) => void handleFile(event.target.files?.[0])} />
      {file ? (
        <Item>
          <ItemTop>
            <a href={file.url} target="_blank" rel="noreferrer">{file.filename}</a>
            <Badge tone="positive">Anexado</Badge>
          </ItemTop>
          <Meta>{formatSize(file.byte_size)}</Meta>
          <Actions>
            <Button type="button" disabled={busy} onClick={() => input.current?.click()}>Substituir</Button>
            <Button type="button" tone="danger" disabled={busy} onClick={() => void handleRemove()}>Remover</Button>
          </Actions>
        </Item>
      ) : (
        <Dropzone onClick={(event) => { event.preventDefault(); if (!busy) input.current?.click(); }}>
          {busy ? "Enviando..." : "Toque para escolher o PDF do seu currículo (até 5 MB)"}
        </Dropzone>
      )}
    </>
  );
}

function CurriculumView({ curriculum, onEdit, onCurriculumChange, onImport, importing }: { curriculum: CurriculumData.Response; onEdit: (step?: StepId) => void; onCurriculumChange: (next: CurriculumData.Response) => void; onImport: () => void; importing: boolean }) {
  const profile = curriculum.candidate_profile;
  const links = [...curriculum.professional_links, ...curriculum.social_links];

  return (
    <Page>
      <Hero>
        <div>
          <PanelTitle>Seu currículo</PanelTitle>
          <Lead>Isso é o que os recrutadores veem quando avaliam sua candidatura.</Lead>
        </div>
        <Actions>
          <Button type="button" tone="brand" onClick={() => onEdit()}>Editar currículo</Button>
          <ImportButton canImport={Boolean(profile)} importing={importing} onImport={onImport} />
        </Actions>
      </Hero>

      {profile?.resume ? (
        <Panel>
          <PanelTitle>Resumo profissional</PanelTitle>
        <Button type="button" tone="ghost" css={{ justifySelf: "start" }} aria-label="Editar seção: Resumo profissional" onClick={() => onEdit("resume")}>Editar esta seção</Button>
          <p>{profile.resume}</p>
        </Panel>
      ) : null}

      <Panel>
        <PanelTitle>Contato e dados pessoais</PanelTitle>
        <Button type="button" tone="ghost" css={{ justifySelf: "start" }} aria-label="Editar seção: Contato e dados pessoais" onClick={() => onEdit("phones")}>Editar esta seção</Button>
        <ReviewRow><ReviewLabel>Celular principal</ReviewLabel><ReviewValue>{displayValue(profile?.phone_number1)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Celular secundário</ReviewLabel><ReviewValue>{displayValue(profile?.phone_number2)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Cidade</ReviewLabel><ReviewValue>{displayValue(profile?.address_city)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Bairro</ReviewLabel><ReviewValue>{displayValue(profile?.address_neighborhood)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Naturalidade</ReviewLabel><ReviewValue>{displayValue(profile?.birthplace)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Data de nascimento</ReviewLabel><ReviewValue>{displayDate(profile?.birthdate)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Gênero</ReviewLabel><ReviewValue>{displayValue(profile?.gender)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Estado civil</ReviewLabel><ReviewValue>{displayValue(profile?.marital_status)}</ReviewValue></ReviewRow>
      </Panel>

      <Panel>
        <PanelTitle>Família, moradia e hábitos</PanelTitle>
        <Button type="button" tone="ghost" css={{ justifySelf: "start" }} aria-label="Editar seção: Família, moradia e hábitos" onClick={() => onEdit("family")}>Editar esta seção</Button>
        <ReviewRow><ReviewLabel>Nome da mãe</ReviewLabel><ReviewValue>{displayValue(profile?.mother_name)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Nome do cônjuge</ReviewLabel><ReviewValue>{displayValue(profile?.spouse_name)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Número de filhos</ReviewLabel><ReviewValue>{displayValue(profile?.number_of_children)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Parentes na empresa</ReviewLabel><ReviewValue>{displayBool(profile?.relatives_in_company)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Situação de moradia</ReviewLabel><ReviewValue>{displayValue(profile?.residence_status)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Bens</ReviewLabel><ReviewValue>{displayValue(profile?.possessions)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>PCD</ReviewLabel><ReviewValue>{displayValue(profile?.pcd)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Empregado atualmente</ReviewLabel><ReviewValue>{displayBool(profile?.employee)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Outras rendas</ReviewLabel><ReviewValue>{displayBool(profile?.other_incomes)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Fumante</ReviewLabel><ReviewValue>{displayBool(profile?.smoker)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Consome bebida alcoólica</ReviewLabel><ReviewValue>{displayBool(profile?.alcohol_consumer)}</ReviewValue></ReviewRow>
        <ReviewRow><ReviewLabel>Uso contínuo de medicação</ReviewLabel><ReviewValue>{displayBool(profile?.medication_user)}</ReviewValue></ReviewRow>
      </Panel>

      <Panel>
        <PanelTitle>Sobre você</PanelTitle>
        <Button type="button" tone="ghost" css={{ justifySelf: "start" }} aria-label="Editar seção: Sobre você" onClick={() => onEdit("questions")}>Editar esta seção</Button>
        {OPEN_QUESTIONS.map((question, index) => {
          const key = QUESTION_KEYS[index];
          const answer = profile?.[key];
          if (!answer) return null;
          return (
            <div key={key}>
              <Meta>{question}</Meta>
              <p>{answer}</p>
            </div>
          );
        })}
      </Panel>

      <Panel>
        <PanelTitle>Formação acadêmica</PanelTitle>
        <Button type="button" tone="ghost" css={{ justifySelf: "start" }} aria-label="Editar seção: Formação acadêmica" onClick={() => onEdit("academic")}>Editar esta seção</Button>
        {curriculum.academic_histories.length === 0 ? (
          <Empty>Nenhuma formação cadastrada ainda.</Empty>
        ) : (
          <List>
            {curriculum.academic_histories.map((item) => (
              <Item key={item.id}>
                <strong>{item.title}</strong>
                <Meta>{item.institution}{item.degree ? ` - ${item.degree}` : ""}</Meta>
                <Meta>{displayDate(item.start_date)} - {item.end_date ? displayDate(item.end_date) : "atual"}</Meta>
              </Item>
            ))}
          </List>
        )}
      </Panel>

      <Panel>
        <PanelTitle>Experiência profissional</PanelTitle>
        <Button type="button" tone="ghost" css={{ justifySelf: "start" }} aria-label="Editar seção: Experiência profissional" onClick={() => onEdit("employment")}>Editar esta seção</Button>
        {curriculum.employment_histories.length === 0 ? (
          <Empty>Nenhuma experiência cadastrada ainda.</Empty>
        ) : (
          <List>
            {curriculum.employment_histories.map((item) => (
              <Item key={item.id}>
                <strong>{item.position}</strong>
                <Meta>{item.company_name}{item.salary ? ` - ${formatCurrency(item.salary)}` : ""}</Meta>
                <Meta>{displayDate(item.start_date)} - {item.end_date ? displayDate(item.end_date) : "atual"}</Meta>
              </Item>
            ))}
          </List>
        )}
      </Panel>

      <Panel>
        <PanelTitle>Links</PanelTitle>
        <Button type="button" tone="ghost" css={{ justifySelf: "start" }} aria-label="Editar seção: Links" onClick={() => onEdit("links")}>Editar esta seção</Button>
        {links.length === 0 ? (
          <Empty>Nenhum link cadastrado ainda.</Empty>
        ) : (
          <List>
            {links.map((item) => (
              <Item key={item.id}>
                <ItemTop>
                  <strong>{item.title}</strong>
                </ItemTop>
                <a href={item.link} target="_blank" rel="noreferrer">{item.link}</a>
              </Item>
            ))}
          </List>
        )}
      </Panel>

      <Panel>
        <PanelTitle>Habilidades e conhecimentos</PanelTitle>
        <Button type="button" tone="ghost" css={{ justifySelf: "start" }} aria-label="Editar seção: Habilidades e conhecimentos" onClick={() => onEdit("skills")}>Editar esta seção</Button>
        <ChipRow>
          {curriculum.skills.map((item) => <Chip key={`skill-${item.id}`} type="button" disabled>{item.title}</Chip>)}
          {curriculum.knowledges.map((item) => <Chip key={`knowledge-${item.id}`} type="button" disabled>{item.title}</Chip>)}
          {curriculum.skills.length === 0 && curriculum.knowledges.length === 0 ? (
            <Empty>Nenhuma habilidade ou conhecimento marcado ainda.</Empty>
          ) : null}
        </ChipRow>
      </Panel>

      <Panel>
        <PanelTitle>Currículo em PDF</PanelTitle>
        <Button type="button" tone="ghost" css={{ justifySelf: "start" }} aria-label="Editar seção: Currículo em PDF" onClick={() => onEdit("pdf")}>Editar esta seção</Button>
        <CurriculumFileSection file={curriculum.curriculum_file} onChange={onCurriculumChange} />
        <ImportButton canImport={Boolean(profile)} importing={importing} onImport={onImport} />
      </Panel>

      <Panel>
        <PanelTitle>Documentos</PanelTitle>
        <Button type="button" tone="ghost" css={{ justifySelf: "start" }} aria-label="Editar seção: Documentos" onClick={() => onEdit("documents")}>Editar esta seção</Button>
        {curriculum.documents.length === 0 ? (
          <Empty>Nenhum documento anexado ainda.</Empty>
        ) : (
          <List>
            {curriculum.documents.map((item) => (
              <Item key={item.id}>
                <ItemTop>
                  <strong>{item.document_name}</strong>
                  {item.image_url ? <Badge tone="positive">Anexado</Badge> : null}
                </ItemTop>
                <Meta>{item.document_number}</Meta>
                {item.image_url ? <a href={item.image_url} target="_blank" rel="noreferrer">Ver arquivo</a> : null}
              </Item>
            ))}
          </List>
        )}
      </Panel>

      <Actions>
        <Button type="button" tone="brand" onClick={() => onEdit()}>Editar currículo</Button>
      </Actions>
    </Page>
  );
}

export function CandidateCurriculumPage() {
  const { user, refresh } = useAuth();
  const [curriculum, setCurriculum] = useState<CurriculumData.Response | null>(null);
  const [mode, setMode] = useState<"view" | "edit">("edit");
  const modeInitialized = useRef(false);
  const [stepIndex, setStepIndex] = useState(0);
  const navigate = useNavigate();
  const importInput = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [showImportInvite, setShowImportInvite] = useState(false);

  type PendingDeletion = { kind: "academic" | "employment" | "professional" | "social" | "document"; id: number } | null;
  const [pendingDeletion, setPendingDeletion] = useState<PendingDeletion>(null);
  const [deletingItem, setDeletingItem] = useState(false);

  const step = STEP_IDS[stepIndex];
  const profileForm = useProfileForm({
    step,
    showStep: (id) => setStepIndex(STEP_IDS.indexOf(id)),
    async onSaved(sentCpf) {
      if (sentCpf) void refresh();
      if (!curriculum?.candidate_profile) {
        setShowImportInvite(true);
        await loadCurriculum();
      }
      goNext();
    },
  });
  const entryForms = useEntryForms(loadCurriculum);
  const [phone, city] = useWatch({ control: profileForm.form.control, name: ["phone_number1", "address_city"] });

  async function confirmDeletion() {
    if (!pendingDeletion) return;
    setDeletingItem(true);

    try {
      const { kind, id } = pendingDeletion;
      if (kind === "academic") await deleteAcademic(id);
      else if (kind === "employment") await deleteEmployment(id);
      else if (kind === "professional") await deleteProfessionalLink(id);
      else if (kind === "social") await deleteSocialLink(id);
      else await deleteDocument(id);

      toast.success("Removido.");
      setPendingDeletion(null);
      await loadCurriculum();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao remover."));
    } finally {
      setDeletingItem(false);
    }
  }

  const [skillsCatalog, setSkillsCatalog] = useState<CatalogItem.Item[]>([]);
  const [knowledgesCatalog, setKnowledgesCatalog] = useState<CatalogItem.Item[]>([]);

  async function loadCurriculum() {
    const response = await getCurriculum();
    setCurriculum(response);
    const savedProfile = response.candidate_profile;
    if (savedProfile) profileForm.fill(savedProfile);

    if (!modeInitialized.current) {
      modeInitialized.current = true;
      setMode(savedProfile ? "view" : "edit");
    }
  }

  // PDF import: with a PDF already attached go straight to the review; otherwise pick one first.
  function startImport() {
    if (!curriculum?.candidate_profile) return;
    if (curriculum.curriculum_file) navigate("/candidate/curriculum/import");
    else importInput.current?.click();
  }

  async function handleImportFile(chosen: File | undefined) {
    if (!chosen) return;
    const problem = pdfProblem(chosen);
    if (problem) {
      toast.error(problem);
      return;
    }
    setImporting(true);
    try {
      await uploadCurriculumFile(chosen);
      navigate("/candidate/curriculum/import");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível enviar o currículo."));
    } finally {
      setImporting(false);
      if (importInput.current) importInput.current.value = "";
    }
  }

  // Opens the wizard at a given step (the "Editar esta seção" links) or at the first one.
  function startEditing(step?: StepId) {
    setStepIndex(step ? Math.max(0, STEP_IDS.indexOf(step)) : 0);
    setMode("edit");
  }

  useEffect(() => {
    void loadCurriculum();
    void getSkillsCatalog().then(setSkillsCatalog);
    void getKnowledgesCatalog().then(setKnowledgesCatalog);
    // Carga única, ao abrir a página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalSteps = STEP_IDS.length;
  const progressPct = Math.round(((stepIndex + 1) / totalSteps) * 100);

  function goBack() {
    setStepIndex((index) => Math.max(0, index - 1));
  }

  function goNext() {
    setStepIndex((index) => Math.min(totalSteps - 1, index + 1));
  }

  async function continueFromStep() {
    if (await profileForm.validateStep()) goNext();
  }

  const mySkillIds = useMemo(() => new Set(curriculum?.skills.map((item) => item.skill_id) ?? []), [curriculum]);
  const myKnowledgeIds = useMemo(() => new Set(curriculum?.knowledges.map((item) => item.knowledge_id) ?? []), [curriculum]);

  async function toggleSkill(skillId: number) {
    const existing = curriculum?.skills.find((item) => item.skill_id === skillId);
    try {
      if (existing) {
        await removeSkill(existing.id);
      } else {
        await addSkill(skillId);
      }
      await loadCurriculum();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao atualizar habilidades."));
    }
  }

  async function toggleKnowledge(knowledgeId: number) {
    const existing = curriculum?.knowledges.find((item) => item.knowledge_id === knowledgeId);
    try {
      if (existing) {
        await removeKnowledge(existing.id);
      } else {
        await addKnowledge(knowledgeId);
      }
      await loadCurriculum();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao atualizar conhecimentos."));
    }
  }

  if (!curriculum) {
    return <PageSkeleton kit="candidate" rows={4} />;
  }

  const importPicker = (
    <input ref={importInput} type="file" accept="application/pdf" hidden aria-label="Escolher PDF para importar" onChange={(event) => void handleImportFile(event.target.files?.[0])} />
  );

  if (mode === "view") {
    return (
      <>
        {importPicker}
        <CurriculumView curriculum={curriculum} onEdit={startEditing} onCurriculumChange={setCurriculum} onImport={startImport} importing={importing} />
      </>
    );
  }

  return (
    <WizardShell>
      {importPicker}
      {showImportInvite ? (
        <Panel>
          <PanelTitle>Quer adiantar?</PanelTitle>
          <Lead>Preencha experiência, formação e links a partir do seu currículo em PDF. Você revisa tudo antes de salvar.</Lead>
          <Actions>
            <Button type="button" tone="brand" disabled={importing} onClick={() => { setShowImportInvite(false); startImport(); }}>Preencher a partir do PDF</Button>
            <Button type="button" tone="ghost" onClick={() => setShowImportInvite(false)}>Agora não</Button>
          </Actions>
        </Panel>
      ) : null}
      <div>
        <StepTrack>
          <StepFill style={{ width: `${progressPct}%` }} />
        </StepTrack>
        <StepCount>Etapa {stepIndex + 1} de {totalSteps} - {STEP_LABELS[step]}</StepCount>
        {curriculum.candidate_profile ? (
          <Button type="button" tone="ghost" onClick={() => setMode("view")}>Voltar para visualização</Button>
        ) : null}
      </div>

      <StepBody>
        {isProfileStep(step) ? (
          <ProfileStep step={step} form={profileForm.form} askCpf={!user?.cpf} firstSave={!curriculum.candidate_profile} />
        ) : null}

        {step === "academic" ? (
          <>
            <StepQuestion>Formação acadêmica</StepQuestion>
            <List>
              {curriculum.academic_histories.length === 0 ? <Empty>Nenhuma formação cadastrada ainda.</Empty> : null}
              {curriculum.academic_histories.map((item) => (
                <Item key={item.id}>
                  <ItemTop>
                    <strong>{item.title}</strong>
                    <Button type="button" tone="danger" onClick={() => setPendingDeletion({ kind: "academic", id: item.id })}>Remover</Button>
                  </ItemTop>
                  <Meta>{item.institution}{item.degree ? ` - ${item.degree}` : ""}{item.start_date ? ` - ${item.start_date}` : ""}</Meta>
                </Item>
              ))}
            </List>
            <AcademicEntryForm {...entryForms.academic} />
          </>
        ) : null}

        {step === "employment" ? (
          <>
            <StepQuestion>Experiência profissional</StepQuestion>
            <List>
              {curriculum.employment_histories.length === 0 ? <Empty>Nenhuma experiência cadastrada ainda.</Empty> : null}
              {curriculum.employment_histories.map((item) => (
                <Item key={item.id}>
                  <ItemTop>
                    <strong>{item.position}</strong>
                    <Button type="button" tone="danger" onClick={() => setPendingDeletion({ kind: "employment", id: item.id })}>Remover</Button>
                  </ItemTop>
                  <Meta>{item.company_name}{item.start_date ? ` - ${item.start_date}` : ""}{item.salary ? ` - R$ ${item.salary}` : ""}</Meta>
                </Item>
              ))}
            </List>
            <EmploymentEntryForm {...entryForms.employment} />
          </>
        ) : null}

        {step === "links" ? (
          <>
            <StepQuestion>Links</StepQuestion>
            <StepHelp>LinkedIn, portfólio, GitHub e redes sociais complementares.</StepHelp>
            <List>
              {[...curriculum.professional_links, ...curriculum.social_links].length === 0 ? <Empty>Nenhum link cadastrado ainda.</Empty> : null}
              {curriculum.professional_links.map((item) => (
                <Item key={`prof-${item.id}`}>
                  <ItemTop>
                    <strong>{item.title}</strong>
                    <Button type="button" tone="danger" onClick={() => setPendingDeletion({ kind: "professional", id: item.id })}>Remover</Button>
                  </ItemTop>
                  <Meta>{item.link}</Meta>
                </Item>
              ))}
              {curriculum.social_links.map((item) => (
                <Item key={`social-${item.id}`}>
                  <ItemTop>
                    <strong>{item.title}</strong>
                    <Button type="button" tone="danger" onClick={() => setPendingDeletion({ kind: "social", id: item.id })}>Remover</Button>
                  </ItemTop>
                  <Meta>{item.link}</Meta>
                </Item>
              ))}
            </List>
            <RequiredNote />
            <LinkEntryForm {...entryForms.professional} kind="profissional" titleExample="Ex: LinkedIn" />
            <LinkEntryForm {...entryForms.social} kind="social" titleExample="Ex: Instagram" />
          </>
        ) : null}

        {step === "skills" ? (
          <>
            <StepQuestion>Suas habilidades</StepQuestion>
            <StepHelp>Toque para marcar as habilidades que você tem.</StepHelp>
            <ChipRow>
              {skillsCatalog.map((skill) => (
                <Chip key={skill.id} type="button" selected={mySkillIds.has(skill.id)} onClick={() => void toggleSkill(skill.id)}>
                  {mySkillIds.has(skill.id) ? <FiCheck size={14} /> : null} {skill.title}
                </Chip>
              ))}
              {skillsCatalog.length === 0 ? <Empty>Nenhuma habilidade cadastrada no sistema ainda.</Empty> : null}
            </ChipRow>
          </>
        ) : null}

        {step === "knowledges" ? (
          <>
            <StepQuestion>Seus conhecimentos</StepQuestion>
            <StepHelp>Toque para marcar os conhecimentos que você tem.</StepHelp>
            <ChipRow>
              {knowledgesCatalog.map((knowledge) => (
                <Chip key={knowledge.id} type="button" selected={myKnowledgeIds.has(knowledge.id)} onClick={() => void toggleKnowledge(knowledge.id)}>
                  {myKnowledgeIds.has(knowledge.id) ? <FiCheck size={14} /> : null} {knowledge.title}
                </Chip>
              ))}
              {knowledgesCatalog.length === 0 ? <Empty>Nenhum conhecimento cadastrado no sistema ainda.</Empty> : null}
            </ChipRow>
          </>
        ) : null}

        {step === "documents" ? (
          <>
            <StepQuestion>Documentos</StepQuestion>
            <StepHelp>Anexe documentos como RG, CNH ou certificados.</StepHelp>
            <List>
              {curriculum.documents.length === 0 ? <Empty>Nenhum documento anexado ainda.</Empty> : null}
              {curriculum.documents.map((item) => (
                <Item key={item.id}>
                  <ItemTop>
                    <strong>{item.document_name}</strong>
                    <Button type="button" tone="danger" onClick={() => setPendingDeletion({ kind: "document", id: item.id })}>Remover</Button>
                  </ItemTop>
                  <Meta>{item.document_number}</Meta>
                  {item.image_url ? <a href={item.image_url} target="_blank" rel="noreferrer">Ver arquivo</a> : null}
                </Item>
              ))}
            </List>
            <DocumentEntryForm {...entryForms.document} />
          </>
        ) : null}

        {step === "pdf" ? (
          <>
            <StepQuestion>Currículo em PDF</StepQuestion>
            <StepHelp>Opcional. Se você já tem um currículo pronto, envie o PDF para a equipe de recrutamento.</StepHelp>
            <CurriculumFileSection file={curriculum.curriculum_file} onChange={setCurriculum} />
            <ImportButton canImport={Boolean(curriculum.candidate_profile)} importing={importing} onImport={startImport} />
          </>
        ) : null}

        {step === "review" ? (
          <>
            <StepQuestion>Tudo certo!</StepQuestion>
            <StepHelp>Confira um resumo do que foi preenchido.</StepHelp>
            <ReviewRow><ReviewLabel>Telefone</ReviewLabel><ReviewValue>{phone || "-"}</ReviewValue></ReviewRow>
            <ReviewRow><ReviewLabel>Cidade</ReviewLabel><ReviewValue>{city || "-"}</ReviewValue></ReviewRow>
            <ReviewRow><ReviewLabel>Formações</ReviewLabel><ReviewValue>{curriculum.academic_histories.length}</ReviewValue></ReviewRow>
            <ReviewRow><ReviewLabel>Experiências</ReviewLabel><ReviewValue>{curriculum.employment_histories.length}</ReviewValue></ReviewRow>
            <ReviewRow><ReviewLabel>Links</ReviewLabel><ReviewValue>{curriculum.professional_links.length + curriculum.social_links.length}</ReviewValue></ReviewRow>
            <ReviewRow><ReviewLabel>Habilidades</ReviewLabel><ReviewValue>{curriculum.skills.length}</ReviewValue></ReviewRow>
            <ReviewRow><ReviewLabel>Conhecimentos</ReviewLabel><ReviewValue>{curriculum.knowledges.length}</ReviewValue></ReviewRow>
            <ReviewRow><ReviewLabel>Documentos</ReviewLabel><ReviewValue>{curriculum.documents.length}</ReviewValue></ReviewRow>
            <ReviewRow><ReviewLabel>Currículo em PDF</ReviewLabel><ReviewValue>{curriculum.curriculum_file ? curriculum.curriculum_file.filename : "-"}</ReviewValue></ReviewRow>
          </>
        ) : null}
      </StepBody>

      <StepNav>
        <Button type="button" tone="ghost" onClick={goBack} disabled={stepIndex === 0}>
          <FiArrowLeft /> Voltar
        </Button>
        {step === "questions" ? (
          <Button type="button" tone="brand" onClick={() => void profileForm.save()} disabled={profileForm.form.formState.isSubmitting}>
            {profileForm.form.formState.isSubmitting ? "Salvando..." : <>Salvar e continuar <FiArrowRight /></>}
          </Button>
        ) : step === "review" ? (
          <Button type="button" tone="brand" onClick={() => setMode("view")}>
            Concluir e ver currículo <FiCheck />
          </Button>
        ) : (
          <Button type="button" tone="brand" onClick={() => void continueFromStep()}>
            Continuar <FiArrowRight />
          </Button>
        )}
      </StepNav>

      <ConfirmDialog
        open={pendingDeletion !== null}
        title="Remover item"
        message="Essa ação não pode ser desfeita."
        confirming={deletingItem}
        onConfirm={() => void confirmDeletion()}
        onCancel={() => setPendingDeletion(null)}
      />
    </WizardShell>
  );
}
