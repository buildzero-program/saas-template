"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

export interface SettingsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function SettingsPanel({
  open,
  onOpenChange,
  title = "Settings",
  children,
  className,
}: SettingsPanelProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "p-0 w-[min(94vw,800px)] sm:max-w-[800px] max-h-[85vh] overflow-hidden",
          className
        )}
        showCloseButton={true}
      >
        <DialogHeader className="px-8 pt-6 pb-4 border-b">
          <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
        </DialogHeader>
        <div className="overflow-y-auto px-8 py-6 space-y-8">{children}</div>
      </DialogContent>
    </Dialog>
  );
}

export interface SettingsSectionProps {
  children: React.ReactNode;
  className?: string;
}

export function SettingsSection({ children, className }: SettingsSectionProps) {
  return <section className={cn("space-y-4", className)}>{children}</section>;
}

export interface SettingsSectionTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function SettingsSectionTitle({
  children,
  className,
}: SettingsSectionTitleProps) {
  return (
    <h3
      className={cn(
        "text-[15px] font-semibold text-foreground tracking-wide",
        className
      )}
    >
      {children}
    </h3>
  );
}

export interface SettingsSectionContentProps {
  children: React.ReactNode;
  className?: string;
}

export function SettingsSectionContent({
  children,
  className,
}: SettingsSectionContentProps) {
  return <div className={cn("space-y-3", className)}>{children}</div>;
}

export interface SettingsRowProps {
  children: React.ReactNode;
  className?: string;
}

export function SettingsRow({ children, className }: SettingsRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 py-2",
        className
      )}
    >
      {children}
    </div>
  );
}

export interface SettingsLabelProps {
  children: React.ReactNode;
  description?: string;
  className?: string;
}

export function SettingsLabel({
  children,
  description,
  className,
}: SettingsLabelProps) {
  return (
    <div className={cn("min-w-0 flex-1", className)}>
      <div className="text-sm font-medium">{children}</div>
      {description && (
        <div className="text-[13px] text-muted-foreground mt-0.5">
          {description}
        </div>
      )}
    </div>
  );
}

export interface SettingsValueProps {
  children: React.ReactNode;
  className?: string;
}

export function SettingsValue({ children, className }: SettingsValueProps) {
  return (
    <div className={cn("text-sm text-muted-foreground truncate", className)}>
      {children}
    </div>
  );
}

export interface SettingsActionProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: "default" | "secondary" | "ghost" | "destructive";
}

export function SettingsAction({
  children,
  variant = "secondary",
  className,
  ...props
}: SettingsActionProps) {
  return (
    <Button
      variant={variant}
      size="sm"
      className={cn("shrink-0", className)}
      {...props}
    >
      {children}
    </Button>
  );
}
