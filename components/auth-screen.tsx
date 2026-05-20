"use client";
import { useState } from "react";
import { loginWithUsername, registerWithUsername } from "@/lib/auth";

import { Logo } from "@/components/Logo";

export function AuthScreen() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [recoveryPhone, setRecoveryPhone] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!username || !password) return setError("Username and password required");
    
    setLoading(true);
    try {
      await loginWithUsername(username, password);
    } catch (err: any) {
      setError("Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!username || !password || !fullName) return setError("All fields are required");
    if (password.length < 6) return setError("Password must be at least 6 characters");
    if (!/^[a-z0-9_]+$/i.test(username)) return setError("Username: letters, numbers, underscore only");
    
    setLoading(true);
    try {
      await registerWithUsername(fullName, username, password, recoveryPhone);
      setSuccess("Account created successfully!");
    } catch (err: any) {
      if (err.message.includes('email-already-in-use')) setError("Username already taken!");
      else setError(err.message || "Failed to register");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 bg-[var(--background)] max-w-md mx-auto w-full">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-8 w-full shadow-xl relative z-10 flex flex-col">
        <div className="flex flex-col items-center mb-8">
          <Logo className="mb-2" />
          <p className="text-[var(--muted)] text-sm mt-2 font-medium text-center">Hostel expense tracker</p>
        </div>

        {error && <div className="mb-4 text-xs font-bold bg-[var(--negative)]/10 text-[var(--negative)] px-4 py-3 rounded-xl border border-[var(--negative)]/20 text-center">{error}</div>}
        {success && <div className="mb-4 text-xs font-bold bg-[var(--positive)]/10 text-[var(--positive)] px-4 py-3 rounded-xl border border-[var(--positive)]/20 text-center">{success}</div>}

        {tab === "login" ? (
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-1">Username</label>
              <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 focus:border-[var(--primary)] transition-all font-semibold" placeholder="your_username" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-1">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 focus:border-[var(--primary)] transition-all font-semibold" placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-orange-500 to-[#E05C11] hover:brightness-110 text-white font-bold py-4 rounded-xl text-sm transition-all shadow-lg shadow-orange-500/20 mt-2 disabled:opacity-70 disabled:scale-95">{loading ? "Logging in..." : "Sign in securely"}</button>
            <div className="mt-8 text-center text-sm font-medium text-[var(--muted)]">
              Don't have an account? <button type="button" onClick={() => setTab("register")} className="text-orange-500 hover:text-orange-600 hover:underline transition-colors ml-1 font-bold">Create one</button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div><label className="block text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-1">Full Name</label><input type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 focus:border-[var(--primary)] transition-all font-semibold" placeholder="Ali Hassan" /></div>
            <div><label className="block text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-1">Username</label><input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 focus:border-[var(--primary)] transition-all font-semibold" placeholder="ali_123" /></div>
            <div><label className="block text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-1">Phone (Optional)</label><input type="tel" value={recoveryPhone} onChange={e => setRecoveryPhone(e.target.value)} className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 focus:border-[var(--primary)] transition-all font-semibold" placeholder="03xx xxxxxxx" /></div>
            <div><label className="block text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-1">Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-xl px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 focus:border-[var(--primary)] transition-all font-semibold" placeholder="min 6 chars" /></div>
            <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-orange-500 to-[#E05C11] hover:brightness-110 text-white font-bold py-4 rounded-xl text-sm transition-all shadow-lg shadow-orange-500/20 mt-2 disabled:opacity-70 disabled:scale-95">{loading ? "Creating..." : "Create Account"}</button>
            <div className="mt-8 text-center text-sm font-medium text-[var(--muted)]">
              Already have an account? <button type="button" onClick={() => setTab("login")} className="text-orange-500 hover:text-orange-600 hover:underline transition-colors ml-1 font-bold">Sign in</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
