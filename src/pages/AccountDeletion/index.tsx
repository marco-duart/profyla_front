import { useEffect } from "react";
import { Link } from "react-router-dom";
import { accountDeletionContent } from "../../content/legal/accountDeletion";
import { Markdown } from "../../components/Markdown";
import { useAuth } from "../../hooks/useAuth";
import { portalPrivacyUrl } from "../../utils/portal";
import { Button } from "../CandidateKit/styles";
import { Article, Page, TopRow } from "../LegalDocument/styles";

/**
 * Página pública (sem login): como pedir a exclusão da conta. A conta é a conta Maaxis: o botão leva ao portal
 * (`{portalUrl}/privacidade`), onde a exclusão é feita; o Profyla apaga os dados quando recebe o aviso.
 */
export function AccountDeletionPage() {
  const { portalUrl } = useAuth();
  const privacyUrl = portalPrivacyUrl(portalUrl);

  useEffect(() => {
    window.document.title = "Exclusão de conta - Profyla";
  }, []);

  return (
    <Page>
      <TopRow>
        <Link to="/">← Voltar</Link>
        <Link to="/privacidade">Política de Privacidade</Link>
      </TopRow>

      <Article>
        <Markdown source={accountDeletionContent} />
        {privacyUrl ? (
          <p>
            <Button as="a" tone="danger" href={privacyUrl} target="_blank" rel="noreferrer">
              Excluir minha conta no portal Maaxis
            </Button>
          </p>
        ) : null}
      </Article>
    </Page>
  );
}
