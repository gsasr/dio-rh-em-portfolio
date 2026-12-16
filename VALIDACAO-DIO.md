# Validação do RH em Portfólio

Em 16/12/2026, o MVP foi avaliado na prévia do Lovable com duas contas de teste e dois cases sintéticos privados.

| Teste | Resultado observado |
|---|---|
| Cadastro e entrega dos e-mails | Os dois cadastros produziram e-mails de confirmação. O painel do backend registrou as duas contas como confirmadas. |
| Confirmação da conta A | O login falhou antes da confirmação e funcionou após a abertura do link. |
| Confirmação da conta B | O link mostrou um erro de expiração quando aberto. O backend já registrava a conta como confirmada e o login funcionou. A causa do consumo antecipado do link ficou sem confirmação. |
| Persistência | Cada conta criou um case privado. A conta A voltou a ver o próprio case depois de sair e entrar novamente. |
| Isolamento | Os links diretos dos cases privados foram bloqueados nos dois sentidos entre as contas, com a mensagem “Case não encontrado”. Sem autenticação, o link do case de A também foi bloqueado. |
| RLS em projetos | O painel mostrou cinco políticas ativas. A atualização exige o proprietário e a leitura anônima exige publicação explícita. |
| Análise estática | As verificações automáticas e avançadas do Lovable foram concluídas e a tela de achados exibiu zero ocorrências. |

A cópia preparada para o GitHub também foi verificada no Windows com Bun 1.4.5. A instalação usou o arquivo de lock, a suíte passou com 6 testes em 2 arquivos e o build de produção foi concluído.

## Pontos de melhoria

- Adicionar reenvio da confirmação, recuperação de senha e tratamento explícito para links de uso único já consumidos ou expirados.
- Limitar a publicação a uma lista explícita de campos. Na migração revisada, a leitura anônima de um case publicado cobre a linha inteira, inclusive o identificador do proprietário e o conteúdo integral de `case_data`.

Use dados fictícios na demonstração. Os testes foram feitos na prévia e cobriram os fluxos descritos acima.
