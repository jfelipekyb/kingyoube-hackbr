import { NextResponse } from "next/server";
import { getDb } from "@/db/client";
import { isSimulado } from "@/lib/config";
import { clientIp, hasFinishedRun, limitPerIp, prepareDemo, PrepareError } from "@/services/demo";
import { AGENTS } from "@/services/equipe/agents";
import { isFinal, latestRun, ROUND_AGENTS, RunError } from "@/services/equipe/run";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** "Ver resultados prontos": roda a equipe no servidor se ainda não houver rodada concluída (idempotente, sem recriar a base). */
export async function POST(request: Request) {
  if (!isSimulado()) return NextResponse.json({ erro: "resultados prontos só existem no modo SIMULADO" }, { status: 409 });
  const db = getDb();
  const done = await hasFinishedRun(db);
  if (done) return NextResponse.json({ ok: true, status: "pronta", runId: done });
  // Cada chamada fica no servidor até a equipe terminar: uma por minuto por IP e uma por minuto no total
  // (quem chega depois acompanha a mesma rodada pelo GET).
  const ip = clientIp(request.headers);
  const retry =
    (await limitPerIp(db, { action: "demo.preparar", ip })) ??
    (await limitPerIp(db, { action: "demo.preparar.global", ip: "todos" }));
  if (retry) return NextResponse.json({ erro: `A equipe já está rodando. Tente de novo em ${retry} s.` }, { status: 429, headers: { "retry-after": String(retry) } });
  try {
    const result = await prepareDemo(db, { actor: "sistema:demo" });
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    if (e instanceof PrepareError || e instanceof RunError) return NextResponse.json({ erro: e.message }, { status: 409 });
    throw e;
  }
}

/** Progresso da rodada mais recente, para a barra do botão. */
export async function GET() {
  const run = await latestRun(getDb());
  const feitos = run ? ROUND_AGENTS.filter((a) => isFinal(run.steps[a])).length : 0;
  const next = run && run.status === "rodando" ? ROUND_AGENTS.find((a) => !isFinal(run.steps[a])) : undefined;
  return NextResponse.json({ status: run?.status ?? null, feitos, total: ROUND_AGENTS.length, atual: next ? (AGENTS.find((a) => a.key === next)?.name ?? next) : null });
}
