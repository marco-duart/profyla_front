import { PhotoUploader } from "../../components/PhotoUploader";
import { type FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../hooks/useAuth";
import { env } from "../../configs/env";
import { getAccount, updateAccount } from "../../services/account";
import { getApiErrorMessage } from "../../utils/api-error";
import { maskPhone, phoneForInput, phoneToSend } from "../../utils/masks";
import { portalAccountUrl } from "../../utils/portal";
import { Actions, Button, Field, Grid, Hero, Input, Lead, Meta, Page, Panel, PanelTitle } from "../StaffKit/styles";

export function StaffAccountPage() {
  const { currentCompany, isCompanyAdmin, portalUrl, logout, refresh } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const account = await getAccount();
      setName(account.name);
      setEmail(account.email);
      setPhone(phoneForInput(account.phone));
      setPhotoUrl(account.photo_url ?? account.avatar_url ?? null);
    }
    void load();
  }, []);

  async function handleUpdateAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const phoneValue = phoneToSend(phone);
    if (phoneValue === undefined) {
      toast.error("Digite um WhatsApp válido, com DDD.");
      return;
    }
    try {
      // O WhatsApp é do login: o servidor repassa a mudança ao Core.
      await updateAccount({ phone: phoneValue });
      await refresh();
      toast.success("Conta atualizada.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Erro ao atualizar conta."));
    }
  }

  const accountUrl = portalAccountUrl(portalUrl, env.MAAXIS_CLIENT_ID);

  return (
    <Page>
      <Hero>
        <h2>Minha conta</h2>
        <Lead>Você pode usar o mesmo e-mail e senha em outros aplicativos da M.A. Axis.</Lead>
      </Hero>

      <Panel>
        <PanelTitle>Foto de perfil</PanelTitle>
        <PhotoUploader name={name} currentUrl={photoUrl} />
      </Panel>

      <Panel>
        <PanelTitle>Dados da conta</PanelTitle>
        <Meta>
          Função em {currentCompany?.name ?? "sua empresa"}: {isCompanyAdmin ? "administrador" : "recrutador"}
        </Meta>
        <form onSubmit={handleUpdateAccount}>
          <Grid>
            <Field>
              Nome
              <Input value={name} disabled />
            </Field>
            <Field>
              E-mail
              <Input type="email" value={email} disabled />
            </Field>
            <Field>
              WhatsApp
              <Input inputMode="tel" value={phone} onChange={(event) => setPhone(maskPhone(event.target.value))} placeholder="(62) 99999-9999" />
            </Field>
          </Grid>
          <Meta>Para mudar nome, e-mail ou senha, abra "Minha conta".</Meta>
          <Actions>
            <Button type="submit" tone="brand">Salvar WhatsApp</Button>
            {accountUrl ? (
              <Button as="a" href={accountUrl} target="_blank" rel="noreferrer">Minha conta</Button>
            ) : null}
          </Actions>
        </form>
      </Panel>

      <Panel>
        <PanelTitle>Sessão</PanelTitle>
        <Actions>
          <Button tone="danger" type="button" onClick={() => void logout()}>
            Sair
          </Button>
        </Actions>
      </Panel>
    </Page>
  );
}
