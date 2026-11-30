import type { Metadata } from "next";
import { Georama } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { Logo } from "@/components/shell/logo";
import { ModeBadge } from "@/components/shell/mode-badge";
import { Nav } from "@/components/shell/nav";
import { PageTransition } from "@/components/shell/page-transition";
import { Tour } from "@/components/shell/tour";
import { CompanySelector, RoleSelector } from "@/components/shell/selectors";
import { HeaderContext, MobileMenu } from "@/components/shell/mobile-shell";
import { getDb } from "@/db/client";
import { demoToday } from "@/lib/clock";
import { demoRoleSwitchEnabled, OFFICE_NAME, receitaMode } from "@/lib/config";
import { formatDateBR } from "@/lib/dates";
import { currentCompanyId, currentUser } from "@/lib/demo-session";
import { DEMO_USERS } from "@/seed/demo-data";
import { listCompanies } from "@/services/carteira";
import { isSimulado } from "@/lib/config";
import { personLabel } from "@/services/equipe/agents";
import { RestartButton } from "./demo/restart-button";

const georama = Georama({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-georama",
});

export const metadata: Metadata = {
  title: "Equipe CBS · KingYouBe",
  description: "Equipe digital que confere as notas da carteira com a CBS apurada pela Receita",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const mode = receitaMode();
  const [user, companyId, companies] = await Promise.all([currentUser(), currentCompanyId(), listCompanies(getDb())]);

  return (
    <html lang="pt-BR" className={georama.variable}>
      <body className="font-sans antialiased">
        <a
          href="#conteudo"
          className="sr-only z-50 rounded-kyb-botao bg-kyb-verde px-3 py-2 text-kyb-azul focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Pular para o conteúdo
        </a>
        <div className="flex min-h-screen">
          <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-6 overflow-y-auto bg-kyb-azul px-3 py-5 text-kyb-branco lg:flex">
            <SidebarContent />
          </aside>
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 border-b border-kyb-linha bg-kyb-branco">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 lg:gap-x-6 lg:px-6">
                <MobileMenu>
                  <SidebarContent />
                </MobileMenu>
                <Link href="/" className="rounded-kyb-botao focus-visible:outline-2 focus-visible:outline-kyb-azul-2 lg:hidden" data-tour="logo">
                  <Logo variant="positivo" className="h-7" />
                </Link>
                <HeaderContext summary={`${OFFICE_NAME} · ${personLabel(user.role) ?? user.name}`}>
                  <div className="text-sm font-semibold">{OFFICE_NAME}</div>
                  <CompanySelector companies={companies} value={companyId} />
                  {demoRoleSwitchEnabled() ? (
                    <RoleSelector value={user.role} users={DEMO_USERS.map((u) => ({ role: u.role, name: u.name }))} />
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      {personLabel(user.role) ?? user.name} · pessoa
                    </span>
                  )}
                  {mode === "SIMULADO" ? (
                    <span className="text-secundario text-muted-foreground">Hoje da demo: {formatDateBR(demoToday())}</span>
                  ) : null}
                </HeaderContext>
                <div className="ml-auto flex items-center gap-2 lg:gap-3">
                  <ModeBadge mode={mode} className="hidden sm:inline-flex" />
                  <Tour />
                </div>
                <ModeBadge mode={mode} className="w-full justify-center sm:hidden" />
              </div>
            </header>
            <main id="conteudo" className="mx-auto w-full min-w-0 max-w-(--kyb-largura-max) flex-1 p-4 sm:p-6">
              <PageTransition>{children}</PageTransition>
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}

function SidebarContent() {
  return (
    <>
      <Link href="/" className="kyb-logo-entrada block rounded-kyb-botao px-3 focus-visible:outline-2 focus-visible:outline-kyb-verde" data-tour="logo">
        <Logo variant="negativo" />
        <span className="mt-2 block text-rotulo text-kyb-branco/75">Equipe CBS · Hack Brasil 2026</span>
      </Link>
      <Nav />
      <div className="mt-auto flex flex-col gap-3 px-3 text-secundario text-kyb-branco/75">
        {isSimulado() ? <RestartButton compact /> : null}
        <Link href="/demo" className="underline underline-offset-4 hover:text-kyb-branco">
          Roteiro e reinício da demonstração
        </Link>
      </div>
    </>
  );
}
