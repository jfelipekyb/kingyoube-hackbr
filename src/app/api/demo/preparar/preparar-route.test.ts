import { count } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { agentRuns, radProposals } from "@/db/schema";
import type { Db } from "@/db/types";
import { seedDemo } from "@/seed/seed";
import { createTestDb } from "@/test/db";

let db: Db;
let close: () => Promise<void>;
vi.mock("@/db/client", () => ({ getDb: () => db }));
const { POST: post } = await import("./route");
const POST = (ip = "192.0.2.10") => post(new Request("http://localhost/api/demo/preparar", { method: "POST", headers: { "x-forwarded-for": ip } }));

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

  it("antes da rodada concluída, só uma preparação por minuto por IP", async () => {
    vi.stubEnv("RECEITA_MODE", "SIMULADO");
    await seedDemo(db, { demoToday: "2026-11-20" });
    expect((await POST("192.0.2.20")).status).toBe(200);
    await seedDemo(db, { demoToday: "2026-11-20" });
    const limited = await POST("192.0.2.20");
    expect(limited.status).toBe(429);
    expect((await db.select({ n: count() }).from(agentRuns))[0].n).toBe(0);
  }, 120_000);
});
