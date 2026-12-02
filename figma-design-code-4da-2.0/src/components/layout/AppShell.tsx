import { HeaderActionsProvider } from "@agent-native/toolkit/app-shell";

interface LayoutProps {
  children: React.ReactNode;
}

/**
 * App shell: a single full-height canvas that hosts the authenticated
 * application. Business screens are rendered by `DashboardPage`; this layout
 * only provides the header-action context and scrolling region.
 */
export function Layout({ children }: LayoutProps) {
  return (
    <HeaderActionsProvider>
      <div className="flex h-screen w-full flex-col overflow-hidden bg-background text-foreground">
        <main className="agent-native-app-main min-w-0 flex-1 overflow-y-auto overscroll-contain">
          {children}
        </main>
      </div>
    </HeaderActionsProvider>
  );
}
