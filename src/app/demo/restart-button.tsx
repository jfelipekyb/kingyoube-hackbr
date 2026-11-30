"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

export const SHARED_DEMO_NOTICE = "Demonstração compartilhada: outras pessoas podem estar usando agora. Reiniciar volta tudo ao início, já com a equipe rodada.";

export function RestartButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const restart = () =>
    start(async () => {
      const res = await fetch("/api/demo/reiniciar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ preparado: true }) });
      if (res.status === 429) setMessage("Já reiniciamos há menos de um minuto. Aguarde e tente de novo.");
      else if (!res.ok) setMessage("Não foi possível reiniciar agora. Tente de novo em instantes; se persistir, recarregue a página.");
      else {
        const { counts, preparado } = (await res.json()) as { counts: { companies: number; invoices: number }; preparado?: boolean };
        setMessage(`Base recriada: ${counts.companies} clientes e ${counts.invoices} notas${preparado ? ", com a equipe já rodada" : ""}.`);
        router.refresh();
      }
    });

  return (
    <div className={compact ? "flex flex-col items-start gap-2" : "flex flex-col items-start gap-3"}>
      <div className={compact ? "flex flex-col items-start gap-2" : "flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3"}>
        <Button onClick={restart} disabled={pending} size={compact ? "sm" : "default"}>
          {pending ? "Reiniciando e rodando a equipe…" : "Reiniciar demonstração"}
        </Button>
        <p className={compact ? "text-xs leading-snug" : "text-secundario text-muted-foreground"} data-testid="aviso-compartilhada">
          {SHARED_DEMO_NOTICE}
        </p>
      </div>
      {message ? (
        <p role="status" className="text-sm">
          {message}
        </p>
      ) : null}
    </div>
  );
}
