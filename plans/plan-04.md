# Plano 04: Polimento Premium UI

## Objetivo

Implementar detalhes visuais premium que elevam a experiência do usuário, baseado no livchat-front.

---

## Diagnóstico do Estado Atual

### O que já temos:
- ✅ Sidebar com `collapsible="icon"` e `SidebarRail`
- ✅ `useSidebarResize` com auto-collapse, cooldown, persistência em cookie
- ✅ Keyboard shortcut `Cmd+B` para toggle sidebar
- ✅ ThemeDialog com 9 accent colors
- ✅ Animações `menu-in` / `menu-out` no CSS
- ✅ Sistema i18n com 3 idiomas

### O que falta (Alta Prioridade):

| Item | Status | Descrição |
|------|--------|-----------|
| **Notch visual no Rail** | ❌ | Indicador pill de 3px que aparece no hover |
| **Header quadrado perfeito** | ❌ | Logo/ícone `aspect-square size-8` quando collapsed |
| **Avatar preload** | ❌ | Evitar flash de iniciais ao carregar avatar |
| **Skeleton nas páginas** | ❌ | Usar skeleton como no livchat em vez de conteúdo real |
| **Remover URLs inexistentes** | ❌ | Projects, Settings vão para 404 |
| **Animações menu-in/out aplicadas** | ❌ | CSS existe mas não está aplicado nos componentes |

---

## Fase 1: Notch Visual no SidebarRail

### Problema
O `SidebarRail` atual não tem indicador visual de que é arrastável. O livchat tem um "notch" (pill de 3px) que aparece no hover.

### Solução
Adicionar pseudo-elemento `::after` com:
- Largura: 3px
- Altura: 12 (h-12 = 48px)
- Border-radius: rounded-full
- Cor: transparent → `sidebar-border` no hover/active/dragging
- Posição: centralizado verticalmente

### Código (sidebar.tsx:346-357)

```diff
className={cn(
- "hover:after:bg-sidebar-border absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] sm:flex",
+ "absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear group-data-[side=left]:-right-4 group-data-[side=right]:left-0 sm:flex overflow-hidden",
+ // Notch indicator (pill 3px)
+ "after:absolute after:top-1/2 after:-translate-y-1/2 after:h-12 after:w-[3px] after:rounded-full after:bg-transparent after:transition-colors",
+ "group-data-[side=left]:after:right-0 group-data-[side=right]:after:left-0",
+ "hover:after:bg-sidebar-border focus-visible:after:bg-sidebar-border active:after:bg-sidebar-border",
+ "data-[dragging=true]:after:bg-sidebar-border",
  ...
)}
```

---

## Fase 2: Header com Quadrado Perfeito

### Problema
Quando a sidebar está colapsada, o logo/header não forma um quadrado perfeito. No livchat:
- Container: `aspect-square size-8` (32x32px)
- Largura da sidebar collapsed: `3rem` (48px)
- Resultado: ícone centralizado em quadrado

### Solução
Modificar `SidebarHeader` no `app-sidebar.tsx`:

```tsx
<SidebarHeader className="border-b">
  <SidebarMenu>
    <SidebarMenuItem>
      <SidebarMenuButton
        size="lg"
        className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
        asChild
      >
        <Link href="/dashboard">
          {/* Ícone quadrado perfeito quando collapsed */}
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <span className="text-lg font-bold">S</span>
          </div>
          {/* Texto só aparece quando expandido */}
          <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate font-semibold">SaaS Template</span>
            <span className="truncate text-xs text-muted-foreground">Pro</span>
          </div>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  </SidebarMenu>
</SidebarHeader>
```

---

## Fase 3: Avatar Preload (Evitar Flash)

### Problema
Quando o avatar do usuário carrega, primeiro aparece as iniciais e depois a imagem. Isso causa "flash".

### Solução
Hook que pré-carrega a imagem antes de mostrar:

```tsx
// src/hooks/use-avatar-ready.ts
import * as React from "react";

export function useAvatarReady(imageUrl: string | null | undefined) {
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    const url = imageUrl || "";
    if (!url) {
      setReady(true);
      return;
    }
    setReady(false);
    let cancelled = false;
    const img = new Image();
    img.onload = () => !cancelled && setReady(true);
    img.onerror = () => !cancelled && setReady(true);
    img.src = url;
    return () => { cancelled = true; };
  }, [imageUrl]);

  return ready;
}
```

### Uso no UserDropdownMenu

```tsx
const avatarReady = useAvatarReady(user?.imageUrl);

// Mostrar skeleton enquanto carrega
{!avatarReady ? (
  <Skeleton className="h-8 w-8 rounded-lg" />
) : (
  <Avatar className="h-8 w-8 rounded-lg">
    <AvatarImage src={user?.imageUrl ?? undefined} />
    <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
  </Avatar>
)}
```

---

## Fase 4: Dashboard com Skeleton

### Problema
A página dashboard atual tem conteúdo real (cards com "Seu Plano", "Uso", etc). O padrão do livchat é usar apenas skeletons/placeholders.

### Solução
Substituir conteúdo por skeletons estilo livchat:

```tsx
// src/app/(app)/dashboard/page.tsx
import { Skeleton } from "~/components/ui/skeleton";

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid auto-rows-min gap-4 md:grid-cols-3">
        <Skeleton className="aspect-video rounded-xl" />
        <Skeleton className="aspect-video rounded-xl" />
        <Skeleton className="aspect-video rounded-xl" />
      </div>
      <Skeleton className="min-h-[60vh] flex-1 rounded-xl md:min-h-min" />
    </div>
  );
}
```

---

## Fase 5: Remover URLs Inexistentes

### Problema
Links para `/dashboard/projects`, `/dashboard/settings`, `/dashboard/billing` levam a 404 ou páginas que não existem.

### Solução
1. Manter apenas `/dashboard` como página real
2. Remover items do nav que levam para páginas inexistentes
3. Ou criar páginas básicas com skeleton

### Opção A: Simplificar Navigation

```tsx
// app-sidebar.tsx
const navItems = [
  { href: "/dashboard", label: t("dashboard"), icon: Home },
  // Remover os outros por enquanto
];
```

### Opção B: Criar páginas skeleton (Recomendado)

```
src/app/(app)/dashboard/
├── page.tsx           # Dashboard (skeleton)
├── projects/
│   └── page.tsx       # Projects (skeleton)
├── billing/
│   └── page.tsx       # Billing (skeleton)
└── settings/
    └── page.tsx       # Settings (skeleton)
```

Cada página:
```tsx
import { Skeleton } from "~/components/ui/skeleton";

export default function ProjectsPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="grid auto-rows-min gap-4 md:grid-cols-3">
        <Skeleton className="aspect-video rounded-xl" />
        <Skeleton className="aspect-video rounded-xl" />
        <Skeleton className="aspect-video rounded-xl" />
      </div>
      <Skeleton className="min-h-[60vh] flex-1 rounded-xl md:min-h-min" />
    </div>
  );
}
```

---

## Fase 6: Aplicar Animações menu-in/out

### Problema
As animações `menu-in` e `menu-out` existem no CSS mas não estão aplicadas nos componentes de dropdown/popover.

### Solução
Aplicar nos componentes:

1. **DropdownMenuContent** (dropdown-menu.tsx)
```diff
className={cn(
  "bg-popover text-popover-foreground z-50 ...",
+ "data-[state=open]:animate-[menu-in_220ms_cubic-bezier(0.22,1,0.36,1)]",
+ "data-[state=closed]:animate-[menu-out_160ms_ease-in]",
  ...
)}
```

2. **DropdownMenuSubContent** (dropdown-menu.tsx)
```diff
className={cn(
  "bg-popover text-popover-foreground z-50 ...",
+ "data-[state=open]:animate-[menu-in_220ms_cubic-bezier(0.22,1,0.36,1)]",
+ "data-[state=closed]:animate-[menu-out_160ms_ease-in]",
  ...
)}
```

3. **PopoverContent** (popover.tsx) - se existir

4. **TooltipContent** (tooltip.tsx) - opcional, pode deixar animação padrão

---

## Checklist de Execução

### Fase 1: Notch Visual
- [ ] Modificar `SidebarRail` em `sidebar.tsx`
- [ ] Adicionar classes `::after` para o notch
- [ ] Testar hover, focus, active, dragging states

### Fase 2: Header Quadrado
- [ ] Modificar `SidebarHeader` em `app-sidebar.tsx`
- [ ] Usar `aspect-square size-8` no container do ícone
- [ ] Testar em estado collapsed

### Fase 3: Avatar Preload
- [ ] Criar hook `useAvatarReady`
- [ ] Aplicar no `UserDropdownMenu`
- [ ] Aplicar no `SidebarFooter` (se usar avatar lá também)
- [ ] Testar com conexão lenta

### Fase 4: Dashboard Skeleton
- [ ] Substituir conteúdo do dashboard por skeletons
- [ ] Seguir padrão grid 3 colunas + área grande

### Fase 5: URLs/Páginas
- [ ] Criar `/dashboard/projects/page.tsx` com skeleton
- [ ] Criar `/dashboard/settings/page.tsx` com skeleton
- [ ] Verificar se `/dashboard/billing/page.tsx` já existe
- [ ] Testar todas as navegações

### Fase 6: Animações
- [ ] Aplicar `menu-in/out` no `DropdownMenuContent`
- [ ] Aplicar `menu-in/out` no `DropdownMenuSubContent`
- [ ] Testar abertura/fechamento de menus

---

## Resultado Esperado

Após completar:

1. **Notch visual** - Ao passar mouse no rail, aparece pill vertical indicando que é arrastável
2. **Header quadrado** - Quando sidebar colapsada, logo é um quadrado 32x32px centralizado
3. **Avatar sem flash** - Avatar carrega suavemente sem mostrar iniciais primeiro
4. **Páginas skeleton** - Todas as páginas mostram skeleton placeholder
5. **Animações premium** - Menus abrem/fecham com efeito bounce suave

---

## Arquivos a Criar/Modificar

| Arquivo | Ação |
|---------|------|
| `src/components/ui/sidebar.tsx` | Modificar SidebarRail |
| `src/components/layout/app-sidebar.tsx` | Modificar SidebarHeader |
| `src/hooks/use-avatar-ready.ts` | Criar |
| `src/components/layout/user-dropdown-menu.tsx` | Aplicar avatar preload |
| `src/app/(app)/dashboard/page.tsx` | Modificar para skeleton |
| `src/app/(app)/dashboard/projects/page.tsx` | Criar com skeleton |
| `src/app/(app)/dashboard/settings/page.tsx` | Criar com skeleton |
| `src/components/ui/dropdown-menu.tsx` | Aplicar animações |

---

## Estimativa de Complexidade

| Fase | Complexidade | Tempo |
|------|-------------|-------|
| Fase 1 | Baixa | ~5 min |
| Fase 2 | Baixa | ~5 min |
| Fase 3 | Média | ~10 min |
| Fase 4 | Baixa | ~5 min |
| Fase 5 | Baixa | ~10 min |
| Fase 6 | Baixa | ~5 min |
| **Total** | | **~40 min** |

---

## ✅ Status: Fases 1-6 Concluídas

Todas as fases originais foram implementadas com TDD (87 testes passando).

---

# Apêndice: Correções Pós-Implementação

## Diagnóstico Comparativo

Após implementação das 6 fases, identificamos diferenças críticas entre nosso código e o livchat-front original:

### Problema A: Posição do Notch (Rail)

| Aspecto | Nossa Implementação | Livchat (Correto) |
|---------|---------------------|-------------------|
| Posição | `-right-4` (EXTERNO) | `right-0` (INTERNO) |
| Transform | `-translate-x-1/2` | Nenhum |
| Resultado | Rail fora da sidebar | Rail dentro da sidebar |

**Arquivo:** `src/components/ui/sidebar.tsx:346-349`

### Problema B: Dashboard com Skeleton Pulsante

| Aspecto | Nossa Implementação | Livchat (Correto) |
|---------|---------------------|-------------------|
| Componente | `<Skeleton />` sempre | `<Skeleton />` só durante loading |
| Estado final | Animação pulsante | `bg-muted/50` estático |
| UX | Distrai o usuário | Limpo e profissional |

**Arquivos:** `src/app/(app)/dashboard/page.tsx`, `projects/page.tsx`, `settings/page.tsx`, `billing/page.tsx`

### Problema C: Header Desktop Ausente

| Aspecto | Nossa Implementação | Livchat (Correto) |
|---------|---------------------|-------------------|
| Header Desktop | Não existe | `SidebarTrigger` + `Breadcrumb` |
| Tooltip | - | "Toggle Sidebar ⌘+b" |
| Visual | Conteúdo começa direto | Header com navegação |

**Arquivo:** `src/app/(app)/layout.tsx`

---

## Fix A: Corrigir Posição do Notch

### Alterações em `sidebar.tsx`

```diff
className={cn(
- "absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear sm:flex overflow-hidden",
- "group-data-[side=left]:-right-4 group-data-[side=right]:left-0",
+ "absolute inset-y-0 z-20 hidden w-4 transition-all ease-linear sm:flex",
+ "group-data-[side=left]:right-0 group-data-[side=right]:left-0",
```

**Explicação:**
- Remover `-translate-x-1/2` - não necessário
- Remover `overflow-hidden` - não necessário
- Mudar `-right-4` para `right-0` - posiciona DENTRO da sidebar

---

## Fix B: Dashboard Estático (Sem Animação)

### Alterações em todas as páginas

Substituir `<Skeleton />` por `<div className="bg-muted/50" />`:

```tsx
// ANTES (errado)
<Skeleton className="aspect-video rounded-xl" />

// DEPOIS (correto)
<div className="aspect-video rounded-xl bg-muted/50" />
```

**Páginas afetadas:**
1. `src/app/(app)/dashboard/page.tsx`
2. `src/app/(app)/dashboard/projects/page.tsx`
3. `src/app/(app)/dashboard/settings/page.tsx`
4. `src/app/(app)/dashboard/billing/page.tsx`

---

## Fix C: Adicionar Desktop Header

### Criar componente `DesktopHeader`

```tsx
// Em src/components/layout/desktop-header.tsx
"use client";

import { SidebarTrigger } from "~/components/ui/sidebar";
import { Separator } from "~/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "~/components/ui/breadcrumb";
import { useI18n } from "~/lib/i18n";
import { usePathname } from "next/navigation";

export function DesktopHeader() {
  const { t } = useI18n();
  const pathname = usePathname();

  // Determinar página atual baseado no pathname
  const currentPage = pathname.includes("/projects")
    ? t("projects")
    : pathname.includes("/billing")
      ? t("billing")
      : pathname.includes("/settings")
        ? t("settings")
        : t("dashboard");

  return (
    <header className="hidden md:flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex items-center gap-2 px-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <SidebarTrigger className="-ml-1" />
          </TooltipTrigger>
          <TooltipContent side="bottom" align="start">
            Toggle Sidebar <kbd className="ml-2">⌘+b</kbd>
          </TooltipContent>
        </Tooltip>
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>{currentPage}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </header>
  );
}
```

### Atualizar `layout.tsx`

```tsx
import { DesktopHeader } from "~/components/layout";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="flex flex-col">
        <DesktopHeader />
        <MobileHeader />
        <main className="flex-1 overflow-auto pb-20 md:pb-0">{children}</main>
        <BottomNav />
      </SidebarInset>
    </SidebarProvider>
  );
}
```

---

## Checklist de Execução do Apêndice

### Fix A: Notch Interno ✅
- [x] Modificar classes do `SidebarRail` em `sidebar.tsx`
- [x] Remover `-translate-x-1/2` e `overflow-hidden`
- [x] Mudar `-right-4` para `right-0`
- [x] Testar visualmente

### Fix B: Dashboard Estático ✅
- [x] Alterar `dashboard/page.tsx` - trocar Skeleton por div
- [x] Alterar `projects/page.tsx` - trocar Skeleton por div
- [x] Alterar `settings/page.tsx` - trocar Skeleton por div
- [x] Alterar `billing/page.tsx` - trocar Skeleton por div

### Fix C: Desktop Header ✅
- [x] Criar `desktop-header.tsx`
- [x] Exportar em `components/layout/index.ts`
- [x] Importar e usar em `layout.tsx`
- [x] Testar tooltip e breadcrumb

### Validação ✅
- [x] Rodar `npm test` - 87 testes passando
- [ ] Verificar visualmente no browser

---

## Resultado Esperado Após Correções

1. **Notch** - Dentro da sidebar, não fora
2. **Dashboard** - Áreas estáticas `bg-muted/50`, sem animação pulsante
3. **Header Desktop** - Botão toggle com tooltip + breadcrumb da página atual
4. **UX Premium** - Interface limpa e profissional como o livchat-front
