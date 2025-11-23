# Plano 03: Integração Real das Features UI Premium

## Diagnóstico

### O que foi criado (hooks/componentes isolados)

```
src/lib/
├── theme/
│   ├── theme-provider.tsx     ✅ Criado, usado no layout
│   ├── use-accent.ts          ✅ Criado, NÃO usado
│   ├── components/
│   │   ├── theme-dialog.tsx   ✅ Criado, NÃO usado
│   │   └── theme-toggle.tsx   ✅ Criado, usado apenas na landing
├── i18n/
│   ├── i18n-provider.tsx      ✅ Criado, usado no layout
│   ├── locales.ts             ✅ Criado, NÃO usado nas páginas
└── ui/
    ├── sidebar/
    │   └── use-sidebar-resize.ts ✅ Criado, usado no SidebarRail
    └── settings/
        └── settings-panel.tsx   ✅ Criado, NÃO usado
```

### O que FALTA (integração na UI)

| Componente | Status | Problema |
|------------|--------|----------|
| `SidebarRail` | ❌ Não usado | AppSidebar não tem SidebarRail para resize |
| `ThemeDialog` | ❌ Não usado | Nenhum botão abre o dialog de temas |
| `LanguageSelector` | ❌ Não existe | Não há como trocar idioma |
| `SettingsPanel` | ❌ Não usado | Nenhum botão abre o painel |
| `useI18n` | ❌ Não usado | Textos hardcoded em português |
| `UserDropdownMenu` | ❌ Não existe | Dropdown do usuário é básico demais |

### Comparação com livchat-front

**livchat-front tem:**
- `UserDropdownMenu` completo com: Temas, Idioma, Settings, Billing, Logout
- `AppSidebar` que integra: ThemeDialog, SettingsPanel, UserDropdownMenu
- `SidebarRail` para resize VS Code-style
- Todos os textos traduzidos com `t("key")`

**saas-template tem:**
- Dropdown básico do usuário (só perfil, settings, logout)
- Sem acesso ao ThemeDialog
- Sem selector de idioma
- Textos hardcoded
- Sidebar sem resize real (SidebarRail não está no AppSidebar)

---

## Fases de Implementação

### Fase 1: UserDropdownMenu Premium

Criar componente que substitui o dropdown atual com:
- Avatar + Nome + Email
- Upgrade to Pro
- **Themes** (abre ThemeDialog)
- **Language** (submenu com pt-BR, en, es)
- **Settings** (abre SettingsPanel)
- Billing
- Notifications
- Logout

```
src/components/layout/user-dropdown-menu.tsx
```

### Fase 2: Integrar SidebarRail no AppSidebar

Adicionar `<SidebarRail />` ao componente `<Sidebar>` para permitir resize.

### Fase 3: Integrar ThemeDialog e SettingsPanel

No AppSidebar:
- Estado para controlar abertura do ThemeDialog
- Estado para controlar abertura do SettingsPanel
- Renderizar ambos os componentes

### Fase 4: Traduzir textos com useI18n

Substituir todos os textos hardcoded por `t("key")`:
- NavItems: "Home" → t("dashboard"), etc
- Labels: "Menu" → t("platform")
- Dropdown: "Sair" → t("logout")

### Fase 5: Configurar Sidebar collapsible="icon"

Alterar Sidebar para usar `collapsible="icon"` para comportamento VS Code-like.

### Fase 6: Mobile Header com Theme/Language

Adicionar ThemeToggle e Language selector no mobile header.

---

## Fase 1: UserDropdownMenu Premium

### 1.1 Testes PRIMEIRO

```typescript
// tests/unit/layout/user-dropdown-menu.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'

vi.mock('~/lib/i18n', () => ({
  useI18n: () => ({
    t: (key: string) => key,
    locale: 'pt-BR',
    setLocale: vi.fn(),
  }),
}))

vi.mock('~/lib/auth', () => ({
  useAuth: () => ({
    signOut: vi.fn(),
  }),
}))

describe('UserDropdownMenu', () => {
  const user = {
    fullName: 'John Doe',
    email: 'john@example.com',
    imageUrl: '/avatar.jpg',
  }

  it('should render user avatar and name', () => {
    render(<UserDropdownMenu user={user} />)
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('should show themes option', async () => {
    const user = userEvent.setup()
    render(<UserDropdownMenu user={mockUser} />)

    await user.click(screen.getByRole('button'))
    expect(screen.getByText('themes')).toBeInTheDocument()
  })

  it('should show language submenu with 3 options', async () => {
    const user = userEvent.setup()
    render(<UserDropdownMenu user={mockUser} />)

    await user.click(screen.getByRole('button'))
    await user.hover(screen.getByText('language'))

    expect(screen.getByText('portuguese')).toBeInTheDocument()
    expect(screen.getByText('english')).toBeInTheDocument()
    expect(screen.getByText('spanish')).toBeInTheDocument()
  })

  it('should call onOpenThemes when themes clicked', async () => {
    const onOpenThemes = vi.fn()
    const user = userEvent.setup()

    render(<UserDropdownMenu user={mockUser} onOpenThemes={onOpenThemes} />)

    await user.click(screen.getByRole('button'))
    await user.click(screen.getByText('themes'))

    expect(onOpenThemes).toHaveBeenCalled()
  })

  it('should call onOpenSettings when settings clicked', async () => {
    const onOpenSettings = vi.fn()
    const user = userEvent.setup()

    render(<UserDropdownMenu user={mockUser} onOpenSettings={onOpenSettings} />)

    await user.click(screen.getByRole('button'))
    await user.click(screen.getByText('settings'))

    expect(onOpenSettings).toHaveBeenCalled()
  })
})
```

### 1.2 Implementação

```typescript
// src/components/layout/user-dropdown-menu.tsx
"use client";

import * as React from "react";
import {
  ChevronsUpDown,
  Sparkles,
  Palette,
  Globe,
  Settings2,
  CreditCard,
  Bell,
  LogOut,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "~/components/ui/dropdown-menu";
import { SidebarMenuButton } from "~/components/ui/sidebar";
import { useI18n } from "~/lib/i18n";
import { useAuth, type AuthUser } from "~/lib/auth";

interface UserDropdownMenuProps {
  user: AuthUser | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
  activeHighlight?: boolean;
  onThemePointerDown?: () => void;
  onOpenThemes?: () => void;
  onOpenSettings?: () => void;
}

export function UserDropdownMenu({
  user,
  open,
  onOpenChange,
  triggerRef,
  activeHighlight,
  onThemePointerDown,
  onOpenThemes,
  onOpenSettings,
}: UserDropdownMenuProps) {
  const { t, locale, setLocale } = useI18n();
  const { signOut } = useAuth();

  const active = open || !!activeHighlight;

  const initials = React.useMemo(() => {
    const name = (user?.fullName ?? "").trim();
    if (name) {
      const parts = name.split(/\s+/).filter(Boolean);
      if (parts.length === 1) return parts[0]?.slice(0, 2).toUpperCase() ?? "U";
      return ((parts[0]?.[0] ?? "") + (parts[parts.length - 1]?.[0] ?? "")).toUpperCase();
    }
    const email = (user?.email ?? "").trim();
    if (email) return email[0]?.toUpperCase() ?? "U";
    return "U";
  }, [user?.fullName, user?.email]);

  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          ref={triggerRef}
          size="lg"
          data-active={active ? "true" : undefined}
          className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground"
        >
          <Avatar className="h-8 w-8 rounded-lg">
            <AvatarImage src={user?.imageUrl ?? undefined} alt={user?.fullName ?? "User"} />
            <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate font-semibold">{user?.fullName ?? "Usuário"}</span>
            <span className="truncate text-xs">{user?.email}</span>
          </div>
          <ChevronsUpDown className="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
        side="bottom"
        align="end"
        sideOffset={4}
      >
        <DropdownMenuLabel className="p-0 font-normal">
          <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
            <Avatar className="h-8 w-8 rounded-lg">
              <AvatarImage src={user?.imageUrl ?? undefined} alt={user?.fullName ?? "User"} />
              <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold">{user?.fullName ?? "Usuário"}</span>
              <span className="truncate text-xs">{user?.email}</span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <Sparkles />
            {t("upgradeToPro")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            onPointerDown={onThemePointerDown}
            onSelect={(e) => {
              e.preventDefault();
              onOpenThemes?.();
            }}
          >
            <Palette />
            {t("themes")}
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Globe />
              {t("language")}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="rounded-lg">
              <DropdownMenuItem
                className={locale === "pt-BR" ? "text-foreground" : undefined}
                style={locale === "pt-BR" ? {
                  backgroundColor: "color-mix(in srgb, var(--primary) 18%, transparent)",
                } : undefined}
                onSelect={() => setLocale("pt-BR")}
              >
                {t("portuguese")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={locale === "en" ? "text-foreground" : undefined}
                style={locale === "en" ? {
                  backgroundColor: "color-mix(in srgb, var(--primary) 18%, transparent)",
                } : undefined}
                onSelect={() => setLocale("en")}
              >
                {t("english")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={locale === "es" ? "text-foreground" : undefined}
                style={locale === "es" ? {
                  backgroundColor: "color-mix(in srgb, var(--primary) 18%, transparent)",
                } : undefined}
                onSelect={() => setLocale("es")}
              >
                {t("spanish")}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem onClick={onOpenSettings}>
            <Settings2 />
            {t("settings")}
          </DropdownMenuItem>
          <DropdownMenuItem>
            <CreditCard />
            {t("billing")}
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Bell />
            {t("notifications")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => signOut()}>
          <LogOut />
          {t("logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

---

## Fase 2: AppSidebar Integrado

### 2.1 AppSidebar Completo

```typescript
// src/components/layout/app-sidebar.tsx
"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CreditCard, Settings, FolderKanban } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "~/components/ui/sidebar";
import { UserDropdownMenu } from "./user-dropdown-menu";
import { ThemeDialog } from "~/lib/theme";
import { SettingsPanel } from "~/lib/ui/settings";
import { useAuth } from "~/lib/auth";
import { useI18n } from "~/lib/i18n";

export function AppSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { t } = useI18n();

  // State for dialogs/panels
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [themeOpen, setThemeOpen] = React.useState(false);
  const [themeAnchor, setThemeAnchor] = React.useState<{ left: number; top: number } | null>(null);
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [themeHighlight, setThemeHighlight] = React.useState(false);
  const profileTriggerRef = React.useRef<HTMLButtonElement>(null);

  // Nav items with translations
  const navItems = [
    { href: "/dashboard", label: t("dashboard"), icon: Home },
    { href: "/dashboard/projects", label: t("projects"), icon: FolderKanban },
    { href: "/dashboard/billing", label: t("billing"), icon: CreditCard },
    { href: "/dashboard/settings", label: t("settings"), icon: Settings },
  ];

  function openThemesPopup() {
    const profileButton = profileTriggerRef.current;
    setThemeHighlight(true);
    if (profileButton) {
      const rect = profileButton.getBoundingClientRect();
      setThemeAnchor({
        left: rect.left + window.scrollX,
        top: rect.top + window.scrollY,
      });
    }
    requestAnimationFrame(() => setProfileOpen(false));
    window.setTimeout(() => setThemeOpen(true), 170);
  }

  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader className="border-b px-4 py-3">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-xl font-bold group-data-[collapsible=icon]:hidden">
              SaaS Template
            </span>
            <span className="hidden text-xl font-bold group-data-[collapsible=icon]:block">
              S
            </span>
          </Link>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>{t("platform")}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href}
                      tooltip={item.label}
                    >
                      <Link href={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t p-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <UserDropdownMenu
                user={user}
                open={profileOpen}
                onOpenChange={setProfileOpen}
                triggerRef={profileTriggerRef}
                activeHighlight={themeOpen || themeHighlight}
                onThemePointerDown={() => setThemeHighlight(true)}
                onOpenThemes={openThemesPopup}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        {/* Resize rail - VS Code style */}
        <SidebarRail />
      </Sidebar>

      {/* Theme Dialog */}
      <ThemeDialog
        open={themeOpen}
        onOpenChange={(open) => {
          setThemeOpen(open);
          if (!open) setThemeHighlight(false);
        }}
        anchor={themeAnchor}
      />

      {/* Settings Panel */}
      <SettingsPanel
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        user={user}
      />
    </>
  );
}
```

---

## Fase 3: Atualizar I18nProvider

Adicionar `setLocale` no provider:

```typescript
// src/lib/i18n/i18n-provider.tsx
// Já deve ter setLocale no value do context
```

---

## Fase 4: Adicionar Traduções Faltantes

```typescript
// src/lib/i18n/locales.ts
// Adicionar chaves que faltam:
// viewProject, shareProject, deleteProject, etc
```

---

## Fase 5: Mobile Header com Theme

```typescript
// src/components/layout/mobile-header.tsx
// Adicionar ThemeToggle no header mobile
```

---

## Checklist de Execução

### Fase 1: UserDropdownMenu
- [ ] Escrever testes
- [ ] Implementar componente
- [ ] Exportar em index.ts
- [ ] Testes passando

### Fase 2: AppSidebar Integrado
- [ ] Adicionar SidebarRail
- [ ] Integrar UserDropdownMenu
- [ ] Integrar ThemeDialog
- [ ] Integrar SettingsPanel
- [ ] Usar useI18n para traduções
- [ ] Usar collapsible="icon"

### Fase 3: I18nProvider
- [ ] Verificar/adicionar setLocale no value
- [ ] Adicionar traduções faltantes

### Fase 4: Mobile Header
- [ ] Adicionar ThemeToggle
- [ ] Adicionar Language selector

### Fase 5: E2E Tests
- [ ] Testar resize da sidebar
- [ ] Testar abertura do ThemeDialog
- [ ] Testar troca de idioma
- [ ] Testar abertura do SettingsPanel

---

## Resultado Esperado

Após completar:

1. **Sidebar redimensionável** - Arrastar a borda direita para aumentar/diminuir
2. **Auto-collapse** - Arrastar muito para esquerda colapsa em modo ícone
3. **Dropdown do usuário premium** - Com todas as opções (temas, idioma, settings)
4. **ThemeDialog** - Abre ao clicar em "Temas"
5. **Language selector** - Submenu com 3 idiomas funcionais
6. **SettingsPanel** - Abre ao clicar em "Configurações"
7. **Textos traduzidos** - Toda UI usa t("key")

---

## Arquivos a Criar/Modificar

| Arquivo | Ação |
|---------|------|
| `src/components/layout/user-dropdown-menu.tsx` | Criar |
| `src/components/layout/app-sidebar.tsx` | Modificar (completo) |
| `src/components/layout/mobile-header.tsx` | Modificar |
| `src/components/layout/index.ts` | Adicionar export |
| `src/lib/i18n/locales.ts` | Adicionar chaves |
| `tests/unit/layout/user-dropdown-menu.test.tsx` | Criar |
| `tests/e2e/dashboard-features.spec.ts` | Criar |
