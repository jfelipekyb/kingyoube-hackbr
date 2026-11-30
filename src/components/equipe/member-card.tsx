import { cn } from "@/lib/utils";

/** Monograma da inicial em círculo Azul Comando com detalhe em Verde Liberdade (mesmo padrão da Kim, docs/11 seção 5). Sem foto nem rosto. */
export function Monogram({ name, size = "sm", className }: { name: string; size?: "xs" | "sm" | "md"; className?: string }) {
  const box = size === "xs" ? "size-7 text-sm" : size === "sm" ? "size-10 text-lg" : "size-16 text-3xl";
  return (
    <span className={cn("relative inline-flex shrink-0", box, className)} aria-hidden="true" data-monograma>
      <span className="flex size-full items-center justify-center rounded-full bg-kyb-azul font-semibold text-kyb-branco">{name.charAt(0)}</span>
      <span className={cn("absolute right-0 bottom-0 rounded-full border-2 border-kyb-branco bg-kyb-verde", size === "md" ? "size-4" : size === "sm" ? "size-3" : "size-2.5")} />
    </span>
  );
}

/** Selo pequeno: "agente digital" ou "pessoa". */
export function KindBadge({ kind }: { kind: "agente" | "pessoa" }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-kyb-selo border px-2 py-0.5 text-xs font-medium",
        kind === "pessoa" ? "border-kyb-azul bg-kyb-azul text-kyb-branco" : "border-kyb-linha bg-kyb-canvas-2 text-kyb-azul",
      )}
    >
      {kind === "pessoa" ? "pessoa" : "agente digital"}
    </span>
  );
}

/** Cabeçalho do cartão: monograma, "Nome · Cargo" em destaque e o selo; a frase do que faz vem embaixo. */
export function MemberHeading({ person, title, kind, as: Tag = "p", size = "sm" }: { person: string; title: string; kind: "agente" | "pessoa"; as?: "p" | "h3"; size?: "xs" | "sm" }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <Monogram name={person} size={size} />
      <span className="flex min-w-0 flex-col items-start gap-1">
        <Tag className="font-semibold text-kyb-azul">
          {person} · {title}
        </Tag>
        <KindBadge kind={kind} />
      </span>
    </span>
  );
}

export function MemberCard({ person, title, does, kind, className, children }: { person: string; title: string; does: string; kind: "agente" | "pessoa"; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-2", className)} data-membro={person}>
      <MemberHeading person={person} title={title} kind={kind} />
      <p className="text-secundario text-muted-foreground">{does}</p>
      {children}
    </div>
  );
}
