import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { getTableName, isTable } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import * as schema from "@/db/schema";

// Regra 9 do AGENTS.md: a auditoria só insere. Nenhum código em src/ atualiza ou apaga audit_log.
const SRC = join(__dirname, "..", "..");
// Única rotina que apaga tabelas por variável: o reset da demonstração (seedDemo), que não inclui audit_log.
const RESET_ROUTINE = "seed/seed.ts";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.tsx?$/.test(name) && !name.endsWith(".test.ts") ? [path] : [];
  });
}

const sources = files(SRC).map((f) => ({ file: relative(SRC, f), text: readFileSync(f, "utf8") }));
const lineOf = (text: string, index: number) => text.slice(0, index).split("\n").length;
const find = (re: RegExp, accept: (m: RegExpExecArray, file: string) => boolean = () => false) =>
  sources.flatMap(({ file, text }) => [...text.matchAll(re)].filter((m) => !accept(m, file)).map((m) => `${file}:${lineOf(text, m.index)}: ${m[0].replace(/\s+/g, " ")}`));

const tableExports = new Set(Object.entries(schema).filter(([, v]) => isTable(v)).map(([k]) => k));

describe("auditoria só insere (código-fonte)", () => {
  it("varre os arquivos de src/", () => {
    expect(sources.length).toBeGreaterThan(50);
    expect(getTableName(schema.auditLog)).toBe("audit_log");
    expect(tableExports.has("auditLog")).toBe(true);
  });

  it("nenhum .update(auditLog) nem .delete(auditLog) pelo Drizzle", () => {
    expect(find(/\.\s*(?:update|delete)\(\s*(?:\w+\.)?auditLog\b/g)).toEqual([]);
  });

  it("nenhum UPDATE, DELETE, TRUNCATE, ALTER ou DROP sobre audit_log em SQL escrito à mão", () => {
    expect(find(/\b(?:update|delete\s+from|truncate(?:\s+table)?|alter\s+table|drop\s+(?:table|trigger\s+\w+\s+on))\s+(?:only\s+)?"?audit_log\b/gi)).toEqual([]);
  });

  it("update/delete com tabela em variável só na rotina de reset da demo, e a lista dela não tem auditLog", () => {
    const dynamic = find(/\b(?:db|tx)\s*\.\s*(?:update|delete)\(\s*([A-Za-z_$][\w$]*)\s*\)/g, (m) => tableExports.has(m[1]));
    expect(dynamic.map((d) => d.split(":")[0])).toEqual([RESET_ROUTINE]);
    const seed = sources.find((s) => s.file === RESET_ROUTINE)!.text;
    const resetOrder = /const RESET_ORDER = \[([\s\S]*?)\] as const/.exec(seed)?.[1] ?? "";
    expect(resetOrder).toContain("s.users");
    expect(resetOrder).not.toMatch(/auditLog/);
  });
});
