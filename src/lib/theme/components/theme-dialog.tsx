"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { CheckIcon } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "~/components/ui/dialog";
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
        className={`${anchor ? "" : "bottom-4 left-4 right-auto top-auto "} sm:max-w-[420px] p-3 overflow-hidden rounded-lg bg-popover text-popover-foreground border shadow-xl shadow-black/15 dark:shadow-black/40 translate-x-0 translate-y-[var(--theme-offset,0px)] origin-bottom-left group/theme-dialog`}
        style={
          anchor
            ? ({
                position: "fixed",
                left: anchor.left,
                top: anchor.top,
                "--theme-offset": "calc(-100% - 4px)",
              } as React.CSSProperties)
            : undefined
        }
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">{t("themes")}</DialogTitle>

        <div className="will-change-[transform,opacity] pt-2 group-data-[state=open]/theme-dialog:animate-[menu-in_220ms_cubic-bezier(0.22,1,0.36,1)] group-data-[state=closed]/theme-dialog:animate-[menu-out_160ms_ease-in]">
          <section className="flex flex-col gap-4">
            {/* Appearance */}
            <div className="flex flex-col gap-2">
              <h3 className="text-xs font-medium text-muted-foreground">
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
            </div>

            {/* Accent Colors */}
            <div className="flex flex-col gap-2">
              <h3 className="text-xs font-medium text-muted-foreground">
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
                      className="group flex h-9 items-center justify-between rounded-md border px-2 text-xs transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0 ring-offset-0 bg-background hover:bg-muted/50"
                      style={
                        selected
                          ? {
                              backgroundColor: tinted,
                              borderColor: `var(--color-${opt}-600)`,
                            }
                          : undefined
                      }
                      title={opt}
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
      className={`flex flex-col gap-1.5 rounded-lg border p-2 transition hover:bg-muted/50 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0 ring-offset-0 ${
        active ? "ring-2 ring-ring ring-offset-0 border-transparent" : ""
      }`}
    >
      {/* Mini preview card */}
      <div className="relative h-14 w-full overflow-hidden rounded-md">
        {/* Base LIGHT preview */}
        <div className="relative z-0 bg-white">
          <div className="flex h-4 items-center gap-1 border-b border-neutral-200 px-2">
            <span className="h-2 w-8 rounded-sm bg-neutral-200" />
            <span className="h-2 w-12 rounded-sm bg-neutral-300" />
          </div>
          <div className="flex h-[calc(3.5rem-1rem)] gap-2 p-2">
            <div className="flex w-1/3 flex-col gap-1">
              <span className="h-2 w-10 rounded-sm bg-neutral-200" />
              <span className="h-2 w-12 rounded-sm bg-neutral-300" />
              <span className="h-2 w-9 rounded-sm bg-neutral-300/80" />
            </div>
            <div className="flex w-2/3 flex-col gap-1">
              <span className="h-2 w-24 rounded-sm bg-neutral-200" />
              <span className="h-2 w-32 rounded-sm bg-neutral-300" />
              <span className="h-2 w-28 rounded-sm bg-neutral-300/80" />
            </div>
          </div>
        </div>
        {/* Dark overlay */}
        {preview === "dark" && (
          <div className="absolute inset-0 z-10">
            <div className="absolute inset-0 bg-neutral-900" />
            <div className="relative z-10">
              <div className="flex h-4 items-center gap-1 border-b border-neutral-800 px-2">
                <span className="h-2 w-8 rounded-sm bg-neutral-800" />
                <span className="h-2 w-12 rounded-sm bg-neutral-700" />
              </div>
              <div className="flex h-[calc(3.5rem-1rem)] gap-2 p-2">
                <div className="flex w-1/3 flex-col gap-1">
                  <span className="h-2 w-10 rounded-sm bg-neutral-800" />
                  <span className="h-2 w-12 rounded-sm bg-neutral-700" />
                  <span className="h-2 w-9 rounded-sm bg-neutral-700/80" />
                </div>
                <div className="flex w-2/3 flex-col gap-1">
                  <span className="h-2 w-24 rounded-sm bg-neutral-800" />
                  <span className="h-2 w-32 rounded-sm bg-neutral-700" />
                  <span className="h-2 w-28 rounded-sm bg-neutral-700/80" />
                </div>
              </div>
            </div>
          </div>
        )}
        {/* System (half light, half dark) */}
        {preview === "system" && (
          <div className="absolute inset-0 z-10">
            <div
              className="absolute top-0 right-0 bottom-0"
              style={{ left: "calc(50% - 1px)" }}
            >
              <div className="absolute inset-0 bg-neutral-900" />
              <div className="relative z-10">
                <div className="flex h-4 items-center gap-1 border-b border-neutral-800 px-2">
                  <span className="h-2 w-8 rounded-sm bg-neutral-800" />
                  <span className="h-2 w-12 rounded-sm bg-neutral-700" />
                </div>
                <div className="flex h-[calc(3.5rem-1rem)] gap-2 p-2">
                  <div className="flex w-1/3 flex-col gap-1">
                    <span className="h-2 w-10 rounded-sm bg-neutral-800" />
                    <span className="h-2 w-12 rounded-sm bg-neutral-700" />
                    <span className="h-2 w-9 rounded-sm bg-neutral-700/80" />
                  </div>
                  <div className="flex w-2/3 flex-col gap-1">
                    <span className="h-2 w-24 rounded-sm bg-neutral-800" />
                    <span className="h-2 w-32 rounded-sm bg-neutral-700" />
                    <span className="h-2 w-28 rounded-sm bg-neutral-700/80" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <span className="text-[11px] font-medium">{label}</span>
    </button>
  );
}
