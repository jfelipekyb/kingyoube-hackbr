# KingYouBe · Equipe CBS

> O escritório contábil não precisa de mais um sistema. Precisa de uma equipe.

Projeto da **KingYouBe** no **Hack Brasil 2026**.

**Demonstração pública:** https://hackbrasil.kingyoube.com · roteiro guiado em [/demo](https://hackbrasil.kingyoube.com/demo)

## Como avaliar em 3 minutos

1. Abra a demo e clique em "Ver resultados prontos".
2. Carteira: a Padaria Boa Massa no topo, com o dinheiro em risco.
3. Pergunte à Kim "o que eu preciso decidir hoje?".
4. RAD: a Takara prepara a guia, a Ana envia e o servidor não deixa ela aprovar; o Carlos, contador, testa "Gerar DARF antes da aprovação" (recusado), depois aprova e gera o DARF.
5. Auditoria: use o filtro "Bloqueadas" para ver as tentativas recusadas pelo servidor.
6. Equipe: horas devolvidas e o valor em R$ (projeção).

A demonstração é compartilhada; se encontrar algo diferente, use Reiniciar demonstração.

![Tour da Equipe CBS: os 8 passos da primeira visita](docs/img/tour.gif)

> Dados simulados — não é consulta real à Receita. A base é fictícia (12 clientes, 412 notas, empresas inventadas) e a Receita roda em modo `SIMULADO`, com respostas tiradas do contrato oficial. Toda tela mostra esse aviso.

## O problema

Escritório contábil não acha gente. Quem ele tem passa o dia conferindo nota por nota, um trabalho repetitivo que desperdiça quem sabe pensar.

A reforma tributária criou mais trabalho. A Receita Federal agora apura a CBS de cada nota fiscal e publica o resultado por API: débitos, créditos, pagamentos e recolhimentos. Alguém precisa conferir isso com as notas, cliente por cliente. Quando o fornecedor não recolhe a parte dele, o crédito do cliente fica travado. A Receita já disponibiliza, desde novembro de 2026, a API para o comprador recolher no lugar do fornecedor (recolhimento pelo adquirente, RAD), e o uso começa com a CBS, em 1º de janeiro de 2027. Alguém precisa decidir quanto, quando e com que prova.

## A equipe digital

A KingYouBe entrega uma equipe digital para o escritório. Este repositório é a primeira contratação: a Equipe CBS. Cada agente faz uma parte, registra o que fez e entrega para o próximo. Nenhum aprova o próprio trabalho.

Cada agente digital tem nome, cargo e uma tarefa, como numa equipe de escritório, e cada nome diz o que ele faz. Quem decide é sempre uma pessoa.

| Quem | Significado do nome | Cargo e função | O que faz | Regra ou IA? |
|---|---|---|---|---|
| **Carlos** | — | Contador (usuário da demo) | **Decide. Nenhuma guia sai sem a aprovação dele.** | Pessoa |
| **Ana** | — | Analista do escritório (usuária da demo) | Acompanha a equipe, revisa divergências e envia propostas de RAD | Pessoa |
| **Kim** | 金, ouro (coreano) | Gestora da equipe | Responde por texto ou voz o que precisa de decisão hoje | Intenção e números por regra; voz sintética (ElevenLabs) |
| **Hiro** | 広, amplo: reúne as notas de toda a carteira | Assistente fiscal (Captura) | Recebe as notas da carteira | Regra |
| **Akira** | 明, claro: apurar é deixar claro | Analista de apuração (Apuração) | Busca na Receita débitos, créditos, pagamentos e recolhimentos | Regra (contrato oficial) |
| **Yui** | 結, laço, unir: liga cada nota ao que a Receita apurou | Analista de conciliação (Conciliador) | Casa nota com Receita e classifica cada diferença (R01–R06) | Regra |
| **Shin** | 真, verdade | Revisor (Conferente independente) | Refaz a conciliação do zero, com código próprio, e aponta o que não bate | Regra |
| **Chie** | 知恵, sabedoria | Analista de divergências (Analista) | Explica cada diferença em português simples | Texto por regra; LLM opcional só reescreve, sem mudar número |
| **Takara** | 宝, tesouro | Analista de tesouraria (Tesouraria) | Prepara a proposta de DARF RAD para o contador | Regra |
| **Mamoru** | 守, proteger, guardar | Analista de normas (Vigia) | Lê a documentação oficial da Receita e acha o contato do fornecedor | Firecrawl em lista fechada de páginas |
| **Nobu** | 信, confiança; o ideograma de "comunicação" | Assistente de relacionamento (Mensageiro) | Cobra o fornecedor e manda o DARF ao financeiro | Resend; WhatsApp simulado |

**A regra fiscal calcula, a IA explica e fala, e o contador decide.** Valor, status e estado de proposta saem só de código determinístico e testado. A IA, quando existe, redige texto a partir de fatos já calculados ou dá voz ao que a base já respondeu.

## Arquitetura

```mermaid
flowchart LR
  subgraph Tela["Next.js 15 (App Router)"]
    Sala["Sala da Equipe"] --> Run["/api/equipe/run"]
    Kim["Kim (texto e voz)"]
    RAD["RAD e DARF"]
  end
  Run --> Agentes["Agentes (src/services)"]
  Agentes --> Regras["Regras determinísticas<br/>conciliação, Conferente, RAD"]
  Agentes --> Receita["ReceitaAdapter<br/>SIMULADO | REAL"]
  Agentes --> Firecrawl["Firecrawl<br/>docs da Receita e site do fornecedor"]
  Agentes --> Resend["Resend<br/>cobrança e DARF por e-mail"]
  Agentes --> WhatsApp["WhatsApp simulado<br/>(Nvoip na S9)"]
  Kim --> Eleven["ElevenLabs<br/>fala e escuta, só no servidor"]
  RAD -->|trava no servidor: só proposta aprovada| Receita
  Regras --> DB[("Postgres + Drizzle<br/>auditoria append-only<br/>agent_events")]
  Receita --> DB
  Resend --> DB
```

## O fluxo

nota → apuração da Receita → conciliação → conferência independente → divergência explicada → cobrança ao fornecedor → proposta de RAD → **aprovação do contador** → DARF gerado → e-mail ao financeiro → pagamento confirmado pela Receita → conciliado.

Na demonstração, a Padaria Boa Massa aparece no topo da Carteira. O Moinho Estrela (nota 1.284, CBS R$ 436,50) não recolheu e está amarelo; a Equipamentos Forno Forte recusou e está vermelha. A Tesouraria prepara a RAD do Moinho, a Analista envia, o Contador aprova, o DARF sai com Pix e código de barras, o Mensageiro manda ao financeiro e, na sincronização seguinte, a Receita confirma o pagamento (`pago_confirmado`). O passo a passo está em [/demo](https://hackbrasil.kingyoube.com/demo).

## Regras que não se negociam

- Nenhum DARF é gerado sem proposta aprovada, e quem aprova é diferente de quem propôs. A trava fica no servidor ([`src/services/rad/index.ts`](src/services/rad/index.ts)), com teste que tenta furar.
- DARF gerado não é DARF pago: só a consulta de recolhimentos da Receita confirma ([`src/services/rad/confirm.ts`](src/services/rad/confirm.ts)).
- Nenhum agente aprova o próprio trabalho. A Kim fala, mas não aprova, não recusa e não gera DARF por voz.
- Dinheiro em centavos inteiros (`bigint`), lido da string da Receita, sem `float`.
- Dado simulado é sempre marcado. O projeto trata só a CBS (não o IBS).
- Toda ação relevante grava quem, o quê, quando e resultado na auditoria, sem segredo.
- Chaves só em variável de ambiente, nunca no código, em log ou em conversa.

## Como usamos cada parceiro

| Parceiro | Para quê | Código |
|---|---|---|
| **Firecrawl** | O Vigia lê as 9 páginas oficiais da documentação da Receita (markdown com `changeTracking`, diff e alerta de versão) e o site do fornecedor para achar o contato financeiro, com lista fechada de URLs e nunca dado de pessoa | [`src/services/vigia/scrape.ts`](src/services/vigia/scrape.ts), [`src/services/vigia/radar.ts`](src/services/vigia/radar.ts), [`src/services/fornecedor/`](src/services/fornecedor) |
| **Resend** | O Mensageiro cobra o fornecedor e envia o DARF ao financeiro, com `Idempotency-Key`; o webhook (Svix) atualiza o status | [`src/services/notificacao/index.ts`](src/services/notificacao/index.ts), [`src/app/api/resend/webhook/route.ts`](src/app/api/resend/webhook/route.ts) |
| **Devin** | Construiu o projeto sessão a sessão, um PR por sessão, guiado pelo [`AGENTS.md`](AGENTS.md) e pela skill [`verificar-entrega`](.agents/skills/verificar-entrega/SKILL.md) | [`docs/DEVIN-LOG.md`](docs/DEVIN-LOG.md) |
| **ElevenLabs** | Voz e escuta da Kim (`eleven_multilingual_v2` com tempos por caractere que movem a onda de voz e a legenda palavra a palavra, `scribe_v3` em português), só no servidor e com cache do áudio; narração opcional do tour | [`src/services/kim/voz.ts`](src/services/kim/voz.ts), [`src/app/api/kim/falar/route.ts`](src/app/api/kim/falar/route.ts), [`src/app/api/tour/falar/route.ts`](src/app/api/tour/falar/route.ts) |
| **Nvoip (simulada)** | WhatsApp ao financeiro e ao fornecedor e resumo do dia ao contador, em modo `SIMULADO`, com prévia na tela | [`src/services/notificacao/index.ts`](src/services/notificacao/index.ts), [`src/services/kim/resumo.ts`](src/services/kim/resumo.ts) |

## Construído com Devin

Números de [`docs/DEVIN-LOG.md`](docs/DEVIN-LOG.md) e do `npm run verify` rodado na S14:

- **14 sessões** já mescladas entre 25 e 30 de novembro de 2026 (S1 a S8, com a S4 em duas sessões e a S7 com sessão de ajustes, além da S-Design, S10, S11 e S13); **S13 e S14** são as sessões finais deste envio.
- **13 PRs de sessão mesclados:** [S1](https://github.com/jfelipekyb/kingyoube-hackbr/pull/1), [S2](https://github.com/jfelipekyb/kingyoube-hackbr/pull/2), [S-Design](https://github.com/jfelipekyb/kingyoube-hackbr/pull/4), [S3](https://github.com/jfelipekyb/kingyoube-hackbr/pull/5), [S4](https://github.com/jfelipekyb/kingyoube-hackbr/pull/6), [S5](https://github.com/jfelipekyb/kingyoube-hackbr/pull/7), [S6](https://github.com/jfelipekyb/kingyoube-hackbr/pull/8), [S7](https://github.com/jfelipekyb/kingyoube-hackbr/pull/9), [S7 ajustes](https://github.com/jfelipekyb/kingyoube-hackbr/pull/10), [S8](https://github.com/jfelipekyb/kingyoube-hackbr/pull/11), [S10](https://github.com/jfelipekyb/kingyoube-hackbr/pull/12), [S11](https://github.com/jfelipekyb/kingyoube-hackbr/pull/13) e [S13](https://github.com/jfelipekyb/kingyoube-hackbr/pull/15).
- **347 testes** em 51 arquivos no `npm run verify` (de 62 testes em 12 arquivos na S1).
- Cada PR passou pelo Devin Review; os achados corrigidos estão no registro.

## Evidências de qualidade

- **347 testes** em 51 arquivos, verdes no `npm run verify` e no CI a cada PR.
- **Cobertura real** (V8, `npm run test:coverage`): 86,07% das instruções e 90% das linhas no commit auditado da S11 ([`docs/EVIDENCIAS.md`](docs/EVIDENCIAS.md)); relatório publicado como artefato `cobertura` no CI.
- **Controles de segurança testados:** DARF só com aprovação humana, agente e voz nunca aprovam, quem envia não decide, aprovação simultânea, edição depois de aprovada, outra empresa, webhooks inválidos, limite da voz, auditoria só insere e Kim sem dado sensível.
- **CI:** lint, typecheck, testes, cobertura, migrate + seed duas vezes com Postgres real, build e gitleaks.
- Cada controle, com o arquivo e o nome do teste, o run do CI e o que não está provado: [`docs/EVIDENCIAS.md`](docs/EVIDENCIAS.md).

## Como rodar

Precisa de Node.js 22 e Docker.

```bash
cp .env.example .env.local   # DATABASE_URL=postgres://cbs:cbs_local_dev@localhost:5432/cbs e RECEITA_MODE=SIMULADO
docker compose up -d         # Postgres local
npm ci
npm run db:migrate
npm run db:seed              # recria a base de demonstração
npm run dev                  # http://localhost:3000
```

- `npm run verify`: lint, typecheck e testes; tem que passar antes de qualquer PR.
- `npm run smoke -- https://hackbrasil.kingyoube.com`: smoke pós-deploy (painel, rodada da equipe, Kim em texto e o C2 até `pago_confirmado`). Só em modo `SIMULADO`; começa e termina reiniciando a demonstração.

Sem chaves de parceiros, tudo funciona em modo simulado: e-mail simulado, Kim em texto, Vigia sem leitura nova. Deploy, cron e variáveis estão em [`docs/DEPLOY.md`](docs/DEPLOY.md). A demonstração pública roda em servidor próprio com Docker; o [`vercel.json`](vercel.json) fica como alternativa documentada.

## Limitações e pendências

- **Receita em `SIMULADO`:** as respostas seguem o contrato oficial, mas nenhuma consulta é real.
- **E-mail real depende do domínio na Resend:** sem domínio verificado, o envio fica restrito ou simulado.
- **WhatsApp e ligação simulados:** o adaptador da Nvoip entra na S9; hoje a mensagem aparece como prévia.
- **Sem login de verdade:** o papel (Analista ou Contador) é trocado no cabeçalho. Em modo `REAL`, as rotas sensíveis exigem `CRON_SECRET`.
- A demonstração usa datas de novembro de 2026 (DEMO_TODAY) para simular a operação que começa em 2027.
- O que ainda depende de decisão está em [`docs/PENDENCIAS.md`](docs/PENDENCIAS.md); o plano, em [`docs/08-BACKLOG.md`](docs/08-BACKLOG.md).

## Time

Felipe Vieira, Jeferson Komati e Oscar.

Licença [MIT](LICENSE).
