import { PageHeader } from "@/components/under-construction";
import { Dica } from "@/components/ui/dica";
import { getDb } from "@/db/client";
import { isSimulado } from "@/lib/config";
import { AGENTS } from "@/services/equipe/agents";
import { latestRun, ROUND_AGENTS } from "@/services/equipe/run";
import { runSnapshot } from "@/services/equipe/snapshot";
import { hasFinishedRun } from "@/services/demo/prepare";
import { teamDelivery } from "@/services/equipe/delivery";
import { EntregasFaixa } from "./entregas-faixa";
import { SalaDaEquipe } from "./sala-da-equipe";

export const dynamic = "force-dynamic";

export default async function SalaDaEquipePage() {
  const db = getDb();
  const last = await latestRun(db);
  const initial = last ? await runSnapshot(db, last.id) : null;
  const ready = !!(await hasFinishedRun(db));
  const delivery = await teamDelivery(db);
  const agents = ROUND_AGENTS.map((k) => AGENTS.find((a) => a.key === k)!).map((a) => ({ key: a.key, person: a.person, title: a.title, does: a.does }));
  return (
    <>
      <PageHeader
        title="Sala da Equipe"
        description={
          <>
            Cada agente faz a sua parte da conferência da <Dica id="cbs" /> da carteira e mostra o que entregou, da <Dica id="conciliacao">conciliação</Dica> de cada nota com a Receita à guia
            pronta. O Shin, revisor, refaz tudo do zero; no fim, o que precisa da sua decisão.
          </>
        }
      />
      <SalaDaEquipe agents={agents} initial={initial} ready={ready} simulado={isSimulado()} delivery={<EntregasFaixa delivery={delivery} simulado={isSimulado()} terms={{ risco: <Dica id="dinheiroEmRisco" />, travado: <Dica id="creditoTravado" /> }} />} />
    </>
  );
}
