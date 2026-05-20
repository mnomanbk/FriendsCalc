"use client";
import { useTheme } from "next-themes";
import { Sun, Moon, LogOut } from "lucide-react";
import { useAuthStore } from "@/lib/store";
import { auth } from "@/lib/firebase";

import { logout } from "@/lib/auth";

export function TopBar() {
  const { theme, setTheme } = useTheme();
  const profile = useAuthStore((state) => state.profile);

  return (
    <header className="bg-[var(--primary)] pt-safe pb-16 px-6 rounded-b-[40px] shadow-lg relative z-10 shrink-0">
      <div className="flex items-center justify-between mt-6">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-white dark:bg-[#18181f] rounded-xl flex items-center justify-center shadow-md">
            <span className="text-[var(--primary)] font-extrabold text-xl tracking-tighter">
              {profile?.fullName?.[0]?.toUpperCase() || "FC"}
            </span>
          </div>
          <div>
            <p className="text-white/80 text-sm font-medium">Welcome back,</p>
            <h1 className="text-white text-2xl font-bold">{profile?.fullName?.split(' ')[0] || "Guest"}</h1>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 bg-white/20 rounded-full hover:bg-white/30 text-white transition-colors"
          >
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            onClick={() => logout()}
            className="p-2 bg-white/20 rounded-full hover:bg-[var(--negative)] text-white transition-colors"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
