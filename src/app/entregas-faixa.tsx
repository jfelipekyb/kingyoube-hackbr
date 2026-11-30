import Link from "next/link";
import { PrepareDemoButton } from "@/components/demo/prepare-demo-button";
import { CapacityLine } from "@/components/equipe/capacity-line";
import { formatBRL } from "@/lib/money";
import type { TeamDelivery } from "@/services/equipe/delivery";

const h1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function Item({ label, value, testId, href, cta, children }: { label: React.ReactNode; value: React.ReactNode; testId: string; href: string; cta: string; children: React.ReactNode }) {
  return (
    <li className="flex min-w-0 flex-col gap-1 rounded-kyb border border-kyb-linha p-3">
      <span className="text-rotulo text-muted-foreground">{label}</span>
      <span className="text-2xl font-semibold tabular-nums text-kyb-azul" data-testid={testId}>
        {value}
      </span>
      <span className="text-secundario text-muted-foreground">{children}</span>
      <Link href={href} className="mt-auto self-start text-secundario font-semibold text-kyb-azul underline underline-offset-2">
        {cta}
      </Link>
    </li>
  );
}

/** Faixa logo abaixo de "Por onde quer começar?"; sem rodada concluída, mostra "Ver resultados prontos". */
export function EntregasFaixa({ delivery, simulado, terms }: { delivery: TeamDelivery | null; simulado: boolean; terms?: { risco?: React.ReactNode; travado?: React.ReactNode } }) {
  return (
    <section aria-labelledby="sala-entregas" className="rounded-kyb border border-kyb-linha bg-kyb-branco p-4 sm:p-5" data-sala-entregas>
      <h2 id="sala-entregas" className="text-base font-semibold">
        O que a equipe entregou
      </h2>
      {delivery ? (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <Item label={terms?.risco ?? "Dinheiro em risco"} value={formatBRL(delivery.riskCents)} testId="faixa-risco" href="/carteira" cta="Ver na Carteira">
            Soma da carteira inteira; cada item tem explicação.
          </Item>
          <Item label={terms?.travado ?? "Crédito travado"} value={formatBRL(delivery.lockedCents)} testId="faixa-travado" href="/rad" cta="Ver no RAD">
            Volta quando o fornecedor recolher ou quando a Receita confirmar o pagamento do RAD.
          </Item>
          <Item label="Decisões que esperam o contador" value={delivery.decisions} testId="faixa-decisoes" href="/rad" cta="Ir para a fila do contador">
            Só o Carlos, contador, aprova ou recusa.
          </Item>
          <Item label="Horas devolvidas" value={`${h1.format(delivery.lastRunHours)} h`} testId="faixa-horas" href="/equipe" cta="Ver a conta na Equipe">
            Trabalho que a equipe fez nesta rodada.
          </Item>
          <Item label="Valor dessas horas" value={`≈ ${formatBRL(delivery.capacity.monthlyCents)}`} testId="faixa-valor" href="/equipe" cta="Ver premissas">
            <CapacityLine capacity={delivery.capacity} hideValue />
          </Item>
        </ul>
      ) : (
        <div className="mt-3 flex flex-col gap-2">
          <p className="text-secundario text-muted-foreground">A equipe ainda não terminou uma rodada. Os números aparecem aqui quando ela terminar.</p>
          {simulado ? <PrepareDemoButton label="Ver resultados prontos" /> : null}
        </div>
      )}
    </section>
  );
}
