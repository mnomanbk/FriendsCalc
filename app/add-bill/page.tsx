"use client";
import { useEffect, useState } from "react";
import { useAuthStore, UserProfile } from "@/lib/store";
import { AppLayout } from "@/components/app-layout";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, doc, setDoc } from "firebase/firestore";
import { Bill, Friendship } from "@/lib/models";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";

export default function AddBillPage() {
  const { profile, loading } = useAuthStore();
  const router = useRouter();

  const [friends, setFriends] = useState<UserProfile[]>([]);
  const [fetching, setFetching] = useState(true);

  const [description, setDescription] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [payerUid, setPayerUid] = useState<string>("");
  const [selectedParticipants, setSelectedParticipants] = useState<Set<string>>(new Set());

  const [error, setError] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => { if (!loading && !profile) router.push("/"); }, [profile, loading, router]);

  useEffect(() => {
    if (!profile) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPayerUid(profile.uid);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedParticipants(new Set([profile.uid]));

    const fetchFriends = async () => {
      const q = query(collection(db, "friendships"), where("uids", "array-contains", profile.uid), where("status", "==", "accepted"));
      const snap = await getDocs(q);
      const friendIds = new Set<string>();
      snap.forEach(d => {
        const f = d.data() as Friendship;
        f.uids.forEach(id => id !== profile.uid && friendIds.add(id));
      });

      if (friendIds.size > 0) {
        const uq = query(collection(db, "users"), where("uid", "in", Array.from(friendIds)));
        const usnap = await getDocs(uq);
        const fList: UserProfile[] = [];
        usnap.forEach(d => fList.push(d.data() as UserProfile));
        setFriends(fList);
      }
      setFetching(false);
    };

    fetchFriends();
  }, [profile]);

  const toggleParticipant = (uid: string) => {
    const next = new Set(selectedParticipants);
    if (next.has(uid)) next.delete(uid); else next.add(uid);
    if (next.size > 0) setSelectedParticipants(next);
  };

  const handleAddBill = async () => {
    setError("");
    if (!profile) return;
    const amount = Number(totalAmount);
    if (!description.trim()) return setError("Please enter a description.");
    if (isNaN(amount) || amount <= 0) return setError("Please enter a valid amount greater than 0.");
    if (selectedParticipants.size < 2) return setError("Please select at least one friend to split with.");

    setSubmitLoading(true);

    try {
      const pList = Array.from(selectedParticipants);
      const share = amount / pList.length;
      
      const shares: Record<string, number> = {};
      pList.forEach(id => { shares[id] = share; });

      const billRef = doc(collection(db, "bills"));
      const newBill: Bill = {
        id: billRef.id,
        description: description.trim(),
        totalAmount: amount,
        payerUid: payerUid,
        createdByUid: profile.uid,
        participantIds: pList,
        shares,
        timestamp: new Date().getTime()
      };

      await setDoc(billRef, newBill);
      router.push("/bills");
    } catch (err: any) {
      setError(err.message || "Failed to add bill.");
      setSubmitLoading(false);
    }
  };

  if (!profile) return null;

  return (
    <AppLayout>
      <div className="px-6 flex flex-col space-y-6 -mt-12 relative z-20 pb-8">
        <div className="bg-[var(--surface)] p-6 rounded-3xl border border-[var(--border)] shadow-xl space-y-6">
          <div className="border-b border-[var(--border)] pb-4">
            <h3 className="text-lg font-bold text-[var(--foreground)]">New Bill</h3>
          </div>

          {error && <div className="text-xs font-bold bg-[var(--negative)]/10 text-[var(--negative)] p-4 rounded-xl border border-[var(--negative)]/20">{error}</div>}
          
          <div>
            <label className="block text-xs font-bold text-[var(--muted)] mb-2 uppercase tracking-wider">Bill Description</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g. Dinner, Rent, Groceries" className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-xl px-4 py-3.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 focus:border-[var(--primary)] transition-all" />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--muted)] mb-2 uppercase tracking-wider">Total Amount (PKR)</label>
            <input type="number" value={totalAmount} onChange={e => setTotalAmount(e.target.value)} placeholder="0" min="1" className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-xl px-4 py-3.5 text-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 focus:border-[var(--primary)] transition-all font-black text-[var(--primary)]" />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--muted)] mb-2 uppercase tracking-wider">Paid By</label>
            <select value={payerUid} onChange={e => setPayerUid(e.target.value)} className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-xl px-4 py-3.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/50 focus:border-[var(--primary)] transition-all appearance-none">
              <option value={profile.uid}>You</option>
              {friends.map(f => (<option key={f.uid} value={f.uid}>{f.fullName}</option>))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--muted)] mb-3 uppercase tracking-wider">Split Between (Equally)</label>
            {fetching ? (
              <p className="text-xs font-medium text-[var(--muted)]">Loading friends...</p>
            ) : friends.length === 0 ? (
              <p className="text-xs font-bold text-[var(--muted)] bg-[var(--surface2)] p-4 rounded-xl border border-[var(--border)]">Add friends first to split bills.</p>
            ) : (
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => toggleParticipant(profile.uid)}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${selectedParticipants.has(profile.uid) ? "border-[var(--primary)] bg-[var(--primary)]/5" : "border-[var(--border)] bg-[var(--surface2)] opacity-60"}`}
                  style={{ width: "calc(33.333% - 8px)" }}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-black mb-2 shadow-sm ${selectedParticipants.has(profile.uid) ? "bg-[var(--primary)]" : "bg-gray-400"}`}>{profile.fullName[0].toUpperCase()}</div>
                  <span className={`text-xs font-bold truncate w-full text-center ${selectedParticipants.has(profile.uid) ? "text-[var(--primary)]" : "text-[var(--muted)]"}`}>You</span>
                </button>
                
                {friends.map(f => {
                  const isSelected = selectedParticipants.has(f.uid);
                  return (
                    <button
                      key={f.uid}
                      onClick={() => toggleParticipant(f.uid)}
                      className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${isSelected ? "border-[#FFB703] bg-[#FFB703]/5" : "border-[var(--border)] bg-[var(--surface2)] opacity-60"}`}
                      style={{ width: "calc(33.333% - 8px)" }}
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-black mb-2 shadow-sm relative ${isSelected ? "bg-[#FFB703]" : "bg-gray-400"}`}>
                        {f.fullName[0].toUpperCase()}
                        {isSelected && <div className="absolute -bottom-1.5 -right-1.5 bg-[#FFB703] text-white w-5 h-5 rounded-md flex items-center justify-center border-2 border-[var(--surface)]"><Check className="w-3.5 h-3.5" strokeWidth={4} /></div>}
                      </div>
                      <span className={`text-xs font-bold truncate w-full text-center ${isSelected ? "text-[#FFB703]" : "text-[var(--muted)]"}`}>{f.fullName.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          
          <div className="pt-4">
            <button onClick={handleAddBill} disabled={submitLoading || selectedParticipants.size < 2 || !totalAmount} className="w-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-black uppercase tracking-wider py-4.5 rounded-xl text-sm transition-all shadow-lg disabled:opacity-50 disabled:scale-95 disabled:shadow-none">
              {submitLoading ? "Adding..." : "Add Bill"}
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
