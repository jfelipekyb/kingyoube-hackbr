import { Users } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { PrepareDemoButton } from "./prepare-demo-button";

/** Estado vazio antes da primeira conciliação: a próxima ação é rodar a equipe (a mesma de "Ver resultados prontos"). */
export function RunTeamEmpty({ message = "A equipe ainda não rodou: sem conciliação, não há números para mostrar.", className }: { message?: string; className?: string }) {
  return <EmptyState icon={Users} message={message} className={className} action={<div className="flex justify-center"><PrepareDemoButton label="Rodar a equipe agora" size="default" /></div>} />;
}
