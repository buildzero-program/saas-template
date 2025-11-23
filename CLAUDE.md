# CLAUDE.md - SaaS Template

## Visão Geral

Template SaaS para o programa BuildZero. Stack T3 com arquitetura desacoplada.

## Tech Stack

- **Framework:** Next.js 15 (App Router, Turbopack)
- **API:** tRPC
- **Database:** PostgreSQL + Prisma
- **UI:** shadcn/ui + Tailwind CSS 4
- **Auth:** Clerk (SDK only, ZERO componentes visuais)
- **Payments:** Ports/Adapters (PagarMe, Asaas, Stripe)
- **PWA:** @ducanh2912/next-pwa

## Arquitetura

### Ports/Adapters (Hexagonal)

```
src/lib/auth/
├── ports/auth-port.ts      # Interfaces
├── adapters/               # Implementações (Clerk, NextAuth...)
├── hooks/use-auth.ts       # Hook unificado
└── components/             # UI shadcn/ui

src/lib/payments/
├── ports/payment-port.ts   # Interfaces
└── adapters/               # Implementações (Stripe, PagarMe...)
```

**Regra:** Nenhum import direto de `@clerk/nextjs` fora de `adapters/`. Toda UI é nossa.

## Desenvolvimento com TDD

### Fluxo Obrigatório

1. Ler o plano atual em `/plans`
2. Escrever testes PRIMEIRO
3. Rodar `npm test` (deve falhar)
4. Implementar código mínimo
5. Rodar `npm test` (deve passar)
6. Refatorar se necessário
7. Finalizar com E2E em `/tests/e2e`

### Estrutura de Testes

```
tests/
├── unit/           # Vitest + Testing Library
│   └── auth/
│       └── components/
└── e2e/            # Playwright
```

### Comandos

```bash
npm test           # Unit tests (watch mode)
npm run test:ui    # Vitest UI
npm run test:e2e   # E2E Playwright
```

## Planos de Desenvolvimento

Cada feature segue um plano em `/plans`:

```
plans/
├── plan-01-auth-desacoplado.md   # Auth OAuth (Google + GitHub)
├── plan-02-payments.md           # (futuro)
└── ...
```

**Regra:** Seguir planos sequencialmente, fase por fase, com TDD.

## Convenções de Código

### Componentes

- **SEMPRE** usar `src/components/ui/` (shadcn/ui)
- **NUNCA** usar componentes visuais de providers (Clerk, Stripe...)
- Criar componentes customizados em `src/lib/[feature]/components/`

### Imports

```typescript
// Correto - usar alias
import { Button } from "~/components/ui/button";
import { useAuth } from "~/lib/auth";

// Errado - imports relativos longos
import { Button } from "../../../components/ui/button";
```

### Testes

```typescript
// Padrão de mock para hooks
vi.mock("~/lib/auth/hooks/use-auth", () => ({
  useAuth: () => ({
    signInWithOAuth: vi.fn(),
    // ...
  }),
}));
```

## Permissões Automáticas

Configurado em `.claude/settings.local.json`:

```json
{
  "permissions": {
    "allow": ["Bash(npm test:*)"]
  }
}
```

## Checklist por Feature

- [ ] Plano criado em `/plans`
- [ ] Testes unitários escritos PRIMEIRO
- [ ] Testes passando localmente
- [ ] Componentes usando shadcn/ui
- [ ] Sem imports diretos de providers
- [ ] E2E cobrindo fluxo principal
- [ ] Plano atualizado com checkboxes marcados

## Status Atual

**Plano concluído:** `plan-01-auth-desacoplado.md` ✅

Todas as fases:
- [x] Fase 0: Setup Vitest + Playwright
- [x] Fase 1: AuthClientPort expandido
- [x] Fase 2: OAuthButton (TDD)
- [x] Fase 3: SignInForm (TDD)
- [x] Fase 4: SignUpForm (TDD)
- [x] Fase 5: UserButton (TDD)
- [x] Fase 6: Clerk Client Adapter
- [x] Fase 7: SSO Callback route
- [x] Fase 8: Páginas de auth
- [x] Fase 9: Integração
- [x] Fase 10: E2E Tests

**Resultado:** 28 testes unitários + 8 testes E2E
