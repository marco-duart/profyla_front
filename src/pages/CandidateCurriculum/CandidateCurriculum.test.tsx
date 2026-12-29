import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createCandidateProfile } from "../../services/candidates";
import {
  createAcademic,
  createDocument,
  createEmployment,
  createProfessionalLink,
  getCurriculum,
  getKnowledgesCatalog,
  getSkillsCatalog,
} from "../../services/curriculum";
import type { CurriculumData } from "../../services/curriculum/dto";
import { apiError } from "../../test/fixtures";
import { renderPage, signedInAuth } from "../../test/render";
import { CandidateCurriculumPage } from ".";

vi.mock("../../services/candidates");
vi.mock("../../services/curriculum");

type User = ReturnType<typeof userEvent.setup>;

const emptyCurriculum: CurriculumData.Response = {
  candidate_profile: null,
  curriculum_file: null,
  documents: [],
  academic_histories: [],
  employment_histories: [],
  professional_links: [],
  social_links: [],
  skills: [],
  knowledges: [],
  profiles: [],
};

const savedProfile = {
  id: 1,
  phone_number1: "62999998888",
  employee: false,
  resume: "Atendo bem.",
  birthplace: "Anápolis",
  gender: "Feminino",
  birthdate: "1995-04-02",
  address_neighborhood: "Centro",
  address_city: "Goiânia",
  residence_status: "Alugada",
};

async function renderCurriculum(curriculum: Partial<CurriculumData.Response> = {}) {
  vi.mocked(getCurriculum).mockResolvedValue({ ...emptyCurriculum, ...curriculum });
  renderPage(<CandidateCurriculumPage />, { auth: signedInAuth() });
  await screen.findAllByRole("button", { name: /Continuar|Editar currículo/ });
  return userEvent.setup();
}

const input = (label: RegExp) => screen.getByLabelText(label);
const click = (user: User, name: string | RegExp) => user.click(screen.getByRole("button", { name }));
const next = (user: User) => click(user, /^Continuar/);
const save = (user: User) => click(user, /Salvar e continuar/);

async function goToEntryStep(stepsAfterAcademic: number) {
  const user = await renderCurriculum({ candidate_profile: savedProfile });
  await click(user, "Editar seção: Formação acadêmica");
  for (let i = 0; i < stepsAfterAcademic; i += 1) await next(user);
  return user;
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(getSkillsCatalog).mockResolvedValue([]);
  vi.mocked(getKnowledgesCatalog).mockResolvedValue([]);
});

describe("dados pessoais do currículo", () => {
  it("segura a etapa e aponta o obrigatório que falta", async () => {
    const user = await renderCurriculum();

    await next(user);

    expect(await screen.findByText("Informe o celular principal.")).toBeInTheDocument();
    expect(input(/Celular principal/)).toHaveFocus();
    expect(input(/Celular principal/)).toHaveAttribute("aria-invalid", "true");

    await user.type(input(/Celular principal/), "62999998888");
    await waitFor(() => expect(screen.queryByText("Informe o celular principal.")).not.toBeInTheDocument());
  });

  it("confere o CPF só quando preenchido", async () => {
    const user = await renderCurriculum();
    await user.type(input(/Celular principal/), "62999998888");
    await user.type(input(/CPF/), "11111111111");

    await next(user);

    expect(await screen.findByText("Esse CPF não parece certo. Confira os números.")).toBeInTheDocument();
    expect(input(/CPF/)).toHaveFocus();
  });

  it("percorre as etapas e grava o mesmo payload", async () => {
    const user = await renderCurriculum();
    await user.type(input(/Celular principal/), "62999998888");
    await next(user);
    await user.type(await screen.findByLabelText(/Cidade/), "Goiânia");
    await user.type(input(/Bairro/), "Centro");
    await next(user);
    await user.type(await screen.findByLabelText(/Data de nascimento/), "1995-04-02");
    await user.type(input(/Naturalidade/), "Anápolis");
    await user.type(input(/Gênero/), "Feminino");
    await next(user);
    await user.type(await screen.findByLabelText(/Número de filhos/), "2");
    await next(user);
    await user.selectOptions(await screen.findByLabelText(/Situação de moradia/), "Alugada");
    await next(user);
    expect(await screen.findByText("Informe se você está empregado atualmente antes de continuar.")).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "Não" })[0]);
    await next(user);
    await user.type(await screen.findByLabelText(/Resumo profissional/), "Atendo bem.");
    await next(user);

    await save(user);

    await waitFor(() => expect(createCandidateProfile).toHaveBeenCalled());
    expect(vi.mocked(createCandidateProfile).mock.calls[0][0]).toStrictEqual({
      phone_number1: "62999998888",
      phone_number2: "",
      employee: false,
      resume: "Atendo bem.",
      birthplace: "Anápolis",
      gender: "Feminino",
      birthdate: "1995-04-02",
      marital_status: null,
      address_neighborhood: "Centro",
      address_city: "Goiânia",
      mother_name: null,
      spouse_name: null,
      number_of_children: 2,
      residence_status: "Alugada",
      possessions: null,
      other_incomes: null,
      relatives_in_company: null,
      pcd: null,
      smoker: null,
      alcohol_consumer: null,
      medication_user: null,
      first_question: "",
      second_question: "",
      third_question: "",
      fourth_question: "",
      fifth_question: "",
    });
  });

  it("ao salvar, volta à etapa do obrigatório que falta", async () => {
    const user = await renderCurriculum({ candidate_profile: { ...savedProfile, birthplace: "" } });
    await click(user, "Editar seção: Sobre você");

    await save(user);

    expect(await screen.findByText("Informe a naturalidade.")).toBeInTheDocument();
    await waitFor(() => expect(input(/Naturalidade/)).toHaveFocus());
    expect(createCandidateProfile).not.toHaveBeenCalled();
  });

  it("leva o `details` da API à etapa e ao campo", async () => {
    vi.mocked(createCandidateProfile).mockRejectedValue(apiError(422, { error: { details: { resume: ["Resumo grande demais."] } } }));
    const user = await renderCurriculum({ candidate_profile: savedProfile });
    await click(user, "Editar seção: Sobre você");

    await save(user);

    expect(await screen.findByText("Resumo grande demais.")).toBeInTheDocument();
    await waitFor(() => expect(input(/Resumo profissional/)).toHaveFocus());
  });
});

describe("cadastros do currículo", () => {
  it("formação: aponta os obrigatórios e envia o mesmo payload", async () => {
    const user = await goToEntryStep(0);

    await click(user, "+ Adicionar formação");

    expect(await screen.findByText("Informe o curso ou título.")).toBeInTheDocument();
    expect(screen.getByText("Informe a instituição.")).toBeInTheDocument();
    expect(screen.getByText("Informe o grau.")).toBeInTheDocument();
    expect(screen.getByText("Informe a data de início.")).toBeInTheDocument();
    expect(input(/Curso ou título/)).toHaveFocus();
    expect(createAcademic).not.toHaveBeenCalled();

    await user.type(input(/Curso ou título/), "Administração");
    await user.type(input(/Instituição/), "UFG");
    await user.type(input(/Grau/), "Superior");
    await user.type(input(/Inicio/), "2020-02-01");
    await click(user, "+ Adicionar formação");

    await waitFor(() => expect(input(/Curso ou título/)).toHaveValue(""));
    expect(createAcademic).toHaveBeenCalledWith({ title: "Administração", institution: "UFG", degree: "Superior", start_date: "2020-02-01", end_date: undefined });
  });

  it("guarda o que foi digitado ao trocar de etapa", async () => {
    const user = await goToEntryStep(0);
    await user.type(input(/Curso ou título/), "Administração");

    await next(user);
    await click(user, "Voltar");

    expect(input(/Curso ou título/)).toHaveValue("Administração");
  });

  it("experiência: envia salário em decimal", async () => {
    const user = await goToEntryStep(1);
    await user.type(input(/Empresa/), "Mercado");
    await user.type(input(/Cargo/), "Caixa");
    await user.type(input(/Salário/), "150000");
    await user.type(input(/Inicio/), "2021-03-01");

    await click(user, "+ Adicionar experiência");

    await waitFor(() => expect(createEmployment).toHaveBeenCalled());
    expect(createEmployment).toHaveBeenCalledWith({
      company_name: "Mercado",
      position: "Caixa",
      salary: "1500.00",
      start_date: "2021-03-01",
      end_date: undefined,
      leaving_reason: undefined,
    });
  });

  it("link: recusa URL incompleta e mostra o `details` no campo", async () => {
    vi.mocked(createProfessionalLink).mockRejectedValue(apiError(422, { error: { details: { title: ["Título repetido."] } } }));
    const user = await goToEntryStep(2);
    const url = () => screen.getAllByLabelText(/URL/)[0];
    await user.type(input(/Título \(profissional\)/), "LinkedIn");
    await user.type(url(), "linkedin");

    await click(user, "+ Adicionar link profissional");
    expect(await screen.findByText("Informe uma URL completa, como https://...")).toBeInTheDocument();

    await user.clear(url());
    await user.type(url(), "https://linkedin.com/in/ana");
    await click(user, "+ Adicionar link profissional");

    expect(await screen.findByText("Título repetido.")).toBeInTheDocument();
    expect(input(/Título \(profissional\)/)).toHaveFocus();
    expect(createProfessionalLink).toHaveBeenCalledWith({ title: "LinkedIn", link: "https://linkedin.com/in/ana" });
  });

  it("documento: aponta nome e número, envia o arquivo e mostra o `details` dele", async () => {
    vi.mocked(createDocument).mockRejectedValue(apiError(422, { error: { details: { image: ["Arquivo grande demais."] } } }));
    const user = await goToEntryStep(5);

    await click(user, "+ Adicionar documento");
    expect(await screen.findByText("Informe o nome do documento.")).toBeInTheDocument();
    expect(screen.getByText("Informe o número.")).toBeInTheDocument();

    const file = new File(["x"], "rg.png", { type: "image/png" });
    await user.type(input(/Nome do documento/), "RG");
    await user.type(input(/Número/), "123");
    await user.upload(input(/Arquivo/), file);
    await click(user, "+ Adicionar documento");

    expect(await screen.findByText("Arquivo grande demais.")).toBeInTheDocument();
    expect(createDocument).toHaveBeenCalledWith({ document_name: "RG", document_number: "123", image: file });
  });
});
