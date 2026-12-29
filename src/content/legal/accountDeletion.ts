// Orientações públicas para pedir a exclusão da conta (a loja de apps exige uma página pública com isso).
// Markdown restrito: títulos, listas e parágrafos (ver utils/markdown.ts). Quem apaga é a API (`DELETE /api/account`): a
// lista do que some e do que fica tem de bater com ela.
export const ACCOUNT_DELETION_UPDATED_AT = "29 de dezembro de 2026";

export const accountDeletionContent = `# Exclusão de conta no Profyla

Última atualização: ${ACCOUNT_DELETION_UPDATED_AT}.

Você exclui a sua conta do Profyla dentro do próprio Profyla, no aplicativo ou no site. O seu e-mail e a sua senha também são apagados, a não ser que você os use em outro aplicativo da M.A. Axis ou faça parte de uma empresa cadastrada.

## 1. Pelo aplicativo

- Entre no Profyla e abra a aba Perfil.
- Toque em "Excluir minha conta do Profyla".
- Digite EXCLUIR e confirme.

## 2. Pelo site

- Entre no Profyla, no fim desta página ou em profyla.app.br, na página Conta, em "Excluir minha conta do Profyla".
- Digite EXCLUIR e confirme.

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
- os resultados dos testes DISC, DISC aprofundado e Eneagrama;
- as notificações;
- os textos livres das suas candidaturas: comentários de recrutadores, mensagens de entrevista e respostas de formulários.

Anonimizamos: o seu nome, e-mail, CPF, telefone e demais dados de identificação deixam de existir na conta, que passa a se chamar "Usuário anonimizado".

Mantemos, sem identificar você: apenas o histórico numérico das candidaturas (etapa, datas e resultado), para estatísticas do processo seletivo. Registros de acesso podem ser guardados pelo prazo exigido em lei (Marco Civil da Internet).

## 5. Antes de pedir

- A exclusão é definitiva: não dá para desfazer nem recuperar a conta.
- As candidaturas em andamento deixam de ter os seus dados, e os recrutadores não conseguem mais falar com você por elas.
- A exclusão vale só para o Profyla. Os seus dados em outros aplicativos da M.A. Axis não mudam.
- Se você também trabalha na equipe de uma empresa no Profyla, apagamos só os seus dados de candidato. O acesso à empresa e os dados de trabalho continuam.
- Se quiser guardar uma cópia dos seus dados do Profyla, use antes "Baixar meus dados" na página Conta.
- Você pode usar o mesmo e-mail para criar uma nova conta depois.

## 6. Dúvidas

Fale com a gente em [maaxis.tech@gmail.com](mailto:maaxis.tech@gmail.com). Para saber como tratamos os seus dados, leia a [Política de Privacidade](/privacidade).
`;
