import { SidebarProvider, SidebarInset } from "~/components/ui/sidebar";
import {
  AppSidebar,
  MobileHeader,
  BottomNav,
  DesktopHeader,
} from "~/components/layout";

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
