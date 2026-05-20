"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, Receipt, UserRound, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[var(--surface)] border-t border-[var(--border)] h-20 px-6 flex justify-between items-center pb-safe max-w-md mx-auto">
      <Link href="/" className={cn("flex flex-col items-center", pathname === "/" ? "text-[var(--primary)]" : "text-[var(--muted)] hover:text-[var(--primary)]")}>
        <Home className="w-6 h-6 mb-1" strokeWidth={pathname === "/" ? 2.5 : 2} />
        <span className="text-[10px] font-bold">Home</span>
      </Link>
      
      <Link href="/friends" className={cn("flex flex-col items-center", pathname === "/friends" ? "text-[var(--primary)]" : "text-[var(--muted)] hover:text-[var(--primary)]")}>
        <Users className="w-6 h-6 mb-1" strokeWidth={pathname === "/friends" ? 2.5 : 2} />
        <span className="text-[10px] font-bold">Friends</span>
      </Link>
      
      <Link href="/add-bill" className="relative -top-6 flex items-center justify-center outline-none">
        <div className="w-14 h-14 bg-[var(--primary)] rounded-full shadow-lg border-4 border-[var(--surface)] flex items-center justify-center text-white hover:bg-[var(--primary-hover)] transition-colors">
          <Plus className="w-8 h-8" strokeWidth={3} />
        </div>
      </Link>
      
      <Link href="/bills" className={cn("flex flex-col items-center", pathname === "/bills" ? "text-[var(--primary)]" : "text-[var(--muted)] hover:text-[var(--primary)]")}>
        <Receipt className="w-6 h-6 mb-1" strokeWidth={pathname === "/bills" ? 2.5 : 2} />
        <span className="text-[10px] font-bold">Bills</span>
      </Link>
      
      <Link href="/balances" className={cn("flex flex-col items-center", pathname === "/balances" ? "text-[var(--primary)]" : "text-[var(--muted)] hover:text-[var(--primary)]")}>
        <UserRound className="w-6 h-6 mb-1" strokeWidth={pathname === "/balances" ? 2.5 : 2} />
        <span className="text-[10px] font-bold">Account</span>
      </Link>
    </nav>
  );
}
