import { formatBRL } from "@/lib/money";
import type { CapacityValue } from "@/services/equipe/hours";

const h1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** "≈ R$ X por mês em capacidade (projeção, não medição)", com a conta à vista. */
export function CapacityLine({ capacity, hideValue = false }: { capacity: CapacityValue; hideValue?: boolean }) {
  return (
    <span className="flex flex-col gap-1" data-testid="capacidade-reais">
      <span className="block">
        {hideValue ? null : (
          <strong className="tabular-nums text-kyb-azul" data-testid="capacidade-valor">
            ≈ {formatBRL(capacity.monthlyCents)}{" "}
          </strong>
        )}
        por mês em capacidade (projeção, não medição)
      </span>
      <span className="block text-secundario text-muted-foreground" data-testid="capacidade-conta">
        {h1.format(capacity.monthlyHours)} h por mês × {formatBRL(capacity.hourCostCents)} por hora (custo da hora, premissa do contador)
      </span>
    </span>
  );
}
