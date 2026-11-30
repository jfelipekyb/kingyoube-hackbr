import { NextResponse } from "next/server";
import { getDb } from "@/db/client";
import { isSimulado } from "@/lib/config";
import { recordAudit } from "@/services/auditoria";
import { isAuthorizedCron, prepareDemo, resetDemo, wantsPrepared } from "@/services/demo";

export const dynamic = "force-dynamic";
// Com `preparado`, a rodada da equipe roda na mesma chamada.
export const maxDuration = 300;

async function handle(request: Request) {
  if (!isSimulado()) {
    return NextResponse.json({ erro: "reset da demonstração só existe no modo SIMULADO" }, { status: 409 });
  }
  const db = getDb();
  if (!isAuthorizedCron(request.headers.get("authorization"))) {
    await recordAudit(db, { actor: "sistema:cron", action: "demo.reset", entity: "base_demo", result: "nao_autorizado" });
    return NextResponse.json({ erro: "não autorizado" }, { status: 401 });
  }
  const preparado = request.method === "POST" && (await wantsPrepared(request));
  const counts = await resetDemo(db, "sistema:cron", "reset diário");
  if (!preparado) return NextResponse.json({ ok: true, counts });
  const prepared = await prepareDemo(db, { actor: "sistema:cron" });
  return NextResponse.json({ ok: true, counts, preparado: true, runId: prepared.runId });
}

export const POST = handle;
// O Vercel Cron chama com GET; a mesma trava de CRON_SECRET vale para os dois.
export const GET = handle;
