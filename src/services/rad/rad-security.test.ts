import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import * as s from "@/db/schema";
import type { Db } from "@/db/types";
import { CONTADOR, ANALISTA, invoiceOf, padaria, syncedDb } from "@/test/rad-fixture";
import { approveProposal, prepareProposal, RadError, rejectProposal, submitProposal, updateDraft, type RadProposal } from "./index";

let db: Db;
let close: () => Promise<void>;
vi.mock("@/db/client", () => ({ getDb: () => db }));

const { POST: draft } = await import("@/app/api/rad/proposals/[id]/draft/route");

beforeAll(async () => {
  ({ db, close } = await syncedDb());
}, 120_000);
afterAll(() => close());

const post = (body: unknown, role: "analista" | "contador") =>
  new Request("http://localhost/x", { method: "POST", body: JSON.stringify(body), headers: { cookie: `demo_papel=${role}` } });
const params = (id: string) => ({ params: Promise.resolve({ id }) });
const row = async (id: string) => (await db.select().from(s.radProposals).where(eq(s.radProposals.id, id)))[0];
const decisions = (id: string, action: "rad.aprovar" | "rad.recusar") => db.select().from(s.auditLog).where(and(eq(s.auditLog.entityId, id), eq(s.auditLog.action, action)));
const approvals = (id: string) => decisions(id, "rad.aprovar");

let approved: RadProposal;

describe("RAD: trava contra corrida e edição depois da decisão (S11)", () => {
  it("duas aprovações simultâneas da mesma proposta: uma passa, a outra recebe 409 ESTADO_INVALIDO, e a auditoria registra as duas", async () => {
    const p = await prepareProposal(db, { companyId: padaria.id, invoiceId: invoiceOf("C2").id, requestedBy: ANALISTA });
    await submitProposal(db, { id: p.id, companyId: padaria.id, actor: ANALISTA });
    const ctx = { id: p.id, companyId: padaria.id, actor: CONTADOR };
    const results = await Promise.allSettled([approveProposal(db, ctx), approveProposal(db, ctx)]);

    const ok = results.filter((r) => r.status === "fulfilled");
    const refused = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");
    expect(ok).toHaveLength(1);
    expect(refused).toHaveLength(1);
    expect(refused[0].reason).toBeInstanceOf(RadError);
    expect(refused[0].reason).toMatchObject({ status: 409, code: "ESTADO_INVALIDO" });

    const after = await row(p.id);
    expect(after).toMatchObject({ state: "aprovada", approvedBy: CONTADOR });
    approved = after;
    const audit = await approvals(p.id);
    expect(audit.map((a) => a.result).sort()).toEqual(["negado", "ok"]);
    expect(audit.find((a) => a.result === "negado")?.details).toMatchObject({ codigo: "ESTADO_INVALIDO" });
  });

  it("duas recusas simultâneas da mesma proposta: uma passa, a outra recebe 409 ESTADO_INVALIDO, e a auditoria registra as duas", async () => {
    const p = await prepareProposal(db, { companyId: padaria.id, invoiceId: invoiceOf("C3").id, requestedBy: ANALISTA });
    await submitProposal(db, { id: p.id, companyId: padaria.id, actor: ANALISTA });
    const ctx = { id: p.id, companyId: padaria.id, actor: CONTADOR, reason: "Fornecedor vai recolher" };
    const results = await Promise.allSettled([rejectProposal(db, ctx), rejectProposal(db, ctx)]);

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const refused = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");
    expect(refused).toHaveLength(1);
    expect(refused[0].reason).toMatchObject({ status: 409, code: "ESTADO_INVALIDO" });
    expect(await row(p.id)).toMatchObject({ state: "recusada", approvedBy: CONTADOR });
    const audit = await decisions(p.id, "rad.recusar");
    expect(audit.map((a) => a.result).sort()).toEqual(["negado", "ok"]);
    expect(audit.find((a) => a.result === "negado")?.details).toMatchObject({ codigo: "ESTADO_INVALIDO" });
  });

  it.each([
    ["valor parcial", { option: "PAGAMENTO_PARCIAL", partialCents: "100", justification: "Mudar o valor depois de aprovada" }],
    ["opção", { option: "PAGAMENTO_PARCIAL", partialCents: "43650", justification: "Trocar para parcial" }],
    ["justificativa com a mesma opção", { option: "PAGAMENTO_TOTAL", justification: "Outra justificativa" }],
  ])("editar proposta já aprovada (%s) pela rota: 409 ESTADO_INVALIDO e nada muda no banco", async (_label, body) => {
    const before = await row(approved.id);
    expect(before.state).toBe("aprovada");
    for (const role of ["analista", "contador"] as const) {
      const res = await draft(post({ companyId: padaria.id, ...body }, role), params(approved.id));
      expect(res.status).toBe(409);
      expect(await res.json()).toMatchObject({ codigo: "ESTADO_INVALIDO" });
    }
    expect(await row(approved.id)).toEqual(before);
  });

  it("editar proposta já aprovada pelo serviço: 409 e o valor gravado não muda", async () => {
    const before = await row(approved.id);
    await expect(
      updateDraft(db, { id: approved.id, companyId: padaria.id, actor: CONTADOR, option: "PAGAMENTO_PARCIAL", partialCents: 1n, justification: "x" }),
    ).rejects.toMatchObject({ status: 409, code: "ESTADO_INVALIDO" });
    const after = await row(approved.id);
    expect(after).toEqual(before);
    expect(after).toMatchObject({ option: "PAGAMENTO_TOTAL", partialCents: null, state: "aprovada" });
  });
});
