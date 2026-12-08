// Orientações públicas para pedir a exclusão da conta (a loja de apps exige uma página pública com isso).
// Markdown restrito: títulos, listas e parágrafos (ver utils/markdown.ts). A conta do Profyla é a conta Maaxis: a exclusão
// acontece no portal da conta e o Profyla anonimiza os dados quando recebe o aviso (profyla_api, evento core.user.deleted).
export const ACCOUNT_DELETION_UPDATED_AT = "8 de dezembro de 2026";

export const accountDeletionContent = `# Exclusão de conta no Profyla

Última atualização: ${ACCOUNT_DELETION_UPDATED_AT}.

Para entrar no Profyla você usa a sua conta Maaxis, a mesma de outros sistemas da Maaxis. Por isso a exclusão da conta é feita no portal da conta Maaxis, e o Profyla apaga os seus dados quando recebe o aviso de exclusão.

## 1. Pelo aplicativo ou pelo site

- Entre no Profyla (no app ou em profyla.app.br) e abra a página Conta.
- Toque em "Excluir minha conta". Ela abre o portal da conta Maaxis, na página "Privacidade".
- No portal, siga as instruções para excluir a conta e confirme.

## 2. Direto no portal da conta Maaxis

- Abra o portal da conta Maaxis e entre com a sua conta.
- Vá até "Privacidade" e escolha excluir a conta.

## 3. Por e-mail

Use esta opção se você não consegue entrar (perdeu o acesso à conta) ou se prefere pedir a um atendente.

- Escreva para [maaxis.tech@gmail.com](mailto:maaxis.tech@gmail.com) com o assunto "Exclusão de conta Profyla".
- Envie o pedido a partir do e-mail cadastrado na sua conta. É assim que confirmamos que a conta é sua. Se o e-mail for outro, podemos pedir uma confirmação adicional.
- Informe o seu nome completo, como está no cadastro.
- Nunca envie a sua senha por e-mail. Nós não pedimos senha.
- Respondemos em até 15 dias, confirmando a exclusão ou explicando o que falta.

## 4. O que acontece com os seus dados

Apagamos:

- o seu perfil e o currículo, incluindo o arquivo em PDF, a foto e os documentos anexados;
- experiências, formação, habilidades, conhecimentos e links;
- os resultados dos testes DISC e Eneagrama;
- as notificações;
- os textos livres das suas candidaturas: comentários de recrutadores, mensagens de entrevista e respostas de formulários.

Anonimizamos: o seu nome, e-mail, CPF, telefone e demais dados de identificação deixam de existir na conta, que passa a se chamar "Usuário anonimizado".

Mantemos, sem identificar você: apenas o histórico numérico das candidaturas (etapa, datas e resultado), para estatísticas do processo seletivo. Registros de acesso podem ser guardados pelo prazo exigido em lei (Marco Civil da Internet).

## 5. Antes de pedir

- A exclusão é definitiva: não dá para desfazer nem recuperar a conta.
- As candidaturas em andamento deixam de ter os seus dados, e os recrutadores não conseguem mais falar com você por elas.
- Excluir a conta Maaxis vale para todos os sistemas da Maaxis que você usa com ela.
- Se quiser guardar uma cópia dos seus dados do Profyla, use antes "Baixar meus dados" na página Conta.
- Você pode usar o mesmo e-mail para criar uma nova conta depois.

## 6. Dúvidas

Fale com a gente em [maaxis.tech@gmail.com](mailto:maaxis.tech@gmail.com). Para saber como tratamos os seus dados, leia a [Política de Privacidade](/privacidade).
`;
