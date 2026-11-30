"use client";

import { cn } from "@/lib/utils";

// Kim sem rosto (docs/11, seção 5): cartão de identidade com monograma e onda de voz. Sem foto, ilustração ou imagem gerada.
export type KimState = "parado" | "ouvindo" | "pensando" | "falando";

const STATE_LABEL: Record<KimState, string> = { parado: "Kim aguardando", ouvindo: "Kim ouvindo", pensando: "Kim pensando", falando: "Kim falando" };
/** Peso de cada barra: o centro sobe mais que as pontas. */
const BARS = [0.45, 0.7, 0.9, 1, 0.9, 0.7, 0.45];
const IDLE = [4, 6, 8, 10, 8, 6, 4];

/** Monograma "K" em círculo Azul Comando com detalhe em Verde Liberdade. */
export function KimMonogram({ size = "md", state = "parado" }: { size?: "sm" | "md"; state?: KimState }) {
  const box = size === "sm" ? "size-10 text-lg" : "size-16 text-3xl";
  return (
    <span className={cn("relative inline-flex shrink-0", box)} aria-hidden="true" data-monograma>
      {state === "ouvindo" ? (
        <>
          <span className="kyb-kim-anel absolute inset-0 rounded-full border-2 border-kyb-verde" />
          <span className="absolute -inset-1 rounded-full border-2 border-kyb-verde" />
        </>
      ) : null}
      <span className="flex size-full items-center justify-center rounded-full bg-kyb-azul font-semibold text-kyb-branco">K</span>
      <span className={cn("absolute right-0 bottom-0 rounded-full border-2 border-kyb-branco bg-kyb-verde", size === "sm" ? "size-3" : "size-4")} />
    </span>
  );
}

/**
 * Onda de voz: falando, as barras seguem `level` (tempos da ElevenLabs em lipsync.ts ou, sem tempos, o volume do áudio);
 * parada, ficam baixas e respiram devagar; pensando, três pontos.
 */
export function KimVoiceWave({ state, level = 0 }: { state: KimState; level?: number }) {
  const open = Math.max(0, Math.min(1, level));
  if (state === "pensando") {
    return (
      <span className="flex h-10 items-center gap-1.5" aria-hidden="true" data-onda="pensando">
        {[0, 1, 2].map((i) => (
          <span key={i} className="kyb-kim-ponto size-2.5 rounded-full bg-kyb-azul" style={{ "--kyb-ordem": i } as React.CSSProperties} />
        ))}
      </span>
    );
  }
  return (
    <span className={cn("flex h-10 items-center gap-1", state === "parado" && "kyb-kim-parado")} aria-hidden="true" data-onda={state} data-nivel={open.toFixed(2)}>
      {BARS.map((k, i) => (
        <span
          key={i}
          className={cn("w-1.5 rounded-full transition-[height] duration-100 ease-kyb", state === "falando" || state === "ouvindo" ? "bg-kyb-verde" : "bg-kyb-azul/40")}
          style={{ height: `${state === "falando" ? 6 + Math.round(open * k * 34) : IDLE[i]}px` }}
        />
      ))}
    </span>
  );
}

/** Cartão de identidade da Kim: monograma, nome, cargo, onda de voz e o rótulo fixo "voz sintética". */
export function KimIdentity({ state, level = 0 }: { state: KimState; level?: number }) {
  return (
    <div className="flex w-full flex-col items-center gap-3" role="img" aria-label={`${STATE_LABEL[state]}. Gestora da Equipe CBS, voz sintética.`} data-estado={state}>
      <div className="flex w-full items-center justify-center gap-4 rounded-kyb border border-kyb-linha bg-kyb-canvas p-4">
        <KimMonogram state={state} />
        <span className="flex min-w-0 flex-col">
          <span className="text-lg font-semibold text-kyb-azul">Kim</span>
          <span className="text-secundario text-kyb-mudo">Gestora da Equipe CBS</span>
        </span>
        <KimVoiceWave state={state} level={level} />
      </div>
      <span className="rounded-kyb-selo border border-kyb-linha bg-kyb-branco px-2 py-0.5 text-xs text-kyb-mudo">voz sintética</span>
    </div>
  );
}
