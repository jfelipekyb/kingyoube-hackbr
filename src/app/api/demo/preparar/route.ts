import { NextResponse } from "next/server";
import { getDb } from "@/db/client";
import { isSimulado } from "@/lib/config";
import { prepareDemo, PrepareError } from "@/services/demo";
import { AGENTS } from "@/services/equipe/agents";
import { isFinal, latestRun, ROUND_AGENTS, RunError } from "@/services/equipe/run";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** "Ver resultados prontos": roda a equipe no servidor se ainda não houver rodada concluída (idempotente, sem recriar a base). */
export async function POST() {
  if (!isSimulado()) return NextResponse.json({ erro: "resultados prontos só existem no modo SIMULADO" }, { status: 409 });
  try {
    const result = await prepareDemo(getDb(), { actor: "sistema:demo" });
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
