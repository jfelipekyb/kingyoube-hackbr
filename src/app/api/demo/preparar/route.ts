import { NextResponse } from "next/server";
import { getDb } from "@/db/client";
import { isSimulado } from "@/lib/config";
import { prepareDemo, PrepareError } from "@/services/demo";
import { RunError } from "@/services/equipe/run";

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
