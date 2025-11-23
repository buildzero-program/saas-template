import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { Button } from "~/components/ui/button";
import { SignInButton, SignUpButton, UserButton } from "~/lib/auth";
import { ArrowRight, Zap, Shield, Smartphone } from "lucide-react";
import { ThemeToggle } from "~/lib/theme/components/theme-toggle";

export default async function HomePage() {
  const { userId } = await auth();
  const isSignedIn = !!userId;

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <Link href="/" className="text-xl font-bold">
            SaaS Template
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {isSignedIn ? (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/dashboard">Dashboard</Link>
                </Button>
                <UserButton />
              </>
            ) : (
              <>
                <SignInButton>
                  <Button variant="ghost" size="sm">
                    Entrar
                  </Button>
                </SignInButton>
                <SignUpButton>
                  <Button size="sm">Começar grátis</Button>
                </SignUpButton>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center md:py-24">
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
          Seu produto SaaS{" "}
          <span className="text-muted-foreground">começa aqui</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground md:text-xl">
          Um template moderno e completo para construir seu próximo SaaS.
          Mobile-first, pagamentos desacoplados e autenticação pronta.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {isSignedIn ? (
            <Button size="lg" className="gap-2" asChild>
              <Link href="/dashboard">
                Ir para Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <SignUpButton>
              <Button size="lg" className="gap-2">
                Começar grátis
                <ArrowRight className="h-4 w-4" />
              </Button>
            </SignUpButton>
          )}
          <Button size="lg" variant="outline" asChild>
            <Link href="https://github.com" target="_blank">
              Ver no GitHub
            </Link>
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-muted/50 px-4 py-16 md:py-24">
        <div className="container mx-auto">
          <h2 className="mb-12 text-center text-3xl font-bold">
            Tudo que você precisa
          </h2>
          <div className="grid gap-8 md:grid-cols-3">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Smartphone className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">Mobile-first</h3>
              <p className="text-muted-foreground">
                Design responsivo inspirado em Notion e ClickUp. PWA pronto para
                instalar.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">Auth Desacoplado</h3>
              <p className="text-muted-foreground">
                Clerk integrado com arquitetura para migrar facilmente para
                NextAuth ou outro provider.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">Payments Flexível</h3>
              <p className="text-muted-foreground">
                Arquitetura ports/adapters para Stripe, PagarMe, Asaas ou
                qualquer gateway.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t px-4 py-8">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-sm text-muted-foreground">
            BuildZero SaaS Template
          </p>
          <p className="text-sm text-muted-foreground">
            Feito com T3 Stack, shadcn/ui e Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}
