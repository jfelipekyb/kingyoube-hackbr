import { count } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { agentRuns, radProposals } from "@/db/schema";
import type { Db } from "@/db/types";
import { seedDemo } from "@/seed/seed";
import { createTestDb } from "@/test/db";

let db: Db;
let close: () => Promise<void>;
vi.mock("@/db/client", () => ({ getDb: () => db }));
const { POST } = await import("./route");

beforeAll(async () => {
  ({ db, close } = await createTestDb());
  await seedDemo(db, { demoToday: "2026-11-20" });
}, 120_000);
afterAll(() => close());
afterEach(() => vi.unstubAllEnvs());

describe("POST /api/demo/preparar", () => {
  it("em modo REAL → 409 sem rodar nada", async () => {
    vi.stubEnv("RECEITA_MODE", "REAL");
    expect((await POST()).status).toBe(409);
    expect((await db.select({ n: count() }).from(agentRuns))[0].n).toBe(0);
  });

  it("em SIMULADO roda a equipe uma vez; a segunda chamada só confirma", async () => {
    vi.stubEnv("RECEITA_MODE", "SIMULADO");
    const first = await POST();
    expect(first.status).toBe(200);
    expect(await first.json()).toMatchObject({ ok: true, status: "preparada" });
    const second = await POST();
    expect(await second.json()).toMatchObject({ ok: true, status: "pronta" });
    expect((await db.select({ n: count() }).from(agentRuns))[0].n).toBe(1);
    expect((await db.select({ n: count() }).from(radProposals))[0].n).toBe(2);
  }, 120_000);

  it("antes da rodada concluída, só uma preparação por minuto no total", async () => {
    // O teste anterior acabou de preparar uma rodada: a janela de um minuto ainda vale para qualquer visitante.
    vi.stubEnv("RECEITA_MODE", "SIMULADO");
    await seedDemo(db, { demoToday: "2026-11-20" });
    const limited = await POST();
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toMatch(/^\d+$/);
    expect((await db.select({ n: count() }).from(agentRuns))[0].n).toBe(0);
  }, 120_000);
});
