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
import { Skeleton } from "~/components/ui/skeleton";
import { useAvatarReady } from "~/hooks/use-avatar-ready";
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
  const avatarReady = useAvatarReady(user?.imageUrl);

  const active = open || !!activeHighlight;

  const initials = React.useMemo(() => {
    const name = (user?.fullName ?? "").trim();
    if (name) {
      const parts = name.split(/\s+/).filter(Boolean);
      if (parts.length === 1) return parts[0]?.slice(0, 2).toUpperCase() ?? "U";
      return (
        (parts[0]?.[0] ?? "") + (parts[parts.length - 1]?.[0] ?? "")
      ).toUpperCase();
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
          {!avatarReady ? (
            <>
              <Skeleton className="h-8 w-8 rounded-lg" />
              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <Skeleton className="h-4 w-24 mb-1" />
                <Skeleton className="h-3 w-32" />
              </div>
            </>
          ) : (
            <>
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarImage
                  src={user?.imageUrl ?? undefined}
                  alt={user?.fullName ?? "User"}
                />
                <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold">
                  {user?.fullName ?? "Usuário"}
                </span>
                <span className="truncate text-xs">{user?.email}</span>
              </div>
            </>
          )}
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
              <AvatarImage
                src={user?.imageUrl ?? undefined}
                alt={user?.fullName ?? "User"}
              />
              <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold">
                {user?.fullName ?? "Usuário"}
              </span>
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
                style={
                  locale === "pt-BR"
                    ? {
                        backgroundColor:
                          "color-mix(in srgb, var(--primary) 18%, transparent)",
                      }
                    : undefined
                }
                onSelect={() => setLocale("pt-BR")}
              >
                {t("portuguese")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={locale === "en" ? "text-foreground" : undefined}
                style={
                  locale === "en"
                    ? {
                        backgroundColor:
                          "color-mix(in srgb, var(--primary) 18%, transparent)",
                      }
                    : undefined
                }
                onSelect={() => setLocale("en")}
              >
                {t("english")}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={locale === "es" ? "text-foreground" : undefined}
                style={
                  locale === "es"
                    ? {
                        backgroundColor:
                          "color-mix(in srgb, var(--primary) 18%, transparent)",
                      }
                    : undefined
                }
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
