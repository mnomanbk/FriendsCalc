import { BottomNav } from "@/components/bottom-nav";
import { TopBar } from "@/components/top-bar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-full h-[100dvh] bg-[var(--background)] max-w-md mx-auto w-full relative shadow-2xl overflow-hidden">
      <TopBar />
      <main className="flex-1 overflow-y-auto pb-24 relative z-0 flex flex-col items-stretch pt-0">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
