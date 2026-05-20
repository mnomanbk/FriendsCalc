import { Calculator, Users, CircleDollarSign } from "lucide-react";

export function Logo({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-[#E05C11] shadow-lg shadow-orange-500/30">
          <Calculator className="absolute top-1.5 left-1.5 w-3.5 h-3.5 text-white/90" />
          <Users className="absolute bottom-1.5 left-1.5 w-3.5 h-3.5 text-white/90" />
          <CircleDollarSign className="absolute bottom-1.5 right-1.5 w-3.5 h-3.5 text-white/90" />
        </div>
        <span className="bg-gradient-to-br from-[var(--foreground)] to-gray-500 bg-clip-text text-xl font-black tracking-tight text-transparent">
          Friends<span className="text-orange-500">Calc</span>
        </span>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-[20px] bg-gradient-to-br from-orange-400 to-[#E05C11] shadow-xl shadow-orange-500/40">
        <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Calculator className="w-5 h-5 text-white absolute top-2 left-2 opacity-90" strokeWidth={2.5} />
            <Users className="w-5 h-5 text-white absolute bottom-2 right-2 opacity-90" strokeWidth={2.5} />
            <CircleDollarSign className="w-7 h-7 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-md" strokeWidth={3} />
        </div>
      </div>
      <span className="bg-gradient-to-br from-[var(--foreground)] to-gray-500 bg-clip-text text-3xl font-black tracking-tighter text-transparent">
        Friends<span className="text-orange-500">Calc</span>
      </span>
    </div>
  );
}
