import { PhotoUploader } from "../../components/PhotoUploader";
import { formatDate } from "../../utils/format";
import { type FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  exportAccountData,
  getAccount,
  getEmailPreferences,
  updateAccount,
  updateEmailPreferences,
} from "../../services/account";
import type { EmailPreferences } from "../../services/account/dto";
import { acceptConsents, CONSENTS_CHANGED_EVENT, getConsents, revokeConsent } from "../../services/legal";
import type { Legal } from "../../services/legal/dto";
import { getApiErrorMessage } from "../../utils/api-error";
import { maskCpf, maskPhone, phoneForInput, phoneToSend } from "../../utils/masks";
import { portalBase, portalPrivacyUrl } from "../../utils/portal";
import { ConfirmDialog } from "../CandidateKit/ConfirmDialog";
import {
  Actions,
  Badge,
  Button,
  Empty,
  Field,
  FieldNote,
  Hero,
  Input,
  Item,
  ItemTop,
  Lead,
  List,
  Meta,
  Page,
  Panel,
  PanelTitle,
} from "../CandidateKit/styles";

const EMAIL_PREFERENCE_LABELS: Record<EmailPreferences.Category, { title: string; help: string }> = {
  opportunities: { title: "Novas oportunidades", help: "Aviso quando uma vaga for destacada pela equipe." },
  birthday: { title: "Aniversário", help: "Mensagem de parabéns no seu aniversário." },
  digest: { title: "Resumos e lembretes", help: "Lembretes sobre pendências e andamento das suas candidaturas." },
};

const DOCUMENT_INFO: Record<Legal.Kind, { title: string; help: string; href: string }> = {
  talent_pool: {
    title: "Banco de talentos",
    help: "Deixa as empresas que usam o Suporte Axis encontrarem o seu currículo para novas vagas. Você pode desligar quando quiser.",
    href: "/banco-de-talentos",
  },
  assessment_notice: {
    title: "Aviso dos testes comportamentais (DISC e Eneagrama)",
    help: "Necessário para fazer os testes comportamentais.",
    href: "/aviso-testes",
  },
};


export function CandidateAccountPage() {
  const { portalUrl, logout, refresh } = useAuth();
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [cpf, setCpf] = useState<string>("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [emailPrefs, setEmailPrefs] = useState<EmailPreferences.Preferences | null>(null);
  const [consents, setConsents] = useState<Legal.ConsentItem[]>([]);
  const [pendingRevoke, setPendingRevoke] = useState<Legal.Kind | null>(null);
  const [revoking, setRevoking] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    async function load() {
      const account = await getAccount();
      setName(account.name);
      setEmail(account.email);
      setPhone(phoneForInput(account.phone));
      setCpf(account.cpf ? maskCpf(account.cpf) : "");
      setPhotoUrl(account.photo_url ?? account.avatar_url ?? null);
      const result = await getConsents();
      setConsents(result.documents);
      setEmailPrefs((await getEmailPreferences()).preferences);
    }

    load().catch(() => toast.error("Não foi possível carregar os dados da sua conta."));

    // Outras telas podem aceitar um aviso enquanto esta está aberta: mantém a lista em dia.
    const refreshConsents = () => getConsents().then((result) => setConsents(result.documents)).catch(() => undefined);
    window.addEventListener(CONSENTS_CHANGED_EVENT, refreshConsents);
    return () => window.removeEventListener(CONSENTS_CHANGED_EVENT, refreshConsents);
  }, []);

  async function handleUpdateAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sendPhone = phoneToSend(phone);
    if (sendPhone === undefined) {
      toast.error("Digite um WhatsApp válido, com DDD.");
      return;
    }
    setSaving(true);
    try {
      await updateAccount({ name: name.trim(), phone: sendPhone });
      await refresh();
      toast.success("Conta atualizada.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível atualizar a conta."));
    } finally {
      setSaving(false);
    }
  }

  async function handleAccept(kind: Legal.Kind) {
    try {
      const result = await acceptConsents([kind]);
      setConsents(result.documents);
      window.dispatchEvent(new Event(CONSENTS_CHANGED_EVENT));
      toast.success("Pronto, salvamos a sua escolha.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível salvar a sua escolha."));
    }
  }

  async function toggleEmailPreference(category: EmailPreferences.Category, enabled: boolean) {
    const previous = emailPrefs;
    setEmailPrefs((current) => (current ? { ...current, [category]: enabled } : current));
    try {
      setEmailPrefs((await updateEmailPreferences({ [category]: enabled })).preferences);
    } catch (error) {
      setEmailPrefs(previous);
      toast.error(getApiErrorMessage(error, "Não foi possível salvar a preferência."));
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const blob = await exportAccountData();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `profyla-meus-dados-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Arquivo gerado.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível exportar seus dados."));
    } finally {
      setExporting(false);
    }
  }

  async function confirmRevoke() {
    if (!pendingRevoke) return;
    setRevoking(true);
    try {
      const result = await revokeConsent(pendingRevoke);
      setConsents(result.documents);
      setPendingRevoke(null);
      toast.success("Pronto, salvamos a sua escolha.");
      window.dispatchEvent(new Event(CONSENTS_CHANGED_EVENT));
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Não foi possível salvar a sua escolha."));
    } finally {
      setRevoking(false);
    }
  }

  const portalHome = portalBase(portalUrl);
  const privacyUrl = portalPrivacyUrl(portalUrl);

  return (
    <Page>
      <Hero>
        <h2>Conta</h2>
        <Lead>Seus dados de acesso e a sua privacidade.</Lead>
      </Hero>

      <Panel>
        <PanelTitle>Foto de perfil</PanelTitle>
        <PhotoUploader name={name} currentUrl={photoUrl} />
      </Panel>

      <Panel>
        <PanelTitle>Dados da conta</PanelTitle>
        <FieldNote>
          Estes dados são da sua conta Maaxis e valem para todos os sistemas da Maaxis que você usa.
          {portalHome ? (
            <>
              {" "}
              Para trocar o e-mail ou a senha, abra a{" "}
              <a href={portalHome} target="_blank" rel="noreferrer">Minha conta Maaxis</a>.
            </>
          ) : null}
        </FieldNote>
        <form onSubmit={handleUpdateAccount}>
          <Field>
            Nome
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          </Field>
          <Field>
            E-mail
            <Input type="email" value={email} disabled />
          </Field>
          <Field>
            WhatsApp
            <Input
              type="tel"
              inputMode="tel"
              placeholder="(62) 99999-9999"
              value={phone}
              onChange={(event) => setPhone(maskPhone(event.target.value))}
            />
          </Field>
          <Field>
            CPF
            <Input value={cpf} disabled />
          </Field>
          <Button type="submit" tone="brand" disabled={saving}>
            {saving ? "Salvando..." : "Salvar dados"}
          </Button>
        </form>
        <Actions>
          <Button type="button" onClick={() => void logout()}>Sair</Button>
        </Actions>
      </Panel>

      <Panel>
        <PanelTitle>Preferências de e-mail</PanelTitle>
        <FieldNote>E-mails importantes da conta (acesso, andamento de processos) sempre são enviados.</FieldNote>
        {emailPrefs
          ? (Object.keys(EMAIL_PREFERENCE_LABELS) as EmailPreferences.Category[]).map((category) => (
              <label key={category} style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <input
                  type="checkbox"
                  checked={emailPrefs[category]}
                  onChange={(event) => void toggleEmailPreference(category, event.target.checked)}
                  style={{ marginTop: "4px" }}
                />
                <span>
                  <strong>{EMAIL_PREFERENCE_LABELS[category].title}</strong>
                  <br />
                  <FieldNote>{EMAIL_PREFERENCE_LABELS[category].help}</FieldNote>
                </span>
              </label>
            ))
          : null}
      </Panel>

      <Panel>
        <PanelTitle>Privacidade e dados</PanelTitle>
        <Lead>Você é dono dos seus dados: pode baixar uma cópia, mudar as suas escolhas ou excluir a conta.</Lead>

        <h3>Minhas escolhas</h3>
        {consents.length === 0 ? (
          <Empty>Nenhuma escolha para mostrar.</Empty>
        ) : (
          <List>
            {consents.map((consent) => {
              const info = DOCUMENT_INFO[consent.kind];
              return (
                <Item key={consent.kind}>
                  <ItemTop>
                    <strong>{info.title}</strong>
                    <Badge tone={consent.accepted ? "positive" : "neutral"}>{consent.accepted ? "Ligado" : "Desligado"}</Badge>
                  </ItemTop>
                  <Meta>{info.help}</Meta>
                  {consent.accepted ? <Meta>Desde {formatDate(consent.accepted_at)}</Meta> : null}
                  <Actions>
                    {consent.accepted ? (
                      <Button type="button" tone="danger" onClick={() => setPendingRevoke(consent.kind)}>
                        Desligar
                      </Button>
                    ) : (
                      <Button type="button" tone="brand" onClick={() => void handleAccept(consent.kind)}>
                        Ligar
                      </Button>
                    )}
                    <Button as={Link} to={info.href}>Ler o texto</Button>
                  </Actions>
                </Item>
              );
            })}
          </List>
        )}

        <h3>Baixar meus dados</h3>
        <FieldNote>Um arquivo com tudo o que o Profyla guarda sobre você: perfil, currículo, candidaturas, testes e escolhas.</FieldNote>
        <Actions>
          <Button type="button" onClick={() => void handleExport()} disabled={exporting}>
            {exporting ? "Gerando..." : "Baixar meus dados"}
          </Button>
        </Actions>

        <h3>Excluir minha conta</h3>
        <FieldNote>
          A conta é a mesma para todos os sistemas da Maaxis, por isso a exclusão é feita na página de privacidade da sua
          conta Maaxis. Seus dados pessoais são anonimizados e essa ação não pode ser desfeita.
        </FieldNote>
        <Actions>
          {privacyUrl ? (
            <Button as="a" href={privacyUrl} target="_blank" rel="noreferrer" tone="danger">
              Excluir minha conta
            </Button>
          ) : (
            <Button as={Link} to="/exclusao-de-conta" tone="danger">
              Como excluir minha conta
            </Button>
          )}
        </Actions>
      </Panel>

      <ConfirmDialog
        open={pendingRevoke !== null}
        title="Desligar esta escolha"
        message={
          pendingRevoke === "assessment_notice"
            ? "Sem este aviso aceito você não poderá fazer os testes comportamentais. Você pode ligar de novo quando quiser."
            : "Seu currículo deixa de aparecer no banco de talentos das empresas. Você pode ligar de novo quando quiser."
        }
        confirmLabel="Desligar"
        confirming={revoking}
        onConfirm={() => void confirmRevoke()}
        onCancel={() => setPendingRevoke(null)}
      />
    </Page>
  );
}
