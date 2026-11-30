"use client";

import { useId, useRef, useState } from "react";
import { GLOSSARY, type GlossaryKey } from "@/lib/glossary";

/**
 * Termo com dica: o texto e um botão "?" que mostra o significado ao focar, passar o mouse ou tocar.
 * O leitor de tela ouve o significado como descrição do botão; Esc fecha.
 */
export function Dica({ id, children }: { id: GlossaryKey; children?: React.ReactNode }) {
  const g = GLOSSARY[id];
  const tipId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const show = () => {
    const r = button.current?.getBoundingClientRect();
    if (r) {
      const width = Math.min(288, window.innerWidth - 16);
      setPos({ top: r.bottom + 6, left: Math.max(8, Math.min(r.left - width / 2 + r.width / 2, window.innerWidth - width - 8)) });
    }
    setOpen(true);
  };
  const hide = () => setOpen(false);

  return (
    <span className="inline-flex items-baseline gap-1" data-dica={id}>
      <span>{children ?? g.term}</span>
      <button
        ref={button}
        type="button"
        aria-label={`O que é ${g.term}?`}
        aria-describedby={tipId}
        aria-expanded={open}
        onFocus={show}
        onBlur={hide}
        onMouseEnter={show}
        onMouseLeave={hide}
        onClick={() => (open ? hide() : show())}
        onKeyDown={(e) => {
          if (e.key === "Escape") hide();
        }}
        className="inline-flex size-4 shrink-0 translate-y-[-1px] cursor-help items-center justify-center self-center rounded-full border border-kyb-azul text-[0.625rem] leading-none font-bold text-kyb-azul focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kyb-verde"
      >
        ?
      </button>
      <span
        id={tipId}
        role="tooltip"
        hidden={!open}
        style={pos ? { top: pos.top, left: pos.left } : undefined}
        className="fixed z-50 w-[min(18rem,calc(100vw-1rem))] rounded-kyb-botao border border-kyb-linha bg-kyb-branco p-3 text-left text-secundario font-normal text-foreground shadow-kyb"
      >
        <strong className="block font-semibold text-kyb-azul">{g.term}</strong>
        {g.text}
      </span>
    </span>
  );
}
