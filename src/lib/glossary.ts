// Palavras simples (S13): um texto por termo, o mesmo nas dicas e no "Glossário em 30 segundos" do /demo.
export const GLOSSARY = {
  cbs: { term: "CBS", text: "Contribuição sobre Bens e Serviços, o novo tributo federal sobre o consumo criado pela reforma tributária. O recolhimento começa em 1º de janeiro de 2027." },
  conciliacao: { term: "Conciliação", text: "Comparar duas fontes item por item. Aqui, cada nota fiscal com o que a Receita apurou." },
  creditoTravado: { term: "Crédito travado", text: "CBS que a empresa poderia abater, mas ainda não pode, porque o fornecedor não recolheu a parte dele." },
  dinheiroEmRisco: { term: "Dinheiro em risco", text: "Crédito travado somado às diferenças entre as notas e a Receita que ainda não foram resolvidas." },
  rad: { term: "RAD (recolhimento pelo adquirente)", text: "A empresa compradora paga a CBS no lugar do fornecedor que não pagou e, com isso, libera o próprio crédito." },
  darf: { term: "DARF", text: "A guia de pagamento da Receita Federal. Gerada não quer dizer paga: quem confirma o pagamento é a Receita." },
} as const;

export type GlossaryKey = keyof typeof GLOSSARY;
export const GLOSSARY_KEYS = Object.keys(GLOSSARY) as GlossaryKey[];
