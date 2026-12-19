# Segurança

Revisão feita em 19/12/2026.

## O que foi corrigido no código

| Risco | Correção |
| --- | --- |
| **XSS por dados importados.** Um backup `.json` adulterado podia colocar HTML em campos que iam direto para a tela (quantidades, estoque). | Todo dado lido do aparelho, da nuvem ou de um backup passa por validação (`limpaEstado`, `limpaProd`, `limpaVenda`...). Números viram números, textos têm tamanho máximo, IDs e datas são conferidos. Textos são sempre escapados antes de virar HTML. |
| **Poluição de protótipo.** Produto ou dia com nome `__proto__` podia corromper os objetos do app. | Chaves proibidas são recusadas e os mapas internos usam `Object.create(null)`. |
| **Consulta insegura de tabelas.** Forma de pagamento desconhecida (ex.: `constructor`) era lida das tabelas internas. | Consultas só aceitam chaves próprias (`corDe`, `pagDe`). |
| **CSV injection.** Nomes começando com `=`, `+`, `-` ou `@` viravam fórmula no Excel. | Esses valores são prefixados com `'` na planilha exportada. |
| **Backup gigante.** | Arquivos acima de 20 MB são recusados. |
| **Dados na nuvem ficavam no aparelho depois de sair da conta.** | "Sair da conta" agora apaga o cache local do Firestore. |
| **Senha fraca na criação da conta.** | Mínimo de 8 caracteres para criar conta. |
| **Sem cabeçalhos de segurança.** | `vercel.json` define Content-Security-Policy (só scripts do próprio site e do Firebase), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` e `Permissions-Policy`. |

## Regras do Firestore

Cada conta só lê e grava em `/lojas/{seu-uid}/...` (veja `firestore.rules`). As regras de teste, que deixavam qualquer pessoa acessar o banco, foram substituídas.

## Recomendações que dependem do console

- **Desativar novos cadastros** (Authentication → Configurações → Ações do usuário → desmarcar "Ativar criação"), depois de criar a conta da loja. Sem isso, qualquer pessoa pode criar uma conta e gastar a cota gratuita do seu projeto, mesmo sem ver os seus dados.
- **Restringir a chave da API** no Google Cloud Console (Credenciais → chave do navegador) ao domínio `minhas-vendas-five.vercel.app`.
- Opcional: ativar o **App Check** para aceitar só requisições vindas do app.

## Limites conhecidos

- No modo sem nuvem, os dados ficam no `localStorage` do aparelho, sem criptografia. Quem tiver acesso ao aparelho desbloqueado consegue lê-los.
- O SDK do Firebase é carregado do `gstatic.com` (versão fixa 10.14.1), sem verificação de integridade (SRI), porque módulos importados dinamicamente não aceitam SRI.
