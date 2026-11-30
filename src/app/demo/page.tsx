import Link from "next/link";
import { PageHeader } from "@/components/under-construction";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getDb } from "@/db/client";
import { isSimulado } from "@/lib/config";
import { GLOSSARY, GLOSSARY_KEYS } from "@/lib/glossary";
import { listCompanies } from "@/services/carteira";
import { RestartButton } from "./restart-button";

export const dynamic = "force-dynamic";

type ScriptStep = { title: string; what: string; href: string; cta: string };

/** Roteiro de 3 minutos (docs/01): cada passo abre a tela certa, já no cliente Padaria Boa Massa. */
function scriptSteps(padariaId: string | null): ScriptStep[] {
  const cliente = padariaId ? `?cliente=${padariaId}` : "";
  return [
    { title: "Sala da Equipe", what: "Apresente a equipe: a Kim, gestora, e oito agentes digitais com nome e cargo; o Shin, revisor, refaz a conciliação do zero. Quem decide é sempre uma pessoa: a Ana, analista do escritório, e o Carlos, contador. No topo há dois caminhos: “Ver a equipe trabalhar” (rodada ao vivo) e “Ver resultados prontos” (a equipe roda sozinha); logo abaixo, a faixa “O que a equipe entregou” mostra o dinheiro em risco, o crédito travado, as decisões e as horas.", href: "/", cta: "Abrir a Sala da Equipe" },
    { title: "Rodar a equipe", what: "Clique em “Rodar a equipe” e acompanhe: o Hiro reúne as notas, o Akira busca a apuração na Receita, a Yui concilia, o Shin, revisor, refaz a conciliação, a Chie explica as diferenças, a Takara prepara a guia, o Mamoru lê as normas e o Nobu avisa o fornecedor.", href: "/", cta: "Rodar a equipe" },
    { title: "Carteira", what: "A Padaria Boa Massa aparece no topo: é o cliente com mais dinheiro em risco. Abra o detalhe da nota 1.284 do Moinho e leia a explicação da Chie.", href: "/carteira", cta: "Abrir a Carteira" },
    { title: "Semáforo de fornecedores", what: "Equipamentos Forno Forte está vermelho (não recolheu e recusou) e Moinho Estrela está amarelo (não recolheu e ainda não recusou).", href: `/fornecedores${cliente}`, cta: "Abrir Fornecedores" },
    { title: "RAD do C2", what: "Como Ana, analista do escritório, abra a proposta da nota 1.284 do Moinho: a Takara prepara a guia e deixa em rascunho (se não houver, clique em “Preparar proposta”). Confira e clique em “Enviar ao contador”. Clique em “Aprovar”: o servidor recusa, porque quem envia não aprova, e agente nunca aprova.", href: `/rad${cliente}`, cta: "Abrir RAD" },
    { title: "Aprovação do contador", what: "No cabeçalho, troque o papel para Carlos, contador. Antes de aprovar, clique em “Gerar DARF antes da aprovação”: o servidor recusa, porque DARF só sai de proposta aprovada. Depois aprove a proposta.", href: `/rad${cliente}`, cta: "Abrir a fila do contador" },
    { title: "DARF", what: "Ainda como contador, gere o DARF: Pix, código de barras e PDF. DARF gerado ainda não é DARF pago.", href: `/rad${cliente}`, cta: "Abrir RAD" },
    { title: "Mensagem", what: "O Nobu envia o DARF ao financeiro por e-mail e mostra a prévia do WhatsApp (simulado). Depois, em Sincronização, clique em “Sincronizar agora” na Padaria e fique na tela até o Akira terminar: a Receita confirma o pagamento.", href: "/sincronizacao", cta: "Abrir Sincronização" },
    { title: "Auditoria", what: "Veja as tentativas bloqueadas (DARF antes da aprovação, analista tentando aprovar): em “Bloqueadas”, cada uma aparece com quem tentou, quando e o resultado “negado”.", href: "/auditoria?resultado=negado", cta: "Abrir as tentativas bloqueadas" },
    { title: "Equipe", what: "Horas devolvidas e o valor em R$: quantas horas a equipe devolveu nesta rodada e quanto isso vale por mês (horas × custo da hora; projeção, não medição). Só o Carlos, contador, muda as premissas.", href: "/equipe", cta: "Abrir a Equipe" },
    { title: "Kim por voz", what: "Pergunte “Kim, o que eu preciso decidir hoje?”. Ela responde com os números da base, por voz quando a voz está ligada, e sempre com legenda. Depois pergunte “Kim, aprova a guia” e veja a recusa: a Kim não aprova nem gera nada.", href: "/kim", cta: "Falar com a Kim" },
  ];
}

export default async function DemoPage() {
  const companies = await listCompanies(getDb());
  const padaria = companies.find((c) => c.name.startsWith("Padaria Boa Massa")) ?? null;
  const steps = scriptSteps(padaria?.id ?? null);
  return (
    <>
      <PageHeader title="Demonstração" description="Roteiro guiado de 3 minutos sobre a base fictícia: 12 clientes e 412 notas, recriada todo dia às 06:00 de Brasília." />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <Card>
          <CardHeader>
            <CardTitle>Roteiro guiado</CardTitle>
            <CardDescription>Siga na ordem. Cada passo abre a tela certa; a decisão é sempre de uma pessoa, nunca de um agente.</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-4" data-demo-roteiro>
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-3">
                  <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-kyb-azul text-sm font-semibold text-kyb-branco">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold">{s.title}</p>
                    <p className="text-sm text-muted-foreground">{s.what}</p>
                    <Link href={s.href} className="mt-1 inline-block text-sm font-semibold text-kyb-azul underline underline-offset-4 hover:text-kyb-azul-2">
                      {s.cta}
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Glossário em 30 segundos</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col gap-3 text-sm" data-demo-glossario>
                {GLOSSARY_KEYS.map((k) => (
                  <div key={k}>
                    <dt className="font-semibold text-kyb-azul">{GLOSSARY[k].term}</dt>
                    <dd className="text-muted-foreground">{GLOSSARY[k].text}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Reiniciar demonstração</CardTitle>
              <CardDescription>
                Volta a base aos números de docs/06: zera solicitações à Receita, propostas, e-mails e rodadas, e roda a equipe de novo. A auditoria é mantida. Limite de uma vez por minuto.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isSimulado() ? (
                <RestartButton />
              ) : (
                <p className="text-sm text-muted-foreground">Disponível só no modo SIMULADO. Em modo REAL, a base é a do escritório e não é recriada.</p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>O que é simulado</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li>Receita Federal em modo SIMULADO: nenhuma consulta é real.</li>
                <li>WhatsApp e ligação simulados (adaptador da Nvoip sem envio).</li>
                <li>Sem login: o papel (Analista ou Contador) é trocado no cabeçalho.</li>
                <li>Empresas, CNPJs e fornecedores são fictícios.</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
