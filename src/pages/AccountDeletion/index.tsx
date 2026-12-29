import { useEffect } from "react";
import { Link } from "react-router-dom";
import { accountDeletionContent } from "../../content/legal/accountDeletion";
import { Markdown } from "../../components/Markdown";
import { Panel, PanelTitle } from "../CandidateKit/styles";
import { Article, Page, TopRow } from "../LegalDocument/styles";
import { DeleteAccountSection } from "./DeleteAccountSection";

/** Página pública (exigida pela Google Play): explica a exclusão da conta do Profyla. Quem está logado exclui aqui mesmo. */
export function AccountDeletionPage() {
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
      </Article>

      <Panel css={{ width: "100%", maxWidth: "820px" }}>
        <PanelTitle>Excluir agora</PanelTitle>
        <DeleteAccountSection />
      </Panel>
    </Page>
  );
}
