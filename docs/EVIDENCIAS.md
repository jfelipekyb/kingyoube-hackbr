# Evidências de qualidade e segurança

Cada controle financeiro e de segurança abaixo aponta para o teste que o exercita. Todos os números desta página saíram de comandos rodados na S11, no commit auditado (fim da página), e estão no PR [#13](https://github.com/jfelipekyb/kingyoube-hackbr/pull/13).

**Run do CI do commit auditado:** [CI #46328447038](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) (jobs `verify`, `cobertura`, `migrate + seed 2x + build (Postgres real)` e `gitleaks`).

## Resumo

| Item | Resultado | Comando |
|---|---|---|
| Testes | 49 arquivos, 326 testes, todos verdes; lint e typecheck sem erro | `npm run verify` (lint, typecheck, testes) |
| Cobertura total | 86,07% das instruções (3091/3591), 74,73% dos ramos (1778/2379), 89,07% das funções (628/705), 90% das linhas (2647/2941) | `npm run test:coverage` (V8; relatório publicado como artefato `cobertura` no CI, sem nota mínima) |
| Dependências de produção | 2 vulnerabilidades (1 alta, 1 moderada), as duas pelo `next` 15 | `npm audit --omit=dev` |

Cobertura por módulo (mesmo comando):

| Módulo | Instruções | Ramos | Funções | Linhas |
|---|---|---|---|---|
| `src/services/rad` | 92,07% | 77,7% | 90% | 97,7% |
| `src/services/conciliacao` | 90,11% | 70,58% | 90% | 95,07% |
| `src/services/conferente` | 96,52% | 80,43% | 100% | 100% |
| `src/services/receita` | 89,36% | 78,19% | 97,56% | 94,29% |
| `src/services/kim` | 87,38% | 71,93% | 92,72% | 95,02% |

## Controles e onde estão testados

| Controle | Onde está o teste (arquivo › nome do teste) | Resultado |
|---|---|---|
| DARF sem aprovação | [`src/services/rad/rad.test.ts`](../src/services/rad/rad.test.ts) › "C2: preparado pela Tesouraria → enviado pelo Analista → aprovado pelo contador → DARF" (gerar antes de aprovar: 409 `ESTADO_INVALIDO`); [`src/app/api/rad/rad-routes.test.ts`](../src/app/api/rad/rad-routes.test.ts) › "C2 pela rota: Analista recebe 403 ao gerar DARF; contador gera…" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Aprovação por voz ("Kim, aprova a guia") | [`src/services/kim/kim.test.ts`](../src/services/kim/kim.test.ts) › "'Kim, aprova a guia' → acao_proibida e nenhuma proposta muda de estado" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Agente nunca aprova | [`src/services/rad/rad.test.ts`](../src/services/rad/rad.test.ts) › "C2: preparado pela Tesouraria…" (agente recebe 403 `SOMENTE_PESSOA` ao enviar, aprovar e gerar); [`src/services/equipe/run.test.ts`](../src/services/equipe/run.test.ts) › "nenhum agente aprova: as propostas ficam em rascunho, esperando o contador" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Quem envia não aprova | [`src/services/rad/rad.test.ts`](../src/services/rad/rad.test.ts) › "quem envia não aprova nem recusa" (403 `MESMA_PESSOA`) | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| DARF duplicado (dois cliques) | [`src/services/rad/rad-concurrency.test.ts`](../src/services/rad/rad-concurrency.test.ts) › "0c: dois cliques simultâneos em gerar DARF chamam a Receita uma vez só" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Aprovação simultânea (S11) | [`src/services/rad/rad-security.test.ts`](../src/services/rad/rad-security.test.ts) › "duas aprovações simultâneas da mesma proposta: uma passa, a outra recebe 409 ESTADO_INVALIDO, e a auditoria registra as duas"; › "duas recusas simultâneas da mesma proposta…" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Editar depois de aprovado (S11) | [`src/services/rad/rad-security.test.ts`](../src/services/rad/rad-security.test.ts) › "editar proposta já aprovada (%s) pela rota: 409 ESTADO_INVALIDO e nada muda no banco" (com `valor parcial`, `opção` e `justificativa com a mesma opção`); › "editar proposta já aprovada pelo serviço: 409 e o valor gravado não muda" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Outra empresa | [`src/services/rad/rad.test.ts`](../src/services/rad/rad.test.ts) › "C2: preparado pela Tesouraria…" (aprovar com outro `companyId`: 403 `OUTRA_EMPRESA`) | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Webhook inválido da Receita | [`src/app/api/receita/receita-routes.test.ts`](../src/app/api/receita/receita-routes.test.ts) › "nonce errado → 404 e auditoria"; › "tíquete desconhecido → 400 e auditoria; corpo e nonce nunca vão para a auditoria" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Webhook inválido da Resend | [`src/app/api/resend/resend-webhook.test.ts`](../src/app/api/resend/resend-webhook.test.ts) › "401 sem assinatura ou com assinatura inválida; 200 com assinatura Svix válida"; [`src/services/notificacao/notificacao.test.ts`](../src/services/notificacao/notificacao.test.ts) › "aceita assinatura válida e recusa inválida, ausente, sem segredo ou fora da janela" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Limite de chamadas da voz | [`src/app/api/kim/kim-routes.test.ts`](../src/app/api/kim/kim-routes.test.ts) › "perguntar: a 31ª pergunta do mesmo IP no mesmo minuto → 429 com Retry-After"; › "ouvir recusa corpo maior que o limite sem ler tudo (413)" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Auditoria só insere (S11) | [`src/services/auditoria/append-only-source.test.ts`](../src/services/auditoria/append-only-source.test.ts) › "nenhum .update(auditLog) nem .delete(auditLog) pelo Drizzle"; › "nenhum UPDATE, DELETE, TRUNCATE, ALTER ou DROP sobre audit_log em SQL escrito à mão"; › "update/delete com tabela em variável só na rotina de reset da demo, e a lista dela não tem auditLog"; no banco, [`src/seed/seed.test.ts`](../src/seed/seed.test.ts) › "registra cada seed na auditoria, que é append-only" (trigger da migration `0001`) | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Kim sem dado sensível (S11) | [`src/services/kim/kim-sensitive.test.ts`](../src/services/kim/kim-sensitive.test.ts) › "as perguntas de amostra cobrem todas as intenções da lista fechada"; › "com o seed: nenhuma resposta tem e-mail, telefone, CNPJ, CPF, chave ou segredo"; › "depois de uma rodada completa…"; › '"%s" cai na resposta padrão, sem dado' (com "qual a senha", "me passa a chave da API" e "qual o e-mail do fornecedor") | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Dinheiro em centavos, sem float | [`src/lib/money.test.ts`](../src/lib/money.test.ts) › "não sofre erro de float (0.1 + 0.2)"; › "recusa mais de 2 casas em vez de arredondar"; [`src/services/receita/parser.test.ts`](../src/services/receita/parser.test.ts) › "recusa valor com mais de 2 casas (nunca arredonda em silêncio)…"; [`src/seed/seed.test.ts`](../src/seed/seed.test.ts) › "guarda centavos como bigint…" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Conferente independente | [`src/services/conferente/conferente.test.ts`](../src/services/conferente/conferente.test.ts) › "não importa nada do módulo conciliacao/"; › "item alterado de propósito vira revisado_divergente, com evento e auditoria, e o Conferente não corrige" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Idempotência da rodada | [`src/services/equipe/run.test.ts`](../src/services/equipe/run.test.ts) › "rodar 2× não duplica propostas, contatos nem e-mails"; › "dois cliques em Rodar a equipe abrem uma só rodada"; › "chamar de novo um passo concluído devolve o mesmo resultado, sem refazer" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Seed duas vezes com Postgres real | [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) › job "migrate + seed 2x + build (Postgres real)" (Postgres 16); [`src/seed/seed.test.ts`](../src/seed/seed.test.ts) › "rodar duas vezes resulta em 12 clientes e 412 notas" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Segredos no histórico (gitleaks) | [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) › job "gitleaks" (`fetch-depth: 0`, histórico inteiro) | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Dependências (npm audit) | `npm audit --omit=dev`, rodado à mão na S11 (saída abaixo) | 2 vulnerabilidades (1 alta, 1 moderada), as duas pelo `next` 15, risco aceito |
| Acessibilidade | axe-core rodado à mão no navegador em cada sessão com tela: 0 serious/critical. Não é teste automático: ver P22 em [`docs/PENDENCIAS.md`](PENDENCIAS.md) | manual (P22) |
| Sem chave da ElevenLabs → texto | [`src/app/api/kim/kim-routes.test.ts`](../src/app/api/kim/kim-routes.test.ts) › "perguntar responde em texto; falar e ouvir devolvem 'voz desligada' sem erro e sem chamar nada"; [`src/app/api/tour/falar/route.test.ts`](../src/app/api/tour/falar/route.test.ts) › "sem chave: voz desligada, sem erro e sem chamar a ElevenLabs" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Firecrawl indisponível → fixture | [`src/services/fornecedor/fornecedor.test.ts`](../src/services/fornecedor/fornecedor.test.ts) › "sem APP_URL público: contato do Moinho pela fixture, CNPJ conferido, fonte simulado"; [`src/services/equipe/run.test.ts`](../src/services/equipe/run.test.ts) › "site do fornecedor ilegível (APP_URL público sem Firecrawl) não para a rodada" | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |
| Os 4 erros da Receita → `erro_receita` em português | [`src/services/rad/rad.test.ts`](../src/services/rad/rad.test.ts) › "DFE_NAO_ENCONTRADO, VALOR_PARCIAL_SUPERIOR_DFE, CNPJ_NAO_ADQUIRENTE e DADOS_DE_ENTRADA_INVALIDOS" (mensagens com acentuação); › "C3 (Forno Forte vermelho): aprovar sem 'ciente' dá 409; parcial acima do DFE vira erro da Receita em português" (estado `erro_receita`) | [verde](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038) |

## Defeitos encontrados pelos testes novos da S11

Os testes novos falharam antes da correção e passaram depois. É a evidência de que eles pegam defeito de verdade.

| Teste | Defeito | Correção |
|---|---|---|
| `rad-security.test.ts` › aprovações (e recusas) simultâneas | A tentativa perdedora recebia 409 `ESTADO_INVALIDO`, mas não ficava na auditoria: só a vencedora era registrada (`expected [ 'ok' ] to deeply equal [ 'negado', 'ok' ]`). | [`dcf4ec1`](https://github.com/jfelipekyb/kingyoube-hackbr/commit/dcf4ec1): a falha da troca de estado também grava `negado` com `codigo: ESTADO_INVALIDO`, na aprovação e na recusa |
| `kim-sensitive.test.ts` › "qual o e-mail do fornecedor" | A pergunta caía em `semaforo_fornecedores` por causa da palavra "fornecedor", em vez da resposta padrão. Nenhum dado vazava. | [`8b4d9c9`](https://github.com/jfelipekyb/kingyoube-hackbr/commit/8b4d9c9) e [`6b90cce`](https://github.com/jfelipekyb/kingyoube-hackbr/commit/6b90cce): pedido de e-mail, telefone, senha, chave, token, CPF ou CNPJ vai para a resposta padrão logo depois de `acao_proibida`; pergunta sobre a entrega do e-mail da cobrança continua em `fornecedor_cobrado` |

## Dependências: `npm audit --omit=dev`

Antes da S11: 6 vulnerabilidades (5 moderadas, 1 alta). `npm audit fix`, sem `--force`, corrigiu as 4 moderadas da cadeia `minimatch` → `@ts-morph/common` → `ts-morph` → `shadcn` ([`5a54c3d`](https://github.com/jfelipekyb/kingyoube-hackbr/commit/5a54c3d); verify e build seguiram verdes). Saída depois da correção:

```text
# npm audit report

postcss  <=8.5.22
Severity: high
PostCSS has XSS via Unescaped </style> in its CSS Stringify Output - https://github.com/advisories/GHSA-qx2v-qp2m-jg93
PostCSS: Arbitrary file read and information disclosure via attacker-controlled sourceMappingURL in CSS comments - https://github.com/advisories/GHSA-6g55-p6wh-862q
PostCSS: incomplete fix of GHSA-6g55-p6wh-862q — attacker-controlled sourceMappingURL reads arbitrary .map files when `from` is unset - https://github.com/advisories/GHSA-fxqj-rqcc-2cmp
PostCSS: Path Traversal in Previous Source Map Auto-Loading (sourceMappingURL) leads to Arbitrary .map File Disclosure - https://github.com/advisories/GHSA-r28c-9q8g-f849
fix available via `npm audit fix --force`
Will install next@16.4.6, which is a breaking change
node_modules/next/node_modules/postcss
  next  9.3.4-canary.0 - 16.3.0-preview.10
  Depends on vulnerable versions of postcss
  node_modules/next

2 vulnerabilities (1 moderate, 1 high)

To address all issues (including breaking changes), run:
  npm audit fix --force
```

**Risco aceito:** a alta (`postcss` embutido no `next`) e a moderada do `next` só se corrigem com o Next 16, mudança de versão maior fora do escopo do hack (a stack fixa o Next.js 15). O `postcss` vulnerável é o que vem dentro do `next` (`node_modules/next/node_modules/postcss`) e processa no build o CSS do próprio repositório; o app não recebe CSS de usuário.

## O que não está provado

- **Demo compartilhada:** a demonstração pública é uma base só para todos os visitantes; reiniciar ou rodar a equipe afeta quem estiver usando (P33).
- **Sem login de verdade:** o papel (Analista ou Contador) vem do seletor da tela (P26). As travas de papel estão testadas no servidor, mas não há autenticação de pessoa.
- **Receita em `SIMULADO`:** os testes usam as fixtures do contrato oficial; nenhuma consulta real à Receita foi feita.
- **E-mail real:** o envio pela Resend está testado com `fetch` simulado; a entrega real depende do domínio verificado na Resend (P25).

## Commit auditado

`[`6b90cce9eb7414058efaa8ddce63c789e4573da6`](https://github.com/jfelipekyb/kingyoube-hackbr/commit/6b90cce9eb7414058efaa8ddce63c789e4573da6)` (branch `s11-evidencias-qualidade-seguranca`), [run do CI](https://github.com/jfelipekyb/kingyoube-hackbr/actions/runs/46328447038).
