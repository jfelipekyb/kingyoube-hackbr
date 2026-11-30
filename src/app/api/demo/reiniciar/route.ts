import { NextResponse } from "next/server";
import { getDb } from "@/db/client";
import { isSimulado } from "@/lib/config";
import { clientIp, prepareDemo, reiniciarDemo, wantsPrepared } from "@/services/demo";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(request: Request) {
  if (!isSimulado()) return NextResponse.json({ erro: "reinício só existe no modo SIMULADO" }, { status: 409 });
  // Público: volta já com a equipe rodada (`preparado` por padrão); `{ "preparado": false }` só recria a base.
  const preparado = await wantsPrepared(request, true);
  const db = getDb();
  const result = await reiniciarDemo(db, clientIp(request.headers));
  if (result.status === "indisponivel") {
    return NextResponse.json({ erro: "reinício só existe no modo SIMULADO" }, { status: 409 });
  }
  if (result.status === "limitado") {
    return NextResponse.json(
      { erro: "aguarde um minuto para reiniciar de novo" },
      { status: 429, headers: { "Retry-After": String(result.retryAfterSeconds) } },
    );
  }
  if (!preparado) return NextResponse.json({ ok: true, counts: result.counts });
  const prepared = await prepareDemo(db, { actor: "sistema:reiniciar" });
  return NextResponse.json({ ok: true, counts: result.counts, preparado: true, runId: prepared.runId });
}
