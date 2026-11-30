// "O que a equipe entregou" (Sala da Equipe): os mesmos números da Carteira e da tela Equipe, com as mesmas funções.
import type { Db } from "@/db/types";
import { portfolioMetrics, portfolioTotals } from "@/services/carteira/metrics";
import { hasFinishedRun } from "@/services/demo/prepare";
import { returnedHours, type CapacityValue } from "./hours";

export interface TeamDelivery {
  riskCents: bigint;
  lockedCents: bigint;
  decisions: number;
  lastRunHours: number;
  capacity: CapacityValue;
}

/** `null` enquanto não houver rodada concluída. */
export async function teamDelivery(db: Db): Promise<TeamDelivery | null> {
  if (!(await hasFinishedRun(db))) return null;
  const [rows, hours] = await Promise.all([portfolioMetrics(db), returnedHours(db)]);
  const totals = portfolioTotals(rows);
  return { riskCents: totals.riskCents, lockedCents: totals.lockedCents, decisions: totals.decisions, lastRunHours: hours.lastRun?.hours ?? 0, capacity: hours.capacity };
}
