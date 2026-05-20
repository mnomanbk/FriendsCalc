"use client";
import { useEffect, useState } from "react";
import { useAuthStore, UserProfile } from "@/lib/store";
import { AppLayout } from "@/components/app-layout";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, doc, setDoc, onSnapshot } from "firebase/firestore";
import { Friendship } from "@/lib/models";
import { Search, UserPlus, Check, X } from "lucide-react";
import { useRouter } from "next/navigation";

export default function FriendsPage() {
  const { profile, loading } = useAuthStore();
  const router = useRouter();

  const [searchUsername, setSearchUsername] = useState("");
  const [searchResult, setSearchResult] = useState<UserProfile | null>(null);
  const [searchError, setSearchError] = useState("");
  const [msg, setMsg] = useState("");

  const [friendships, setFriendships] = useState<Friendship[]>([]);
  const [friendProfiles, setFriendProfiles] = useState<Record<string, UserProfile>>({});
  
  useEffect(() => {
    if (!loading && !profile) router.push("/");
  }, [profile, loading, router]);

  useEffect(() => {
    if (!profile) return;
    const q = query(collection(db, "friendships"), where("uids", "array-contains", profile.uid));
    const unsub = onSnapshot(q, async (snap) => {
      const links: Friendship[] = [];
      const userIdsToFetch = new Set<string>();
      
      snap.forEach(d => {
        const data = d.data() as Friendship;
        data.id = d.id;
        links.push(data);
        data.uids.forEach(id => id !== profile.uid && userIdsToFetch.add(id));
      });
      setFriendships(links);

      const fetchList = Array.from(userIdsToFetch);
      if (fetchList.length > 0) {
        const fp: Record<string, UserProfile> = { ...friendProfiles };
        const chunks = [];
        for (let i = 0; i < fetchList.length; i += 10) chunks.push(fetchList.slice(i, i + 10));
        for (const chunk of chunks) {
          const uq = query(collection(db, "users"), where("uid", "in", chunk));
          const usnap = await getDocs(uq);
          usnap.forEach(d => { fp[d.id] = d.data() as UserProfile; });
        }
        setFriendProfiles(fp);
      }
    });
    return () => unsub();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const handleSearch = async () => {
    setSearchError(""); setSearchResult(null);
    if (!searchUsername.trim()) return;
    if (searchUsername.toLowerCase() === profile?.username) return setSearchError("You cannot search yourself.");

    const q = query(collection(db, "users"), where("username", "==", searchUsername.trim().toLowerCase()));
    const snap = await getDocs(q);
    if (snap.empty) setSearchError("User not found.");
    else setSearchResult(snap.docs[0].data() as UserProfile);
  };

  const sendRequest = async () => {
    if (!searchResult || !profile) return;
    const existing = friendships.find(f => f.uids.includes(searchResult.uid));
    if (existing) {
      if (existing.status === 'accepted') return setMsg("Already friends.");
      if (existing.status === 'pending') return setMsg("Request already sent/received.");
    }
    const id = [profile.uid, searchResult.uid].sort().join('_');
    const friendship: Friendship = { id, uids: [profile.uid, searchResult.uid], status: "pending", actionUserId: profile.uid, createdAt: Date.now() };
    await setDoc(doc(db, "friendships", id), friendship);
    setMsg("Friend request sent!");
    setTimeout(() => { setMsg(""); setSearchResult(null); setSearchUsername(""); }, 2000);
  };

  const handleAction = async (fId: string, action: "accepted" | "declined") => {
    const fRef = doc(db, "friendships", fId);
    const ts = new Date().getTime();
    await setDoc(fRef, { status: action, actionUserId: profile?.uid, updatedAt: ts }, { merge: true });
  };

  if (!profile) return null;

  const pendingIncoming = friendships.filter(f => f.status === "pending" && f.actionUserId !== profile.uid);
  const acceptedFriends = friendships.filter(f => f.status === "accepted");

  return (
    <AppLayout>
      <div className="px-6 flex flex-col space-y-6 -mt-12 relative z-20 pb-8">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 mb-6 shadow-xl">
          <h3 className="text-lg font-bold mb-4 text-[var(--foreground)]">Find & Add Friends</h3>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
              <input type="text" value={searchUsername} onChange={e => setSearchUsername(e.target.value)} placeholder="Enter username" className="w-full bg-[var(--surface2)] border border-[var(--border)] rounded-xl pl-9 pr-4 py-3.5 text-sm font-semibold focus:ring-2 focus:ring-[var(--primary)]/50 focus:border-[var(--primary)] outline-none transition-all" />
            </div>
            <button onClick={handleSearch} className="bg-[var(--primary)] text-white px-5 rounded-xl text-sm font-bold hover:bg-[var(--primary-hover)] transition-colors shadow-sm">Search</button>
          </div>
          {searchError && <p className="text-xs font-bold text-[var(--negative)] mt-3 bg-[var(--negative)]/10 px-3 py-2 rounded-lg">{searchError}</p>}
          {searchResult && (
            <div className="mt-4 flex items-center justify-between p-4 bg-[var(--surface2)] rounded-2xl border border-[var(--border)] shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[var(--primary)] flex items-center justify-center text-white font-black text-sm shadow-sm">{searchResult.fullName[0].toUpperCase()}</div>
                <div><div className="text-sm font-bold">{searchResult.fullName}</div><div className="text-xs font-medium text-[var(--muted)]">@{searchResult.username}</div></div>
              </div>
              <button onClick={sendRequest} className="bg-[var(--primary)] text-white p-2.5 shadow-md hover:bg-[var(--primary-hover)] rounded-full transition-colors"><UserPlus className="w-5 h-5" /></button>
            </div>
          )}
          {msg && <p className="text-xs font-bold text-[var(--positive)] mt-3 bg-[var(--positive)]/10 px-3 py-2 rounded-lg">{msg}</p>}
        </div>

        {pendingIncoming.length > 0 && (
          <div className="mb-6">
            <h3 className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider mb-3 px-2">Incoming Requests</h3>
            <div className="space-y-3">
              {pendingIncoming.map(f => {
                const otherUid = f.uids.find(id => id !== profile.uid)!;
                const friend = friendProfiles[otherUid];
                if (!friend) return null;
                return (
                  <div key={f.id} className="flex items-center justify-between p-4 bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-sm">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-800 flex items-center justify-center text-lg font-black">{friend.fullName[0].toUpperCase()}</div>
                      <div><div className="text-sm font-bold">{friend.fullName}</div><div className="text-xs font-medium text-[var(--muted)]">@{friend.username}</div></div>
                    </div>
                    <div className="flex items-center gap-2 border-l border-[var(--border)] pl-4">
                      <button onClick={() => handleAction(f.id, 'accepted')} className="w-10 h-10 rounded-full bg-[var(--positive)]/10 text-[var(--positive)] flex items-center justify-center hover:bg-[var(--positive)]/20 transition-colors"><Check className="w-5 h-5" /></button>
                      <button onClick={() => handleAction(f.id, 'declined')} className="w-10 h-10 rounded-full bg-[var(--negative)]/10 text-[var(--negative)] flex items-center justify-center hover:bg-[var(--negative)]/20 transition-colors"><X className="w-5 h-5" /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <h3 className="text-xs font-bold text-[var(--muted)] uppercase tracking-wider mb-3 px-2">My Friends</h3>
          {acceptedFriends.length === 0 ? (
            <div className="text-center py-10 px-4 bg-[var(--surface)] rounded-3xl border border-[var(--border)] text-[var(--muted)] text-sm font-medium">No friends yet. Search their username to add them!</div>
          ) : (
            <div className="space-y-3">
              {acceptedFriends.map(f => {
                const otherUid = f.uids.find(id => id !== profile.uid)!;
                const friend = friendProfiles[otherUid];
                if (!friend) return null;
                return (
                  <div key={f.id} className="flex items-center gap-4 p-4 bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F36F21] to-yellow-500 flex items-center justify-center text-white text-lg font-black shadow-md">{friend.fullName[0].toUpperCase()}</div>
                    <div><div className="text-sm font-bold">{friend.fullName}</div><div className="text-xs font-medium text-[var(--muted)]">@{friend.username}</div></div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
