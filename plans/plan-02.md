# Plano: UI Features Premium (TDD)

## Contexto

- **Base:** Análise do livchat-front (features existentes)
- **Objetivo:** Implementar features de UI profissionais com TDD
- **Melhorias:** Arquitetura desacoplada, melhor performance, mobile-first

---

## Features a Implementar

| Feature | Descrição | Prioridade |
|---------|-----------|------------|
| Dark Mode | Light/Dark/System com next-themes | Alta |
| Accent Colors | 9 cores de tema customizáveis | Alta |
| Multi-language (i18n) | PT-BR, EN, ES com type-safety | Alta |
| Sidebar Redimensionável | VS Code-like com drag | Alta |
| Bottom Sheet Mobile | ClickUp-like slide up/down | Alta |
| Theme Dialog | Seletor de tema visual | Média |
| Settings Panel | Notion-like com sombras premium | Média |
| Menu Animations | Transições suaves Notion/ClickUp | Média |

---

## Stack de Testes

| Nível | Ferramenta | O que testa |
|-------|------------|-------------|
| Unit/Component | Vitest + Testing Library | Hooks, providers, componentes |
| E2E | Playwright | Fluxos completos, responsividade |

---

## Estrutura de Diretórios

```
saas-template/
├── src/
│   ├── components/
│   │   └── ui/                      # shadcn/ui (melhorados)
│   │       ├── dialog.tsx           # + overlayStyle, animações
│   │       ├── dropdown-menu.tsx    # + sombras premium
│   │       ├── sidebar.tsx          # + resize
│   │       ├── sheet.tsx            # + bottom sheet mobile
│   │       └── skeleton.tsx
│   └── lib/
│       ├── i18n/
│       │   ├── index.ts             # Export público
│       │   ├── locales.ts           # Dicionários type-safe
│       │   ├── i18n-provider.tsx    # Context provider
│       │   └── use-i18n.ts          # Hook
│       ├── theme/
│       │   ├── index.ts             # Export público
│       │   ├── theme-provider.tsx   # Wrapper next-themes
│       │   ├── use-accent.ts        # Hook de accent color
│       │   └── components/
│       │       └── theme-dialog.tsx # Seletor visual
│       └── ui/
│           ├── sidebar/
│           │   ├── use-sidebar-resize.ts
│           │   ├── sidebar-provider.tsx
│           │   └── components/
│           │       ├── app-sidebar.tsx
│           │       └── sidebar-rail.tsx
│           └── mobile/
│               ├── use-bottom-sheet.ts
│               └── bottom-sheet.tsx
├── tests/
│   ├── unit/
│   │   ├── i18n/
│   │   │   ├── i18n-provider.test.tsx
│   │   │   └── use-i18n.test.tsx
│   │   ├── theme/
│   │   │   ├── use-accent.test.tsx
│   │   │   └── theme-dialog.test.tsx
│   │   └── ui/
│   │       ├── sidebar-resize.test.tsx
│   │       └── bottom-sheet.test.tsx
│   └── e2e/
│       ├── theme.spec.ts
│       ├── i18n.spec.ts
│       └── sidebar.spec.ts
└── globals.css                      # + accent colors CSS vars
```

---

## Fase 0: Dependências

### 0.1 Instalar Dependências

```bash
# Theme
npm install next-themes

# Já instalados: shadcn/ui, Vitest, Playwright
```

### 0.2 Componentes shadcn/ui necessários

```bash
npx shadcn-ui@latest add dialog dropdown-menu sheet skeleton avatar tooltip separator
```

---

## Fase 1: Dark Mode + next-themes (TDD)

### 1.1 Testes PRIMEIRO

```typescript
// tests/unit/theme/theme-provider.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ThemeProvider, useTheme } from '~/lib/theme'

// Mock next-themes
vi.mock('next-themes', () => ({
  ThemeProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useTheme: vi.fn(() => ({
    theme: 'system',
    setTheme: vi.fn(),
    resolvedTheme: 'light',
  })),
}))

describe('ThemeProvider', () => {
  it('should render children', () => {
    render(
      <ThemeProvider>
        <div>Test Content</div>
      </ThemeProvider>
    )
    expect(screen.getByText('Test Content')).toBeInTheDocument()
  })

  it('should pass correct props to next-themes', () => {
    // Verifica que attribute="class" e enableSystem são passados
  })
})
```

### 1.2 Implementar ThemeProvider

```typescript
// src/lib/theme/theme-provider.tsx
"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

type ThemeProviderProps = ComponentProps<typeof NextThemesProvider>;

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}

export { useTheme } from "next-themes";
```

### 1.3 Atualizar layout.tsx

```typescript
// src/app/layout.tsx
import { ThemeProvider } from "~/lib/theme";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ThemeProvider>
          {/* ... outros providers */}
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

---

## Fase 2: Accent Colors (TDD)

### 2.1 CSS Variables

```css
/* src/app/globals.css */

/* Accent color palette - 9 cores */
:root[data-accent="zinc"] {
  --primary: var(--color-zinc-600);
  --ring: var(--color-zinc-500);
  --sidebar-primary: var(--primary);
}
.dark[data-accent="zinc"] {
  --primary: var(--color-zinc-300);
  --ring: var(--color-zinc-400);
  --sidebar-primary: var(--primary);
}

:root[data-accent="red"] {
  --primary: var(--color-red-600);
  --ring: var(--color-red-500);
  --sidebar-primary: var(--primary);
}
.dark[data-accent="red"] {
  --primary: var(--color-red-300);
  --ring: var(--color-red-400);
  --sidebar-primary: var(--primary);
}

:root[data-accent="orange"] {
  --primary: var(--color-orange-600);
  --ring: var(--color-orange-500);
  --sidebar-primary: var(--primary);
}
.dark[data-accent="orange"] {
  --primary: var(--color-orange-300);
  --ring: var(--color-orange-400);
  --sidebar-primary: var(--primary);
}

:root[data-accent="yellow"] {
  --primary: var(--color-yellow-600);
  --ring: var(--color-yellow-500);
  --sidebar-primary: var(--primary);
}
.dark[data-accent="yellow"] {
  --primary: var(--color-yellow-300);
  --ring: var(--color-yellow-400);
  --sidebar-primary: var(--primary);
}

:root[data-accent="emerald"] {
  --primary: var(--color-emerald-600);
  --ring: var(--color-emerald-500);
  --sidebar-primary: var(--primary);
}
.dark[data-accent="emerald"] {
  --primary: var(--color-emerald-300);
  --ring: var(--color-emerald-400);
  --sidebar-primary: var(--primary);
}

:root[data-accent="teal"] {
  --primary: var(--color-teal-600);
  --ring: var(--color-teal-500);
  --sidebar-primary: var(--primary);
}
.dark[data-accent="teal"] {
  --primary: var(--color-teal-300);
  --ring: var(--color-teal-400);
  --sidebar-primary: var(--primary);
}

:root[data-accent="cyan"] {
  --primary: var(--color-cyan-600);
  --ring: var(--color-cyan-500);
  --sidebar-primary: var(--primary);
}
.dark[data-accent="cyan"] {
  --primary: var(--color-cyan-300);
  --ring: var(--color-cyan-400);
  --sidebar-primary: var(--primary);
}

:root[data-accent="indigo"] {
  --primary: var(--color-indigo-600);
  --ring: var(--color-indigo-500);
  --sidebar-primary: var(--primary);
}
.dark[data-accent="indigo"] {
  --primary: var(--color-indigo-300);
  --ring: var(--color-indigo-400);
  --sidebar-primary: var(--primary);
}

:root[data-accent="violet"] {
  --primary: var(--color-violet-600);
  --ring: var(--color-violet-500);
  --sidebar-primary: var(--primary);
}
.dark[data-accent="violet"] {
  --primary: var(--color-violet-300);
  --ring: var(--color-violet-400);
  --sidebar-primary: var(--primary);
}

/* Menu animations */
@keyframes menu-in {
  from { opacity: 0; scale: 0.92; }
  to { opacity: 1; scale: 1; }
}

@keyframes menu-out {
  from { opacity: 1; scale: 1; }
  to { opacity: 0; scale: 0.98; }
}
```

### 2.2 Testes PRIMEIRO

```typescript
// tests/unit/theme/use-accent.test.tsx
import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useAccent, ACCENT_OPTIONS } from '~/lib/theme/use-accent'

describe('useAccent', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('data-accent')
  })

  it('should return default accent "indigo"', () => {
    const { result } = renderHook(() => useAccent())
    expect(result.current.accent).toBe('indigo')
  })

  it('should return all 9 accent options', () => {
    const { result } = renderHook(() => useAccent())
    expect(result.current.options).toHaveLength(9)
    expect(result.current.options).toContain('zinc')
    expect(result.current.options).toContain('indigo')
    expect(result.current.options).toContain('violet')
  })

  it('should update accent when setAccent is called', () => {
    const { result } = renderHook(() => useAccent())

    act(() => {
      result.current.setAccent('red')
    })

    expect(result.current.accent).toBe('red')
  })

  it('should persist accent to localStorage', () => {
    const { result } = renderHook(() => useAccent())

    act(() => {
      result.current.setAccent('emerald')
    })

    expect(localStorage.getItem('prefs:accent')).toBe('emerald')
  })

  it('should apply data-accent attribute to html element', () => {
    const { result } = renderHook(() => useAccent())

    act(() => {
      result.current.setAccent('teal')
    })

    expect(document.documentElement.getAttribute('data-accent')).toBe('teal')
  })

  it('should load persisted accent from localStorage', () => {
    localStorage.setItem('prefs:accent', 'cyan')

    const { result } = renderHook(() => useAccent())

    // useEffect runs after initial render
    expect(result.current.accent).toBe('cyan')
  })

  it('should fallback to default if invalid accent in localStorage', () => {
    localStorage.setItem('prefs:accent', 'invalid-color')

    const { result } = renderHook(() => useAccent())

    expect(result.current.accent).toBe('indigo')
  })
})
```

### 2.3 Implementar Hook

```typescript
// src/lib/theme/use-accent.ts
"use client";

import { useState, useEffect } from "react";

export type Accent =
  | "zinc"
  | "red"
  | "orange"
  | "yellow"
  | "emerald"
  | "teal"
  | "cyan"
  | "indigo"
  | "violet";

export const ACCENT_OPTIONS: Accent[] = [
  "zinc",
  "red",
  "orange",
  "yellow",
  "emerald",
  "teal",
  "cyan",
  "indigo",
  "violet",
];

const STORAGE_KEY = "prefs:accent";
const DEFAULT_ACCENT: Accent = "indigo";

function isValidAccent(value: string | null): value is Accent {
  return !!value && (ACCENT_OPTIONS as string[]).includes(value);
}

export function useAccent(defaultAccent: Accent = DEFAULT_ACCENT) {
  const [accent, setAccentState] = useState<Accent>(defaultAccent);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const next = isValidAccent(saved) ? saved : defaultAccent;
      setAccentState(next);
      document.documentElement.setAttribute("data-accent", next);
    } catch {
      // localStorage not available
    }
  }, [defaultAccent]);

  // Persist and apply when changes
  const setAccent = (newAccent: Accent) => {
    try {
      localStorage.setItem(STORAGE_KEY, newAccent);
      document.documentElement.setAttribute("data-accent", newAccent);
    } catch {
      // localStorage not available
    }
    setAccentState(newAccent);
  };

  return { accent, setAccent, options: ACCENT_OPTIONS } as const;
}
```

---

## Fase 3: Multi-language i18n (TDD)

### 3.1 Testes PRIMEIRO

```typescript
// tests/unit/i18n/use-i18n.test.tsx
import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { I18nProvider, useI18n } from '~/lib/i18n'

// Wrapper com provider
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <I18nProvider>{children}</I18nProvider>
)

describe('useI18n', () => {
  beforeEach(() => {
    document.cookie = 'NEXT_LOCALE=; max-age=0'
  })

  it('should return default locale pt-BR', () => {
    const { result } = renderHook(() => useI18n(), { wrapper })
    expect(result.current.locale).toBe('pt-BR')
  })

  it('should translate keys correctly', () => {
    const { result } = renderHook(() => useI18n(), { wrapper })
    expect(result.current.t('settings')).toBe('Configurações')
  })

  it('should change locale and update translations', () => {
    const { result } = renderHook(() => useI18n(), { wrapper })

    act(() => {
      result.current.setLocale('en')
    })

    expect(result.current.locale).toBe('en')
    expect(result.current.t('settings')).toBe('Settings')
  })

  it('should persist locale to cookie', () => {
    const { result } = renderHook(() => useI18n(), { wrapper })

    act(() => {
      result.current.setLocale('es')
    })

    expect(document.cookie).toContain('NEXT_LOCALE=es')
  })

  it('should return key if translation not found', () => {
    const { result } = renderHook(() => useI18n(), { wrapper })
    expect(result.current.t('nonexistent_key')).toBe('nonexistent_key')
  })

  it('should throw error if used outside provider', () => {
    expect(() => {
      renderHook(() => useI18n())
    }).toThrow('useI18n must be used within I18nProvider')
  })
})
```

### 3.2 Type-Safe Locales

```typescript
// src/lib/i18n/locales.ts
export type Locale = "pt-BR" | "en" | "es";

export const locales: Locale[] = ["pt-BR", "en", "es"];

// Type-safe translation keys
export type TranslationKey = keyof typeof ptBR;

const ptBR = {
  // Navigation
  dashboard: "Dashboard",
  settings: "Configurações",
  profile: "Perfil",
  logout: "Sair",

  // Theme
  themes: "Temas",
  appearance: "Aparência",
  light: "Claro",
  dark: "Escuro",
  auto: "Automático",
  accentColor: "Cor de destaque",

  // Language
  language: "Idioma",
  portuguese: "Português (Brasil)",
  english: "English",
  spanish: "Español",

  // Sidebar
  teams: "Workspaces",
  addTeam: "Adicionar workspace",
  platform: "Plataforma",
  projects: "Projetos",
  more: "Mais",

  // Actions
  save: "Salvar",
  cancel: "Cancelar",
  close: "Fechar",
  confirm: "Confirmar",
  delete: "Excluir",

  // User
  account: "Conta",
  name: "Nome",
  email: "E-mail",
  changeEmail: "Alterar e-mail",

  // Workspace
  workspace: "Workspace",
  workspaceName: "Nome do workspace",
  people: "Pessoas",
  searchPeople: "Pesquisar pessoas",
  addMembers: "Adicionar membros",
  member: "Membro",
  admin: "Administrador",

  // Billing
  billing: "Cobrança",
  upgradeToPro: "Fazer upgrade para Pro",
  notifications: "Notificações",
} as const;

const en: typeof ptBR = {
  dashboard: "Dashboard",
  settings: "Settings",
  profile: "Profile",
  logout: "Log out",

  themes: "Themes",
  appearance: "Appearance",
  light: "Light",
  dark: "Dark",
  auto: "Auto",
  accentColor: "Accent Color",

  language: "Language",
  portuguese: "Português (Brasil)",
  english: "English",
  spanish: "Español",

  teams: "Workspaces",
  addTeam: "Add workspace",
  platform: "Platform",
  projects: "Projects",
  more: "More",

  save: "Save",
  cancel: "Cancel",
  close: "Close",
  confirm: "Confirm",
  delete: "Delete",

  account: "Account",
  name: "Name",
  email: "Email",
  changeEmail: "Change email",

  workspace: "Workspace",
  workspaceName: "Workspace name",
  people: "People",
  searchPeople: "Search people",
  addMembers: "Add members",
  member: "Member",
  admin: "Admin",

  billing: "Billing",
  upgradeToPro: "Upgrade to Pro",
  notifications: "Notifications",
};

const es: typeof ptBR = {
  dashboard: "Panel",
  settings: "Configuraciones",
  profile: "Perfil",
  logout: "Cerrar sesión",

  themes: "Temas",
  appearance: "Apariencia",
  light: "Claro",
  dark: "Oscuro",
  auto: "Automático",
  accentColor: "Color de acento",

  language: "Idioma",
  portuguese: "Português (Brasil)",
  english: "English",
  spanish: "Español",

  teams: "Espacios de trabajo",
  addTeam: "Agregar espacio",
  platform: "Plataforma",
  projects: "Proyectos",
  more: "Más",

  save: "Guardar",
  cancel: "Cancelar",
  close: "Cerrar",
  confirm: "Confirmar",
  delete: "Eliminar",

  account: "Cuenta",
  name: "Nombre",
  email: "Correo electrónico",
  changeEmail: "Cambiar correo",

  workspace: "Espacio de trabajo",
  workspaceName: "Nombre del espacio",
  people: "Personas",
  searchPeople: "Buscar personas",
  addMembers: "Agregar miembros",
  member: "Miembro",
  admin: "Administrador",

  billing: "Facturación",
  upgradeToPro: "Mejorar a Pro",
  notifications: "Notificaciones",
};

export const dictionaries: Record<Locale, typeof ptBR> = {
  "pt-BR": ptBR,
  en,
  es,
};

export function t(locale: Locale, key: TranslationKey | string): string {
  const dict = dictionaries[locale] ?? dictionaries["pt-BR"];
  return (dict as Record<string, string>)[key] ?? key;
}
```

### 3.3 Implementar Provider

```typescript
// src/lib/i18n/i18n-provider.tsx
"use client";

import { createContext, useContext, useState, useCallback, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { t as tLib, type Locale, type TranslationKey } from "./locales";

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey | string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const COOKIE_NAME = "NEXT_LOCALE";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

function readCookieLocale(): Locale {
  if (typeof document === "undefined") return "pt-BR";

  const match = document.cookie.match(/(?:^|; )NEXT_LOCALE=([^;]+)/);
  if (match?.[1]) {
    try {
      const value = decodeURIComponent(match[1]);
      if (value === "pt-BR" || value === "en" || value === "es") {
        return value as Locale;
      }
    } catch {
      // Invalid cookie value
    }
  }
  return "pt-BR";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>("pt-BR");

  // Hydrate from cookie on mount
  useEffect(() => {
    setLocaleState(readCookieLocale());
  }, []);

  const setLocale = useCallback((newLocale: Locale) => {
    // Persist to cookie
    if (typeof document !== "undefined") {
      document.cookie = `${COOKIE_NAME}=${encodeURIComponent(newLocale)}; max-age=${COOKIE_MAX_AGE}; path=/`;
    }
    setLocaleState(newLocale);
    router.refresh();
  }, [router]);

  const value = useMemo<I18nContextValue>(() => ({
    locale,
    setLocale,
    t: (key: TranslationKey | string) => tLib(locale, key),
  }), [locale, setLocale]);

  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return context;
}
```

---

## Fase 4: Theme Dialog (TDD)

### 4.1 Testes PRIMEIRO

```typescript
// tests/unit/theme/theme-dialog.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ThemeDialog } from '~/lib/theme/components/theme-dialog'

const mockSetTheme = vi.fn()
const mockSetAccent = vi.fn()

vi.mock('next-themes', () => ({
  useTheme: () => ({
    theme: 'system',
    setTheme: mockSetTheme,
  }),
}))

vi.mock('~/lib/theme/use-accent', () => ({
  useAccent: () => ({
    accent: 'indigo',
    setAccent: mockSetAccent,
    options: ['zinc', 'red', 'orange', 'yellow', 'emerald', 'teal', 'cyan', 'indigo', 'violet'],
  }),
}))

vi.mock('~/lib/i18n', () => ({
  useI18n: () => ({
    t: (key: string) => key,
  }),
}))

describe('ThemeDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render appearance options (light, dark, auto)', () => {
    render(<ThemeDialog open={true} onOpenChange={() => {}} />)

    expect(screen.getByRole('button', { name: /light/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /dark/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /auto/i })).toBeInTheDocument()
  })

  it('should render all 9 accent color options', () => {
    render(<ThemeDialog open={true} onOpenChange={() => {}} />)

    expect(screen.getByRole('button', { name: /zinc/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /indigo/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /violet/i })).toBeInTheDocument()
  })

  it('should call setTheme when appearance option clicked', async () => {
    const user = userEvent.setup()
    render(<ThemeDialog open={true} onOpenChange={() => {}} />)

    await user.click(screen.getByRole('button', { name: /dark/i }))

    expect(mockSetTheme).toHaveBeenCalledWith('dark')
  })

  it('should call setAccent when accent color clicked', async () => {
    const user = userEvent.setup()
    render(<ThemeDialog open={true} onOpenChange={() => {}} />)

    await user.click(screen.getByRole('button', { name: /emerald/i }))

    expect(mockSetAccent).toHaveBeenCalledWith('emerald')
  })

  it('should highlight current theme selection', () => {
    render(<ThemeDialog open={true} onOpenChange={() => {}} />)

    const autoButton = screen.getByRole('button', { name: /auto/i })
    expect(autoButton).toHaveAttribute('aria-pressed', 'true')
  })

  it('should not render when closed', () => {
    render(<ThemeDialog open={false} onOpenChange={() => {}} />)

    expect(screen.queryByRole('button', { name: /light/i })).not.toBeInTheDocument()
  })
})
```

### 4.2 Implementar ThemeDialog

```typescript
// src/lib/theme/components/theme-dialog.tsx
"use client";

import { useTheme } from "next-themes";
import { CheckIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "~/components/ui/dialog";
import { useAccent } from "../use-accent";
import { useI18n } from "~/lib/i18n";

interface ThemeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  anchor?: { left: number; top: number } | null;
}

export function ThemeDialog({ open, onOpenChange, anchor }: ThemeDialogProps) {
  const { theme, setTheme } = useTheme();
  const { accent, setAccent, options } = useAccent();
  const { t } = useI18n();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[420px] p-3 overflow-hidden rounded-lg"
        style={anchor ? {
          position: "fixed",
          left: anchor.left,
          top: anchor.top,
          transform: "translateY(calc(-100% - 4px))",
        } : undefined}
      >
        <DialogTitle className="sr-only">{t("themes")}</DialogTitle>

        <div className="pt-2 space-y-4">
          {/* Appearance */}
          <section>
            <h3 className="text-xs font-medium text-muted-foreground mb-2">
              {t("appearance")}
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <AppearanceCard
                label={t("light")}
                active={theme === "light"}
                onClick={() => setTheme("light")}
                preview="light"
              />
              <AppearanceCard
                label={t("dark")}
                active={theme === "dark"}
                onClick={() => setTheme("dark")}
                preview="dark"
              />
              <AppearanceCard
                label={t("auto")}
                active={theme === "system"}
                onClick={() => setTheme("system")}
                preview="system"
              />
            </div>
          </section>

          {/* Accent Colors */}
          <section>
            <h3 className="text-xs font-medium text-muted-foreground mb-2">
              {t("accentColor")}
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {options.map((opt) => {
                const selected = accent === opt;
                const accentVar = `var(--color-${opt}-600)`;
                const tinted = `color-mix(in srgb, ${accentVar} 18%, transparent)`;

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAccent(opt)}
                    aria-pressed={selected}
                    className="group flex h-9 items-center justify-between rounded-md border px-2 text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-background hover:bg-muted/50"
                    style={selected ? {
                      backgroundColor: tinted,
                      borderColor: `var(--color-${opt}-600)`,
                    } : undefined}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="size-3 rounded-full"
                        style={{ backgroundColor: `var(--color-${opt}-600)` }}
                      />
                      <span className="capitalize">{opt}</span>
                    </span>
                    {selected && (
                      <CheckIcon
                        className="size-3"
                        style={{ color: `var(--color-${opt}-600)` }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AppearanceCard({
  label,
  active,
  onClick,
  preview,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  preview: "light" | "dark" | "system";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex flex-col gap-1.5 rounded-lg border p-2 transition hover:bg-muted/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        active ? "ring-2 ring-ring border-transparent" : ""
      }`}
    >
      {/* Mini preview */}
      <div className="relative h-14 w-full overflow-hidden rounded-md">
        <ThemePreview variant={preview} />
      </div>
      <span className="text-[11px] font-medium">{label}</span>
    </button>
  );
}

function ThemePreview({ variant }: { variant: "light" | "dark" | "system" }) {
  const lightContent = (
    <div className="bg-white">
      <div className="flex h-4 items-center gap-1 border-b border-neutral-200 px-2">
        <span className="h-2 w-8 rounded-sm bg-neutral-200" />
        <span className="h-2 w-12 rounded-sm bg-neutral-300" />
      </div>
      <div className="flex h-[calc(3.5rem-1rem)] gap-2 p-2">
        <div className="flex w-1/3 flex-col gap-1">
          <span className="h-2 w-10 rounded-sm bg-neutral-200" />
          <span className="h-2 w-12 rounded-sm bg-neutral-300" />
        </div>
        <div className="flex w-2/3 flex-col gap-1">
          <span className="h-2 w-24 rounded-sm bg-neutral-200" />
          <span className="h-2 w-32 rounded-sm bg-neutral-300" />
        </div>
      </div>
    </div>
  );

  const darkContent = (
    <div className="absolute inset-0 bg-neutral-900">
      <div className="flex h-4 items-center gap-1 border-b border-neutral-800 px-2">
        <span className="h-2 w-8 rounded-sm bg-neutral-800" />
        <span className="h-2 w-12 rounded-sm bg-neutral-700" />
      </div>
      <div className="flex h-[calc(3.5rem-1rem)] gap-2 p-2">
        <div className="flex w-1/3 flex-col gap-1">
          <span className="h-2 w-10 rounded-sm bg-neutral-800" />
          <span className="h-2 w-12 rounded-sm bg-neutral-700" />
        </div>
        <div className="flex w-2/3 flex-col gap-1">
          <span className="h-2 w-24 rounded-sm bg-neutral-800" />
          <span className="h-2 w-32 rounded-sm bg-neutral-700" />
        </div>
      </div>
    </div>
  );

  if (variant === "light") return <div className="relative z-0">{lightContent}</div>;
  if (variant === "dark") return darkContent;

  // System: half light, half dark
  return (
    <>
      <div className="relative z-0">{lightContent}</div>
      <div className="absolute top-0 right-0 bottom-0" style={{ left: "calc(50% - 1px)" }}>
        {darkContent}
      </div>
    </>
  );
}
```

---

## Fase 5: Sidebar Redimensionável (TDD)

### 5.1 Testes PRIMEIRO

```typescript
// tests/unit/ui/use-sidebar-resize.test.tsx
import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useSidebarResize } from '~/lib/ui/sidebar/use-sidebar-resize'

describe('useSidebarResize', () => {
  const mockOnResize = vi.fn()
  const mockOnToggle = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return dragRef and handleMouseDown', () => {
    const { result } = renderHook(() => useSidebarResize({
      currentWidth: '16rem',
      onResize: mockOnResize,
      onToggle: mockOnToggle,
    }))

    expect(result.current.dragRef).toBeDefined()
    expect(result.current.handleMouseDown).toBeDefined()
  })

  it('should clamp width between min and max', () => {
    const { result } = renderHook(() => useSidebarResize({
      currentWidth: '16rem',
      onResize: mockOnResize,
      onToggle: mockOnToggle,
      minResizeWidth: '14rem',
      maxResizeWidth: '22rem',
    }))

    // Simular drag para valor abaixo do mínimo
    // O hook deve clampar para o mínimo
  })

  it('should call onToggle when dragged below collapse threshold', () => {
    const { result } = renderHook(() => useSidebarResize({
      currentWidth: '16rem',
      onResize: mockOnResize,
      onToggle: mockOnToggle,
      enableAutoCollapse: true,
      autoCollapseThreshold: 1.5,
    }))

    // Simular drag para colapsar
  })

  it('should persist width to cookie when provided', () => {
    const { result } = renderHook(() => useSidebarResize({
      currentWidth: '16rem',
      onResize: mockOnResize,
      widthCookieName: 'sidebar:width',
    }))

    // Simular resize e verificar cookie
  })
})
```

### 5.2 Implementar Hook (baseado no livchat)

```typescript
// src/lib/ui/sidebar/use-sidebar-resize.ts
// Copiar e adaptar o hook do livchat-front
// Ver arquivo: /tmp/livchat-study/hooks/use-sidebar-resize.ts
```

---

## Fase 6: Bottom Sheet Mobile (TDD)

### 6.1 Conceito

Bottom Sheet estilo ClickUp para mobile:
- Abre de baixo para cima
- Drag para baixo fecha
- Snap points (25%, 50%, 90%)
- Responsivo ao toque

### 6.2 Testes PRIMEIRO

```typescript
// tests/unit/ui/use-bottom-sheet.test.tsx
import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { useBottomSheet } from '~/lib/ui/mobile/use-bottom-sheet'

describe('useBottomSheet', () => {
  it('should start closed by default', () => {
    const { result } = renderHook(() => useBottomSheet())
    expect(result.current.isOpen).toBe(false)
  })

  it('should open to default snap point', () => {
    const { result } = renderHook(() => useBottomSheet())

    act(() => {
      result.current.open()
    })

    expect(result.current.isOpen).toBe(true)
    expect(result.current.snapPoint).toBe(0.5) // 50%
  })

  it('should close when dragged below threshold', () => {
    const { result } = renderHook(() => useBottomSheet())

    act(() => {
      result.current.open()
    })

    act(() => {
      result.current.onDrag(0.1) // Dragged to 10%
    })

    expect(result.current.isOpen).toBe(false)
  })

  it('should snap to nearest point', () => {
    const { result } = renderHook(() => useBottomSheet({
      snapPoints: [0.25, 0.5, 0.9],
    }))

    act(() => {
      result.current.open()
      result.current.onDrag(0.7) // Between 0.5 and 0.9
    })

    expect(result.current.snapPoint).toBe(0.9) // Snaps to nearest
  })
})
```

### 6.3 Implementar Hook

```typescript
// src/lib/ui/mobile/use-bottom-sheet.ts
"use client";

import { useState, useCallback, useRef } from "react";

interface UseBottomSheetOptions {
  snapPoints?: number[];
  defaultSnapPoint?: number;
  closeThreshold?: number;
}

export function useBottomSheet(options: UseBottomSheetOptions = {}) {
  const {
    snapPoints = [0.25, 0.5, 0.9],
    defaultSnapPoint = 0.5,
    closeThreshold = 0.15,
  } = options;

  const [isOpen, setIsOpen] = useState(false);
  const [snapPoint, setSnapPoint] = useState(defaultSnapPoint);
  const dragStartY = useRef(0);
  const currentY = useRef(0);

  const open = useCallback((point?: number) => {
    setIsOpen(true);
    setSnapPoint(point ?? defaultSnapPoint);
  }, [defaultSnapPoint]);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const onDragStart = useCallback((y: number) => {
    dragStartY.current = y;
    currentY.current = y;
  }, []);

  const onDrag = useCallback((newPoint: number) => {
    if (newPoint < closeThreshold) {
      close();
      return;
    }

    // Find nearest snap point
    const nearest = snapPoints.reduce((prev, curr) =>
      Math.abs(curr - newPoint) < Math.abs(prev - newPoint) ? curr : prev
    );

    setSnapPoint(nearest);
  }, [snapPoints, closeThreshold, close]);

  const onDragEnd = useCallback(() => {
    // Already handled in onDrag
  }, []);

  return {
    isOpen,
    snapPoint,
    open,
    close,
    onDragStart,
    onDrag,
    onDragEnd,
  };
}
```

---

## Fase 7: Componentes UI Premium (TDD)

### 7.1 Dialog com Overlay Customizado

```typescript
// src/components/ui/dialog.tsx
// Adicionar props overlayClassName e overlayStyle
// Adicionar animações menu-in/menu-out
// Ver: /tmp/livchat-study/components/ui/dialog.tsx
```

### 7.2 Dropdown Menu com Sombras Premium

```typescript
// src/components/ui/dropdown-menu.tsx
// Adicionar sombras shadow-xl shadow-black/15 dark:shadow-black/40
// Adicionar animações
// Ver: /tmp/livchat-study/components/ui/dropdown-menu.tsx
```

---

## Fase 8: Settings Panel (TDD)

### 8.1 Componente inspirado no Notion

- Overlay escuro (oklch(0 0 0 / 0.65))
- Aspect ratio 16:9
- Seções: Account, Workspace, People
- Avatar com hover actions
- Nested dialogs para edição

```typescript
// src/lib/ui/components/settings-panel.tsx
// Ver: /tmp/livchat-study/components/settings-panel.tsx
```

---

## Fase 9: E2E Tests

```typescript
// tests/e2e/theme.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Theme & Appearance', () => {
  test('should toggle dark mode', async ({ page }) => {
    await page.goto('/dashboard')

    // Open theme dialog
    await page.click('[data-testid="theme-trigger"]')

    // Click dark mode
    await page.click('button:has-text("Dark")')

    // Verify dark class on html
    await expect(page.locator('html')).toHaveClass(/dark/)
  })

  test('should change accent color', async ({ page }) => {
    await page.goto('/dashboard')

    await page.click('[data-testid="theme-trigger"]')
    await page.click('button:has-text("emerald")')

    await expect(page.locator('html')).toHaveAttribute('data-accent', 'emerald')
  })

  test('should persist theme preference', async ({ page, context }) => {
    await page.goto('/dashboard')

    await page.click('[data-testid="theme-trigger"]')
    await page.click('button:has-text("Dark")')

    // Reload page
    await page.reload()

    // Should still be dark
    await expect(page.locator('html')).toHaveClass(/dark/)
  })
})

// tests/e2e/i18n.spec.ts
test.describe('Internationalization', () => {
  test('should change language to English', async ({ page }) => {
    await page.goto('/dashboard')

    await page.click('[data-testid="language-trigger"]')
    await page.click('text=English')

    // Verify text changed
    await expect(page.locator('[data-testid="settings-label"]')).toHaveText('Settings')
  })

  test('should persist language preference', async ({ page }) => {
    await page.goto('/dashboard')

    await page.click('[data-testid="language-trigger"]')
    await page.click('text=Español')

    await page.reload()

    await expect(page.locator('[data-testid="settings-label"]')).toHaveText('Configuraciones')
  })
})

// tests/e2e/sidebar.spec.ts
test.describe('Sidebar', () => {
  test('should resize sidebar by dragging', async ({ page }) => {
    await page.goto('/dashboard')

    const rail = page.locator('[data-sidebar="rail"]')
    const sidebar = page.locator('[data-sidebar="sidebar"]')

    const initialWidth = await sidebar.evaluate(el => el.offsetWidth)

    // Drag rail
    await rail.dragTo(rail, {
      targetPosition: { x: 50, y: 0 },
    })

    const newWidth = await sidebar.evaluate(el => el.offsetWidth)
    expect(newWidth).toBeGreaterThan(initialWidth)
  })

  test('should collapse sidebar when dragged below threshold', async ({ page }) => {
    await page.goto('/dashboard')

    const rail = page.locator('[data-sidebar="rail"]')

    // Drag far left to collapse
    await rail.dragTo(rail, {
      targetPosition: { x: -200, y: 0 },
    })

    // Verify collapsed state
    await expect(page.locator('[data-state="collapsed"]')).toBeVisible()
  })

  test('should work with keyboard (arrow keys)', async ({ page }) => {
    await page.goto('/dashboard')

    const rail = page.locator('[data-sidebar="rail"]')
    await rail.focus()

    const sidebar = page.locator('[data-sidebar="sidebar"]')
    const initialWidth = await sidebar.evaluate(el => el.offsetWidth)

    await page.keyboard.press('ArrowRight')

    const newWidth = await sidebar.evaluate(el => el.offsetWidth)
    expect(newWidth).toBeGreaterThan(initialWidth)
  })
})

// tests/e2e/mobile.spec.ts
test.describe('Mobile', () => {
  test.use({ viewport: { width: 375, height: 667 } }) // iPhone SE

  test('should show bottom sheet instead of sidebar', async ({ page }) => {
    await page.goto('/dashboard')

    // Sidebar should be hidden on mobile
    await expect(page.locator('[data-sidebar="sidebar"]')).not.toBeVisible()

    // Trigger should open sheet
    await page.click('[data-testid="mobile-menu"]')

    await expect(page.locator('[data-testid="bottom-sheet"]')).toBeVisible()
  })

  test('should close bottom sheet when dragged down', async ({ page }) => {
    await page.goto('/dashboard')

    await page.click('[data-testid="mobile-menu"]')

    const sheet = page.locator('[data-testid="bottom-sheet"]')

    // Drag down
    await sheet.dispatchEvent('touchstart', { touches: [{ clientY: 300 }] })
    await sheet.dispatchEvent('touchmove', { touches: [{ clientY: 600 }] })
    await sheet.dispatchEvent('touchend')

    await expect(sheet).not.toBeVisible()
  })
})
```

---

## Checklist de Execução (TDD)

### Fase 0: Dependências
- [ ] Instalar next-themes
- [ ] Verificar componentes shadcn/ui

### Fase 1: Dark Mode
- [ ] Escrever testes ThemeProvider
- [ ] Implementar ThemeProvider
- [ ] Atualizar layout.tsx
- [ ] Testes passando

### Fase 2: Accent Colors
- [ ] Adicionar CSS variables no globals.css
- [ ] Escrever testes use-accent
- [ ] Implementar hook
- [ ] Testes passando

### Fase 3: i18n
- [ ] Escrever testes useI18n
- [ ] Implementar locales type-safe
- [ ] Implementar I18nProvider
- [ ] Testes passando

### Fase 4: Theme Dialog
- [ ] Escrever testes ThemeDialog
- [ ] Implementar componente
- [ ] Testes passando

### Fase 5: Sidebar Redimensionável
- [ ] Escrever testes useSidebarResize
- [ ] Implementar hook
- [ ] Atualizar sidebar.tsx
- [ ] Testes passando

### Fase 6: Bottom Sheet Mobile
- [ ] Escrever testes useBottomSheet
- [ ] Implementar hook
- [ ] Implementar componente
- [ ] Testes passando

### Fase 7: Componentes UI Premium
- [ ] Atualizar dialog.tsx
- [ ] Atualizar dropdown-menu.tsx
- [ ] Adicionar animações CSS

### Fase 8: Settings Panel
- [ ] Implementar componente base
- [ ] Adicionar seções (Account, Workspace)
- [ ] Testes passando

### Fase 9: E2E Tests
- [ ] theme.spec.ts
- [ ] i18n.spec.ts
- [ ] sidebar.spec.ts
- [ ] mobile.spec.ts
- [ ] Todos passando

---

## Resultado Final

Após completar todas as fases:

1. **Dark Mode** com 3 opções (Light/Dark/System)
2. **9 Accent Colors** customizáveis
3. **i18n Type-Safe** com 3 idiomas
4. **Sidebar Redimensionável** estilo VS Code
5. **Bottom Sheet Mobile** estilo ClickUp
6. **UI Premium** com sombras e animações Notion-like
7. **100% Testado** com TDD

---

## Referência: Arquivos do LivChat

Arquivos clonados para estudo em `/tmp/livchat-study/`:

- `lib/i18n.ts` - Dicionários de tradução
- `components/providers/i18n-provider.tsx` - Provider i18n
- `hooks/use-accent.ts` - Hook de accent color
- `hooks/use-sidebar-resize.ts` - Hook de resize (485 linhas)
- `components/ui/sidebar.tsx` - Sidebar com SidebarRail
- `components/ui/dialog.tsx` - Dialog customizado
- `components/ui/dropdown-menu.tsx` - Menu com sombras
- `components/theme-dialog.tsx` - Seletor de tema
- `components/settings-panel.tsx` - Painel de configurações
- `components/user-dropdown-menu.tsx` - Menu do usuário
- `app/globals.css` - CSS variables e animações
