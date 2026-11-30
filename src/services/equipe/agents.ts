// Agentes da Equipe CBS (docs/09). `key` e `name` são estáveis; `person`, `title` e `does` `meaning` são o que a tela mostra; cada nome diz o que o agente faz (decisão do time, 30/11/2026).
export const AGENTS = [
  { key: "kim", name: "Kim · gestora", role: "Resume a carteira e responde por voz", person: "Kim", title: "Gestora da equipe", does: "Acompanha o trabalho da equipe e responde, por voz ou texto, o que precisa da sua decisão hoje. Não aprova nada.", meaning: "Kim: do coreano, ouro." },
  { key: "captura", name: "Captura", role: "Recebe as notas da carteira", person: "Jorge", title: "Assistente fiscal", does: "Reúne as notas fiscais de compra e de venda de todos os clientes da carteira.", meaning: "Jorge: do grego, o que cultiva e colhe." },
  { key: "apuracao", name: "Apuração", role: "Busca na Receita débitos, créditos, pagamentos e recolhimentos", person: "Clara", title: "Analista de apuração", does: "Consulta na Receita Federal a apuração da CBS de cada cliente: débitos, créditos, pagamentos e recolhimentos.", meaning: "Clara: do latim, clara; apurar é deixar claro." },
  { key: "conciliador", name: "Conciliador", role: "Casa nota × Receita e classifica", person: "Irene", title: "Analista de conciliação", does: "Compara cada nota fiscal com o que a Receita apurou e separa o que confere do que precisa de atenção.", meaning: "Irene: do grego, paz; conciliar é pacificar os números." },
  { key: "conferente", name: "Conferente", role: "Refaz a conciliação de forma independente e aponta diferenças", person: "Vera", title: "Revisora", does: "Refaz toda a conciliação do zero, de forma independente, e aponta qualquer diferença antes de chegar ao contador.", meaning: "Vera: do latim, verdadeira." },
  { key: "analista", name: "Analista", role: "Explica cada item que pede atenção", person: "Sofia", title: "Analista de divergências", does: "Explica cada diferença em linguagem simples: o que aconteceu, quanto vale e o que fazer.", meaning: "Sofia: do grego, sabedoria." },
  { key: "tesouraria", name: "Tesouraria", role: "Prepara a proposta de guia RAD (rascunho)", person: "Gaspar", title: "Analista de tesouraria", does: "Prepara o recolhimento pelo adquirente (RAD) e a guia DARF. Nada é pago sem a aprovação do contador.", meaning: "Gaspar: do persa, guardião do tesouro." },
  { key: "vigia", name: "Vigia", role: "Lê a documentação da Receita e o site do fornecedor", person: "Heitor", title: "Analista de normas", does: "Acompanha as páginas oficiais da Receita sobre a CBS, avisa quando uma regra muda e encontra o contato do fornecedor.", meaning: "Heitor: do grego, o que guarda e protege." },
  { key: "mensageiro", name: "Mensageiro", role: "Envia cobrança, DARF e alertas", person: "Ângelo", title: "Assistente de relacionamento", does: "Cobra o fornecedor que não recolheu e envia a guia ao financeiro, por e-mail e WhatsApp (simulado).", meaning: "Ângelo: do grego, mensageiro." },
] as const;

export type AgentKey = (typeof AGENTS)[number]["key"];
export type Agent = (typeof AGENTS)[number];

export const AGENT_KEYS = AGENTS.map((a) => a.key) as AgentKey[];

export function isAgentKey(value: string): value is AgentKey {
  return (AGENT_KEYS as string[]).includes(value);
}

export const agentByKey = (key: string) => AGENTS.find((a) => a.key === key);

/** "Vera · Revisora"; chave desconhecida volta como veio. */
export function agentLabel(key: string): string {
  const a = agentByKey(key);
  return a ? `${a.person} · ${a.title}` : key;
}

/** Pessoas da demo (quem decide é sempre uma pessoa), pelo papel do usuário. */
export const DEMO_PEOPLE = {
  analista: { person: "Ana", title: "Analista do escritório", does: "Confere o que a equipe preparou e envia a guia ao contador. Não aprova." },
  contador: { person: "Carlos", title: "Contador", does: "Decide: aprova ou recusa cada guia. Nenhuma guia sai sem ele." },
} as const;

export function personLabel(role: string): string | null {
  const p = DEMO_PEOPLE[role as keyof typeof DEMO_PEOPLE];
  return p ? `${p.person} · ${p.title}` : null;
}
