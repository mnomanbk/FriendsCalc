"use client";
import { useAuthStore } from "@/lib/store";
import { AuthScreen } from "@/components/auth-screen";
import { AppLayout } from "@/components/app-layout";
import { Dashboard } from "@/components/dashboard";

export default function Home() {
  const { user, profile, loading } = useAuthStore();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <div className="w-8 h-8 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user || !profile) {
    return <AuthScreen />;
  }

  return (
    <AppLayout>
      <Dashboard />
    </AppLayout>
  );
}
