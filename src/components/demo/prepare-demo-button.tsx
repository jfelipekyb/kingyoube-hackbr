"use client";

import { CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type Progress = { feitos: number; total: number; atual: string | null };

/**
 * "Ver resultados prontos" / "Rodar a equipe agora": roda a equipe no servidor (POST /api/demo/preparar, idempotente)
 * mostrando o progresso, e depois leva para `href` (ou recarrega a tela atual).
 */
export function PrepareDemoButton({ label, href, ready = false, variant = "default", size = "lg" }: { label: string; href?: string; ready?: boolean; variant?: "default" | "outline"; size?: "default" | "lg" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const poll = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(poll.current), []);

  const go = () => {
    if (href) router.push(href);
    router.refresh();
  };

  const followRunningRound = async () => {
    for (let i = 0; i < 300; i++) {
      const r = await fetch("/api/demo/preparar", { cache: "no-store" }).catch(() => null);
      const p = r?.ok ? await r.json() : null;
      if (p?.status === "concluida") return true;
      if (p?.status !== "rodando") return false;
      setProgress(p);
      await new Promise((ok) => setTimeout(ok, 1_000));
    }
    return false;
  };

  const run = async () => {
    if (ready) return go();
    setBusy(true);
    setError(null);
    setProgress({ feitos: 0, total: 9, atual: null });
    poll.current = setInterval(async () => {
      const r = await fetch("/api/demo/preparar", { cache: "no-store" }).catch(() => null);
      if (r?.ok) setProgress(await r.json());
    }, 1_000);
    try {
      const res = await fetch("/api/demo/preparar", { method: "POST" });
      const json = await res.json().catch(() => ({}));
      // Outra aba ou pessoa já está preparando: acompanha a mesma rodada até ela terminar.
      if (res.status === 429 && (await followRunningRound())) {
        clearInterval(poll.current);
        return go();
      }
      if (!res.ok) throw new Error(typeof json.erro === "string" ? json.erro : "Não foi possível preparar os resultados agora. Tente de novo.");
      clearInterval(poll.current);
      setProgress((p) => ({ feitos: p?.total ?? 9, total: p?.total ?? 9, atual: null }));
      go();
    } catch (e) {
      clearInterval(poll.current);
      setError(e instanceof Error ? e.message : "Falha inesperada");
      setBusy(false);
    }
  };

  const pct = progress ? Math.round((progress.feitos / Math.max(progress.total, 1)) * 100) : 0;
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-2">
      <Button onClick={run} disabled={busy} variant={variant} size={size} data-preparar-demo>
        {busy ? "Preparando os resultados…" : label}
      </Button>
      {busy && progress ? (
        <div className="flex w-full flex-col gap-1">
          <div role="progressbar" aria-label="Progresso da equipe" aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.feitos} className="h-2 w-full overflow-hidden rounded-full bg-kyb-canvas-2">
            <div className="h-full origin-left rounded-full bg-kyb-verde transition-transform duration-300 ease-kyb" style={{ transform: `scaleX(${pct / 100})` }} />
          </div>
          <p role="status" className="text-secundario text-kyb-mudo">
            {progress.feitos} de {progress.total} agentes terminaram{progress.atual ? ` · agora: ${progress.atual}` : ""}
          </p>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="flex items-center gap-2 text-sm font-semibold text-kyb-erro">
          <CircleAlert aria-hidden className="size-4" /> {error}
        </p>
      ) : null}
    </div>
  );
}
