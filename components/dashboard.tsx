"use client";
import { useEffect, useState } from "react";
import { useAuthStore, UserProfile } from "@/lib/store";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, getDocs, orderBy, limit } from "firebase/firestore";
import { Bill } from "@/lib/models";
import { format } from "date-fns";
import { Plus, DownloadCloud, UserPlus, Check, Receipt } from "lucide-react";
import Link from "next/link";

export function Dashboard() {
  const { profile } = useAuthStore();
  const [bills, setBills] = useState<Bill[]>([]);
  const [friends, setFriends] = useState<Record<string, UserProfile>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    const q = query(
      collection(db, "bills"),
      where("participantIds", "array-contains", profile.uid),
      orderBy("timestamp", "desc"),
      limit(10)
    );
    const unsubscribe = onSnapshot(q, async (snap) => {
      const fetchedBills: Bill[] = [];
      const userIdsToFetch = new Set<string>();
      snap.forEach((doc) => {
        const data = doc.data() as Bill;
        data.id = doc.id;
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
      setLoading(false);
    });
    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  if (!profile) return null;

  let totalPaidByMe = 0;
  let totalOweOthers = 0;

  bills.forEach((bill) => {
    const isMePayer = bill.payerUid === profile.uid;
    const myShare = bill.shares[profile.uid] || 0;
    if (isMePayer) {
      totalPaidByMe += (bill.totalAmount - myShare);
    } else {
      totalOweOthers += myShare;
    }
  });

  const netBalance = totalPaidByMe - totalOweOthers;

  return (
    <div className="px-6 flex flex-col space-y-6 -mt-12 relative z-20 pb-8">
      {/* Main Balance Card */}
      <div className="bg-[var(--surface)] rounded-2xl shadow-xl p-6 flex flex-col border border-[var(--border)]">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-[var(--muted)] text-xs font-bold uppercase tracking-wider mb-1">Total Net Balance</p>
            <h2 className={`text-4xl font-black ${netBalance > 0 ? "text-[var(--positive)]" : netBalance < 0 ? "text-[var(--negative)]" : "text-[var(--foreground)]"}`}>
              {netBalance < 0 ? "-" : ""}PKR {Math.abs(netBalance).toLocaleString()}
            </h2>
          </div>
          {netBalance !== 0 && (
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${netBalance > 0 ? "bg-[var(--positive)]/10 text-[var(--positive)]" : "bg-[var(--negative)]/10 text-[var(--negative)]"}`}>
              {netBalance > 0 ? "In Credit" : "In Debt"}
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[var(--border)]">
          <div>
            <p className="text-[var(--muted)] text-[10px] uppercase font-bold">You Paid</p>
            <p className="text-[var(--positive)] font-bold">PKR {Math.round(totalPaidByMe).toLocaleString()}</p>
          </div>
          <div className="border-l border-[var(--border)] pl-4">
            <p className="text-[var(--muted)] text-[10px] uppercase font-bold">You Owe</p>
            <p className="text-[var(--negative)] font-bold">PKR {Math.round(totalOweOthers).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-col space-y-4">
        <h3 className="text-lg font-bold text-[var(--foreground)]">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3">
          <Link href="/add-bill" className="bg-[var(--surface)] p-4 rounded-2xl shadow-sm border border-[var(--border)] flex flex-col items-center hover:bg-[var(--surface2)] transition-colors">
            <div className="w-10 h-10 bg-[var(--primary)] rounded-full flex items-center justify-center mb-2">
              <Plus className="w-5 h-5 text-white" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider">Add Bill</span>
          </Link>
          <Link href="/balances" className="bg-[var(--surface)] p-4 rounded-2xl shadow-sm border border-[var(--border)] flex flex-col items-center hover:bg-[var(--surface2)] transition-colors">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mb-2">
              <DownloadCloud className="w-5 h-5 text-white" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider">Export PDF</span>
          </Link>
          <Link href="/friends" className="bg-[var(--surface)] p-4 rounded-2xl shadow-sm border border-[var(--border)] flex flex-col items-center hover:bg-[var(--surface2)] transition-colors">
            <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center mb-2">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider">Add Friend</span>
          </Link>
          <Link href="/balances" className="bg-[var(--surface)] p-4 rounded-2xl shadow-sm border border-[var(--border)] flex flex-col items-center hover:bg-[var(--surface2)] transition-colors">
            <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center mb-2">
              <Check className="w-5 h-5 text-white" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider">Settle Up</span>
          </Link>
        </div>
      </div>

      {/* Recent Bills */}
      <div className="flex flex-col bg-[var(--surface)] rounded-3xl shadow-sm overflow-hidden border border-[var(--border)]">
        <div className="p-5 border-b border-[var(--border)] flex justify-between items-center">
          <h3 className="text-lg font-bold">Recent Bills</h3>
          <Link href="/bills" className="text-[var(--primary)] text-xs font-bold uppercase tracking-wider">View All</Link>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-6 text-center text-sm text-[var(--muted)]">Loading...</div>
          ) : bills.length === 0 ? (
            <div className="p-8 text-center bg-[var(--surface2)]">
              <div className="text-3xl mb-2">🧾</div>
              <p className="text-sm text-[var(--muted)]">No recent bills yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {bills.slice(0, 4).map(bill => {
                const payerName = bill.payerUid === profile.uid ? "You" : friends[bill.payerUid]?.fullName?.split(' ')[0] || "Someone";
                const isMyBill = bill.payerUid === profile.uid;
                const myShare = bill.shares[profile.uid] || 0;

                return (
                  <div key={bill.id} className="flex items-center justify-between p-4 hover:bg-[var(--surface2)] transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${isMyBill ? "bg-[var(--positive)]/10 text-[var(--positive)]" : "bg-[var(--negative)]/10 text-[var(--negative)]"}`}>
                        <Receipt className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-bold text-sm">{bill.description}</p>
                        <p className="text-xs text-[var(--muted)]">Paid by {payerName} • {format(bill.timestamp, "MMM d, yyyy")}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold">PKR {bill.totalAmount.toLocaleString()}</p>
                      {isMyBill ? (
                        <p className="text-[11px] font-bold text-[var(--positive)]">+PKR {(bill.totalAmount - myShare).toLocaleString()}</p>
                      ) : (
                        <p className="text-[11px] font-bold text-[var(--negative)]">-PKR {myShare.toLocaleString()}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
