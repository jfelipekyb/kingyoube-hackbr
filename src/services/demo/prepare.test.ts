import { sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as s from "@/db/schema";
import type { Db } from "@/db/types";
import { formatBRL } from "@/lib/money";
import { seedDemo } from "@/seed/seed";
import { portfolioMetrics, portfolioTotals } from "@/services/carteira/metrics";
import { teamDelivery } from "@/services/equipe/delivery";
import { capacityValue, returnedHours } from "@/services/equipe/hours";
import { RECEITA_DOCS_BASE, WATCHED_PAGES } from "@/services/receita/contract";
import type { Scraper } from "@/services/vigia/scrape";
import { createTestDb } from "@/test/db";
import { prepareDemo } from "./prepare";

const env = { RECEITA_MODE: "SIMULADO", DEMO_TODAY: "2026-11-20" };
const page = (v: string) => `# Página\n\n## 2. Histórico de versão\n\n| Data | Versão | Descrição |\n|---|---|---|\n| 01/10/2026 | ${v} | ajuste |\n\n## 3. Regras`;
const scraper: Scraper = {
  scrape: async (url) => {
    const name = url.slice(RECEITA_DOCS_BASE.length);
    return { markdown: page(WATCHED_PAGES.find((p) => p.page === name)?.version ?? "1.0"), changeTracking: { changeStatus: "same", previousScrapeAt: null } };
  },
};

let db: Db;
let close: () => Promise<void>;
const clock = { t: Date.UTC(2026, 10, 20, 13) };
// A espera avança o relógio da demo e cede um pouco de tempo real: com duas chamadas juntas, a outra precisa andar.
const opts = () => ({ env, scraper, now: () => new Date(clock.t), sleep: async (ms: number) => { clock.t += ms; await new Promise((ok) => setTimeout(ok, 25)); } });
const n = async (table: typeof s.radProposals | typeof s.outboundMessages | typeof s.agentRuns | typeof s.agentEvents) => (await db.select({ n: sql<number>`count(*)::int` }).from(table))[0].n;
const snapshot = async () => ({
  runs: await n(s.agentRuns),
  proposals: await n(s.radProposals),
  messages: await n(s.outboundMessages),
  events: await n(s.agentEvents),
  emails: (await db.select({ n: sql<number>`count(*)::int` }).from(s.outboundMessages).where(sql`${s.outboundMessages.channel} = 'email'`))[0].n,
  contacts: await db.select().from(s.counterparties).orderBy(s.counterparties.id),
});

beforeAll(async () => {
  ({ db, close } = await createTestDb());
  await seedDemo(db, { demoToday: env.DEMO_TODAY });
}, 120_000);
afterAll(() => close());

describe("prepareDemo (S10)", () => {
  it("sem rodada concluída, a faixa da Sala não tem números (mostra Ver resultados prontos)", async () => {
    expect(await teamDelivery(db)).toBeNull();
  });

  it("roda a rodada completa e a Carteira bate com docs/06", async () => {
    const r = await prepareDemo(db, opts());
    expect(r.status).toBe("preparada");
    const rows = await portfolioMetrics(db);
    const t = portfolioTotals(rows);
    expect(formatBRL(t.riskCents)).toBe(formatBRL(151950n));
    expect(t.riskCents).toBe(151950n);
    expect(t.lockedCents).toBe(123650n);
    expect(t.decisions).toBe(3);
    expect(rows[0].name).toMatch(/^Padaria Boa Massa/);
    expect(rows[0].riskCents).toBe(143850n);
    expect(rows.every((c) => c.reconciled)).toBe(true);
    const [run] = await db.select().from(s.agentRuns);
    expect(run.status).toBe("concluida");
    expect(run.steps.kim?.summary).toBe("Resumo pronto: 3 decisões esperam o contador.");
  }, 120_000);

  it("faixa da Sala depois de Ver resultados prontos: mesmos números da Carteira e da tela Equipe (docs/06)", async () => {
    const d = (await teamDelivery(db))!;
    const totals = portfolioTotals(await portfolioMetrics(db));
    const hours = await returnedHours(db);
    expect(d).toEqual({ riskCents: totals.riskCents, lockedCents: totals.lockedCents, decisions: totals.decisions, lastRunHours: hours.lastRun!.hours, capacity: hours.capacity });
    expect(formatBRL(d.riskCents)).toBe("R$ 1.519,50");
    expect(formatBRL(d.lockedCents)).toBe("R$ 1.236,50");
    expect(d.decisions).toBe(3);
    expect(d.capacity.hourCostCents).toBe(5000n);
    expect(d.capacity.monthlyCents).toBe(capacityValue(hours.lastRun!.minutes, hours.clientsInRun, { targetClients: 200, roundsPerMonth: 1 }, 5000n).monthlyCents);
  });

  it("rodar de novo não faz nada: sem propostas, contatos, e-mails, mensagens nem rodadas a mais", async () => {
    const before = await snapshot();
    expect(before.proposals).toBe(2);
    expect(before.emails).toBe(2);
    const again = await prepareDemo(db, opts());
    expect(again.status).toBe("pronta");
    expect(await snapshot()).toEqual(before);
  });

  it("duas chamadas ao mesmo tempo depois de recriar a base abrem uma só rodada", async () => {
    await seedDemo(db, { demoToday: env.DEMO_TODAY });
    const [a, b] = await Promise.all([prepareDemo(db, opts()), prepareDemo(db, opts())]);
    expect(a.runId).toBe(b.runId);
    expect(await n(s.agentRuns)).toBe(1);
    expect(await n(s.radProposals)).toBe(2);
    expect(portfolioTotals(await portfolioMetrics(db)).decisions).toBe(3);
  }, 120_000);
});
