import { NextResponse } from "next/server";
import { getDb } from "@/db/client";
import { actorFromRequest } from "@/lib/request-actor";
import { PremiseError, returnedHours, updateEffortStandard, updateHourCost, updateTeamPremise } from "@/services/equipe/hours";
import { readJson } from "../../receita/http";

export const dynamic = "force-dynamic";

/** Muda uma premissa das horas devolvidas. Só o Contador (trava no serviço, papel lido da base); vai para a auditoria. */
export async function PATCH(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await readJson(request);
  } catch {
    return NextResponse.json({ erro: "corpo inválido" }, { status: 400 });
  }
  const { tipo, chave, valor } = body;
  const hourCost = tipo === "projecao" && chave === "custo_hora" && typeof valor === "string";
  if (!hourCost && ((tipo !== "tarefa" && tipo !== "projecao") || typeof chave !== "string" || typeof valor !== "number")) {
    return NextResponse.json({ erro: "Informe tipo (tarefa|projecao), chave e valor numérico." }, { status: 400 });
  }
  const db = getDb();
  const actor = actorFromRequest(request);
  try {
    if (typeof valor === "string") await updateHourCost(db, { text: valor, actor });
    else if (tipo === "tarefa") await updateEffortStandard(db, { task: chave as string, minutes: valor as number, actor });
    else await updateTeamPremise(db, { key: chave as string, value: valor as number, actor });
  } catch (e) {
    if (e instanceof PremiseError) return NextResponse.json({ erro: e.message }, { status: e.status });
    throw e;
  }
  const horas = await returnedHours(db);
  const { capacity } = horas;
  // Centavos vão como texto no JSON (bigint não serializa).
  return NextResponse.json({ horas: { ...horas, capacity: { ...capacity, hourCostCents: capacity.hourCostCents.toString(), monthlyCents: capacity.monthlyCents.toString() } } });
}
