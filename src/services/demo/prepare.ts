// "Ver resultados prontos" (S10): roda no servidor a mesma rodada da Sala da Equipe (services/equipe/run.ts), agente por agente.
import { eq, sql } from "drizzle-orm";
import { agentRuns } from "@/db/schema";
import type { Db } from "@/db/types";
import { isSimulado } from "@/lib/config";
import { recordAudit } from "@/services/auditoria";
import { ROUND_AGENTS, runAgentStep, startRun, type RunDeps } from "@/services/equipe/run";

/** Chamadas por agente antes de desistir (Apuração e Vigia respondem `done:false` até terminar). */
const MAX_CALLS_PER_AGENT = 120;
const WAIT_BETWEEN_CALLS_MS = 1_000;

export type PrepareResult = { status: "pronta"; runId: string } | { status: "preparada"; runId: string };

export class PrepareError extends Error {}

/** Já existe rodada concluída? Então a demonstração está pronta e nada é refeito. */
export async function hasFinishedRun(db: Db): Promise<string | null> {
  const [row] = await db.select({ id: agentRuns.id }).from(agentRuns).where(eq(agentRuns.status, "concluida")).limit(1);
  return row?.id ?? null;
}

/**
 * Roda a rodada completa da equipe, se ainda não houver uma concluída (idempotente).
 * Rodada já aberta por alguém na Sala é continuada, não duplicada.
 */
export async function prepareDemo(db: Db, opts: Omit<RunDeps, "db"> & { actor?: string } = {}): Promise<PrepareResult> {
  const { actor = "sistema:demo", ...rest } = opts;
  const env = rest.env ?? process.env;
  // docs/06: em SIMULADO a rodada pode encurtar a espera da Receita (sempre passando pelos três estados).
  const deps: RunDeps = { ...rest, db, env: isSimulado(env) ? { ...env, SIMULADO_RAPIDO: "true" } : env };
  const sleep = rest.sleep ?? ((ms: number) => new Promise<void>((ok) => setTimeout(ok, ms)));

  const opened = await db.transaction(async (tx) => {
    // Dois pedidos ao mesmo tempo: o segundo espera o primeiro abrir a rodada e continua a mesma.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('demo-preparar'))`);
    const done = await hasFinishedRun(tx);
    if (done) return { done };
    const { run } = await startRun({ ...deps, db: tx }, actor);
    return { run };
  });
  if (opened.done) return { status: "pronta", runId: opened.done };
  const runId = opened.run!.id;

  for (const agent of ROUND_AGENTS) {
    for (let i = 0; ; i++) {
      const r = await runAgentStep(deps, runId, agent);
      if (r.done) break;
      if (r.step.status === "erro") throw new PrepareError(r.step.summary ?? `O agente ${agent} não terminou.`);
      if (i + 1 >= MAX_CALLS_PER_AGENT) throw new PrepareError(`O agente ${agent} não terminou a tempo.`);
      await sleep(WAIT_BETWEEN_CALLS_MS);
    }
  }
  await recordAudit(db, { actor, action: "demo.preparar", entity: "agent_run", entityId: runId, result: "ok" });
  return { status: "preparada", runId };
}
