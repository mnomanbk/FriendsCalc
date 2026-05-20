"use client";
import { useEffect, useState } from "react";
import { useAuthStore, UserProfile } from "@/lib/store";
import { AppLayout } from "@/components/app-layout";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, onSnapshot, orderBy } from "firebase/firestore";
import { Bill } from "@/lib/models";
import { format } from "date-fns";
import { useRouter } from "next/navigation";

export default function BillsPage() {
  const { profile, loading } = useAuthStore();
  const router = useRouter();

  const [bills, setBills] = useState<Bill[]>([]);
  const [friends, setFriends] = useState<Record<string, UserProfile>>({});
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => { if (!loading && !profile) router.push("/"); }, [profile, loading, router]);

  useEffect(() => {
    if (!profile) return;
    const q = query(collection(db, "bills"), where("participantIds", "array-contains", profile.uid), orderBy("timestamp", "desc"));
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
      setPageLoading(false);
    });
    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  if (!profile) return null;

  return (
    <AppLayout>
      <div className="px-6 flex flex-col space-y-6 -mt-12 relative z-20 pb-8">
        <div className="bg-[var(--surface)] p-6 rounded-2xl border border-[var(--border)] shadow-xl flex justify-between items-center">
            <h3 className="text-lg font-bold">All Bills</h3>
            <span className="bg-[var(--primary)]/10 text-[var(--primary)] px-3 py-1 rounded-full text-xs font-bold">{bills.length} Total</span>
        </div>

        {pageLoading ? (
          <div className="text-center p-8 text-[var(--muted)]">Loading bills...</div>
        ) : bills.length === 0 ? (
          <div className="text-center p-10 bg-[var(--surface)] rounded-3xl border border-[var(--border)]">
            <div className="text-4xl mb-3">🧾</div>
            <h3 className="font-bold text-lg mb-1">No bills yet</h3>
            <p className="text-sm text-[var(--muted)] font-medium">Add a bill to start sharing expenses.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bills.map(bill => {
              const payerName = bill.payerUid === profile.uid ? "You" : friends[bill.payerUid]?.fullName?.split(' ')[0] || "Someone";
              const isMyBill = bill.payerUid === profile.uid;
              const myShare = bill.shares[profile.uid] || 0;
              const splitsNames = bill.participantIds.map(uid => uid === profile.uid ? "You" : friends[uid]?.fullName?.split(' ')[0] || "User").join(", ");

              return (
                <div key={bill.id} className="bg-[var(--surface)] p-5 rounded-3xl border border-[var(--border)] shadow-sm transition-all hover:shadow-md">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-extrabold text-base">{bill.description}</h3>
                      <p className="text-xs font-medium text-[var(--muted)] mt-1">{format(bill.timestamp, "MMM d, yyyy 'at' h:mm a")}</p>
                    </div>
                    <div className="text-lg font-black text-[var(--foreground)]">PKR {bill.totalAmount.toLocaleString()}</div>
                  </div>
                  <div className="bg-[var(--surface2)] rounded-xl p-4 mt-4 text-xs text-[var(--muted)] space-y-2 border border-[var(--border)]">
                    <p className="font-medium">Paid by <strong className="text-[var(--foreground)] font-bold">{payerName}</strong></p>
                    <p className="font-medium">Split among: <span className="text-[var(--foreground)] font-bold">{splitsNames}</span></p>
                  </div>
                  <div className="mt-4 flex justify-end">
                    {isMyBill ? (
                      <div className="bg-[var(--positive)]/10 text-[var(--positive)] px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider">You paid the bill</div>
                    ) : (
                      <div className="bg-[var(--negative)]/10 text-[var(--negative)] px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider">You owe PKR {myShare.toLocaleString()}</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
