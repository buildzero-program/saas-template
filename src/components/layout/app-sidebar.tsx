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
import {
  SettingsPanel,
  SettingsSection,
  SettingsSectionTitle,
  SettingsSectionContent,
  SettingsRow,
  SettingsLabel,
  SettingsValue,
} from "~/lib/ui/settings";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import { useAuth } from "~/lib/auth";
import { useI18n } from "~/lib/i18n";

export function AppSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { t } = useI18n();

  // State for dialogs/panels
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [themeOpen, setThemeOpen] = React.useState(false);
  const [themeAnchor, setThemeAnchor] = React.useState<{
    left: number;
    top: number;
  } | null>(null);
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

  // User initials for settings panel
  const initials = React.useMemo(() => {
    const name = (user?.fullName ?? "").trim();
    if (name) {
      const parts = name.split(/\s+/).filter(Boolean);
      if (parts.length === 1) return parts[0]?.slice(0, 2).toUpperCase() ?? "U";
      return (
        (parts[0]?.[0] ?? "") + (parts[parts.length - 1]?.[0] ?? "")
      ).toUpperCase();
    }
    return "U";
  }, [user?.fullName]);

  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader className="border-b">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                asChild
              >
                <Link href="/dashboard">
                  {/* Logo quadrado perfeito (32x32) quando collapsed */}
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                    <span className="text-lg font-bold">S</span>
                  </div>
                  {/* Texto só aparece quando expandido */}
                  <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate font-semibold">SaaS Template</span>
                    <span className="truncate text-xs text-muted-foreground">
                      Pro
                    </span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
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
        title={t("settings")}
      >
        <SettingsSection>
          <SettingsSectionTitle>{t("account")}</SettingsSectionTitle>
          <SettingsSectionContent>
            <SettingsRow>
              <SettingsLabel>{t("profile")}</SettingsLabel>
              <SettingsValue>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage
                      src={user?.imageUrl ?? undefined}
                      alt={user?.fullName ?? "User"}
                    />
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{user?.fullName ?? "Usuário"}</p>
                    <p className="text-sm text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </div>
              </SettingsValue>
            </SettingsRow>
            <SettingsRow>
              <SettingsLabel>{t("email")}</SettingsLabel>
              <SettingsValue>{user?.email ?? "-"}</SettingsValue>
            </SettingsRow>
          </SettingsSectionContent>
        </SettingsSection>
      </SettingsPanel>
    </>
  );
}
