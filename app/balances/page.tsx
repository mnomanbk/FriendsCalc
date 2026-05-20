"use client";
import { useEffect, useState, useRef } from "react";
import { useAuthStore, UserProfile } from "@/lib/store";
import { AppLayout } from "@/components/app-layout";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, onSnapshot } from "firebase/firestore";
import { Bill } from "@/lib/models";
import { DownloadCloud } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { useRouter } from "next/navigation";

export default function BalancesPage() {
  const { profile, loading } = useAuthStore();
  const router = useRouter();

  const [bills, setBills] = useState<Bill[]>([]);
  const [friends, setFriends] = useState<Record<string, UserProfile>>({});
  const [pageLoading, setPageLoading] = useState(true);
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (!loading && !profile) router.push("/"); }, [profile, loading, router]);

  useEffect(() => {
    if (!profile) return;
    const q = query(collection(db, "bills"), where("participantIds", "array-contains", profile.uid));
    const unsubscribe = onSnapshot(q, async (snap) => {
      const fetchedBills: Bill[] = [];
      const userIdsToFetch = new Set<string>();
      snap.forEach((doc) => {
        const data = doc.data() as Bill;
        fetchedBills.push(data);
        data.participantIds.forEach(id => userIdsToFetch.add(id));
      });
      setBills(fetchedBills);
      
      const friendProfiles: Record<string, UserProfile> = { ...friends };
      const neededIds = Array.from(userIdsToFetch).filter(id => !friendProfiles[id] && id !== profile.uid);
      if (neededIds.length > 0) {
        const chunks = [];
        for (let i = 0; i < neededIds.length; i += 10) chunks.push(neededIds.slice(i, i + 10));
        for (const chunk of chunks) {
          const uq = query(collection(db, "users"), where("uid", "in", chunk));
          const usnap = await getDocs(uq);
          usnap.forEach(d => { friendProfiles[d.id] = d.data() as UserProfile; });
        }
        setFriends(friendProfiles);
      }
      setPageLoading(false);
    });
    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const computeBalances = () => {
    const balances: Record<string, number> = {};
    if (!profile) return balances;
    bills.forEach(b => {
      b.participantIds.forEach(p => {
        if (p === b.payerUid) return;
        if (p === profile.uid) balances[b.payerUid] = (balances[b.payerUid] || 0) - b.shares[p];
        if (b.payerUid === profile.uid) balances[p] = (balances[p] || 0) + b.shares[p];
      });
    });
    return balances;
  };

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setPdfGenerating(true);
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 10, pdfWidth, pdfHeight);
      pdf.save("FriendsCalc_Report.pdf");
    } catch (err) { console.error(err); } finally { setPdfGenerating(false); }
  };

  if (!profile) return null;

  const balances = computeBalances();
  const allKeys = Object.keys(balances);
  const owes = Object.entries(balances).filter(([,v]) => v < 0);
  const owed = Object.entries(balances).filter(([,v]) => v > 0);

  return (
    <AppLayout>
      <div className="px-6 flex flex-col space-y-6 -mt-12 relative z-20 pb-8">
        <div ref={reportRef} className="space-y-6">
          {pageLoading ? (
            <div className="text-center p-8 text-[var(--muted)]">Calculating...</div>
          ) : (
            <>
              <div className="bg-[var(--surface)] p-6 rounded-2xl border border-[var(--border)] shadow-xl flex justify-between items-center">
                  <h3 className="text-lg font-bold">Balances</h3>
                  <button onClick={handleExportPDF} disabled={pdfGenerating} className="flex items-center gap-1.5 bg-[var(--surface2)] border border-[var(--border)] px-4 py-2 rounded-xl text-xs font-bold hover:border-[var(--primary)] hover:text-[var(--primary)] transition-all">
                    <DownloadCloud className="w-4 h-4" />{pdfGenerating ? "Exporting..." : "Export PDF"}
                  </button>
              </div>

              <div className="bg-[var(--surface)] p-6 rounded-3xl border border-[var(--border)] shadow-sm">
                <h3 className="text-xs font-bold mb-4 uppercase tracking-wider text-[var(--muted)]">Who Owes Whom</h3>
                {owes.length === 0 && owed.length === 0 ? (
                  <div className="text-center py-6 text-[var(--muted)] text-sm font-medium">All settled up! No outstanding balances.</div>
                ) : (
                  <div className="space-y-3">
                    {owed.map(([uid, val]) => (
                      <div key={uid} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0"><div className="text-sm font-medium"><strong className="font-bold">{friends[uid]?.fullName || "Unknown"}</strong> owes you</div><div className="font-bold text-[var(--positive)]">+PKR {Math.round(val).toLocaleString()}</div></div>
                    ))}
                    {owes.map(([uid, val]) => (
                      <div key={uid} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0"><div className="text-sm font-medium">You owe <strong className="font-bold">{friends[uid]?.fullName || "Unknown"}</strong></div><div className="font-bold text-[var(--negative)]">-PKR {Math.round(Math.abs(val)).toLocaleString()}</div></div>
                    ))}
                  </div>
                )}
              </div>
              <div className="bg-[var(--surface)] p-6 rounded-3xl border border-[var(--border)] shadow-sm">
                <h3 className="text-xs font-bold mb-4 uppercase tracking-wider text-[var(--muted)]">Per Person Breakdown</h3>
                {allKeys.length === 0 ? (
                  <div className="text-center py-6 text-[var(--muted)] text-sm font-medium">No history found.</div>
                ) : (
                  <div className="divide-y divide-[var(--border)]">
                    {allKeys.map(uid => {
                      const val = balances[uid]; const friend = friends[uid]; if (!friend) return null;
                      return (
                        <div key={uid} className="py-3 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F36F21] to-[#E05C11] flex items-center justify-center text-white text-sm font-extrabold shadow-inner shrink-0">{friend.fullName[0].toUpperCase()}</div>
                            <div className="truncate"><div className="text-sm font-bold truncate">{friend.fullName}</div><div className="text-xs font-medium text-[var(--muted)]">@{friend.username}</div></div>
                          </div>
                          <div className="text-right shrink-0">
                            {val > 0 ? <div className="text-[11px] font-bold text-[var(--positive)]">Owes you<br/><span className="text-sm">PKR {Math.round(val).toLocaleString()}</span></div> : val < 0 ? <div className="text-[11px] font-bold text-[var(--negative)]">You owe<br/><span className="text-sm">PKR {Math.round(Math.abs(val)).toLocaleString()}</span></div> : <div className="text-[11px] font-bold text-[var(--muted)]">Settled</div>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
