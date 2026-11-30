import { Users } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { isSimulado } from "@/lib/config";
import { PrepareDemoButton } from "./prepare-demo-button";

/**
 * Estado vazio antes da primeira conciliação: a próxima ação é rodar a equipe (a mesma de "Ver resultados prontos").
 * Fora do SIMULADO não há resultados prontos: o botão leva à Sala da Equipe, onde a rodada é acompanhada ao vivo.
 */
export function RunTeamEmpty({ message = "A equipe ainda não rodou: sem conciliação, não há números para mostrar.", className }: { message?: string; className?: string }) {
  const action = isSimulado() ? (
    <PrepareDemoButton label="Rodar a equipe agora" size="default" />
  ) : (
    <Link href="/#sala-agentes" className={buttonVariants()}>
      Rodar a equipe agora
    </Link>
  );
  return <EmptyState icon={Users} message={message} className={className} action={<div className="flex justify-center">{action}</div>} />;
}
