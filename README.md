# Minhas vendas

App de caixa (PWA) para registrar vendas pelo celular, controlar estoque e fechar o dia.

- **Vender**: produtos com foto e categoria, carrinho, Pix / dinheiro (com troco) / cartão / fiado, desconto e venda avulsa.
- **Estoque**: cadastro de produtos, entrada de mercadoria e alerta de estoque baixo.
- **Hoje**: resumo do dia (total, ticket médio, lucro estimado, pagamentos, categorias, mais vendidos, horários) e botão **Finalizar o dia**.
- **Histórico**: dias finalizados agrupados por mês.
- **Sincronização**: vários aparelhos na mesma conta, via Firebase (Auth + Firestore), funcionando também sem internet.

Publicado em: https://minhas-vendas-five.vercel.app

## Estrutura

| Arquivo | Para que serve |
| --- | --- |
| `index.html` | Página e estilos |
| `app.js` | Toda a lógica do app (sem dependências, sem build) |
| `config.js` | Configuração pública do projeto Firebase |
| `sw.js` | Service worker (funciona offline) |
| `manifest.webmanifest`, `icon.svg`, `apple-touch-icon.png` | Instalação como app |
| `vercel.json` | Cabeçalhos de segurança e cache na Vercel |
| `firestore.rules` | Regras de segurança do Firestore (cópia das que estão publicadas) |

## Rodar localmente

Qualquer servidor estático serve, por exemplo:

```bash
npx serve .
```

## Publicar

```bash
npx vercel --prod
```

## Firebase

1. Authentication → ative **E-mail/senha**.
2. Firestore → publique as regras de `firestore.rules`.
3. Coloque a configuração do app Web em `config.js`.

A `apiKey` do Firebase não é secreta: ela só identifica o projeto. Quem protege os dados são as regras do Firestore e o login. Veja `SECURITY.md`.

## Turnos

Na aba Vender, quem chega toca em **Abrir turno** e informa o nome e o troco da gaveta. Toda venda fica marcada com o turno aberto. Em **Encerrar** aparece o resumo do turno, com o dinheiro que deve estar na gaveta (troco + vendas em dinheiro) e um campo para conferir o valor contado. A aba Hoje e o fechamento do dia mostram os turnos separados. Os turnos ficam em `lojas/{uid}/turnos` no Firestore.

## Caixas por setor (Frios e Sorvetes)

No topo há uma chave para escolher o caixa: **Frios** ou **Sorvetes**. Cada aparelho lembra a última escolha. Cada setor tem os próprios produtos, turno aberto, vendas, meta, fechamento do dia, resumo impresso e histórico. O caixa Sorvetes aparece em rosa para não confundir.

- Produtos e vendas de antes da mudança ficam em **Frios**.
- Para levar produtos para Sorvetes: Estoque → Categorias → **Mover** (a categoria inteira), ou Editar → Setor (um produto).
- No Firestore, o fechamento de Frios continua com o id do dia (`2026-12-27`) e o de Sorvetes usa `2026-12-27_sorvetes`. Vendas e entradas têm o campo `se`, produtos e turnos o campo `setor`.
