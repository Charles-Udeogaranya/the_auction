// src/pages/Home.jsx
import React, { useEffect, useState, useCallback, useRef } from "react";
import { db, auth } from "../services/firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  doc,
  getDocs,
  getDoc,
  setDoc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { toast } from "react-hot-toast";

import Header from "../components/header.jsx";
import ProfileForm from "../components/ProfileForm";
import Footer from "../components/Footer";

// --- Countdown Component ---
function Countdown({ endsAtMs, onFinish }) {
  const [timeLeft, setTimeLeft] = useState(
    endsAtMs ? Math.max(0, endsAtMs - Date.now()) : null
  );

  useEffect(() => {
    if (!endsAtMs) return;

    let mounted = true;
    const tick = () => {
      if (!mounted) return;
      const diff = Math.max(0, endsAtMs - Date.now());
      setTimeLeft(diff);
      if (diff <= 0) onFinish?.();
      else setTimeout(tick, 1000 - (diff % 1000));
    };
    tick();
    return () => (mounted = false);
  }, [endsAtMs, onFinish]);

  if (timeLeft === null) return null;
  const minutes = Math.floor(timeLeft / 1000 / 60);
  const seconds = Math.floor((timeLeft / 1000) % 60);

  return (
    <p style={{ color: "#fef5da", fontSize: "18px", fontWeight: "bold" }}>
      ⏳ Winner announced in: {minutes}m {seconds}s
    </p>
  );
}

// --- Main Home Component ---
export default function Home() {
  const [user, setUser] = useState(auth.currentUser);
  const [item, setItem] = useState(null);
  const [joining, setJoining] = useState(false);
  const [winner, setWinner] = useState(null);
  const [winnerData, setWinnerData] = useState(null);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [countdownEndsAtMs, setCountdownEndsAtMs] = useState(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [entriesCount, setEntriesCount] = useState(0);

  const revealingRef = useRef(false);
  const countdownStarted = useRef(false);

  // --- Auth listener ---
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (u) => {
      setUser(u);
      if (u) await checkFirstSignIn(u);
    });
    return () => unsubscribe();
  }, []);

  const checkFirstSignIn = async (currentUser) => {
    if (!currentUser) return;
    try {
      const snap = await getDoc(doc(db, "users", currentUser.uid));
      if (!snap.exists()) setShowProfileForm(true);
    } catch {
      setShowProfileForm(true);
    }
  };

  // --- Real-time item listener ---
  useEffect(() => {
    const q = query(collection(db, "items"), where("status", "in", ["active", "closed"]));
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      if (snapshot.empty) {
        setItem(null);
        setWinner(null);
        setCountdownEndsAtMs(null);
        countdownStarted.current = false;
        return;
      }

      const activeItems = [];
      const closedItems = [];
      snapshot.docs.forEach((docSnap) => {
        const data = { id: docSnap.id, ...docSnap.data() };
        data.status === "active" ? activeItems.push(data) : closedItems.push(data);
      });

      const currentItem =
        activeItems.length > 0
          ? activeItems[0]
          : closedItems.sort(
              (a, b) =>
                (b.winnerAnnouncedAt?.toDate?.()?.getTime() ?? 0) -
                (a.winnerAnnouncedAt?.toDate?.()?.getTime() ?? 0)
            )[0];

      if (!currentItem) {
        setItem(null);
        setWinner(null);
        setCountdownEndsAtMs(null);
        countdownStarted.current = false;
        return;
      }

      setItem(currentItem);
      setWinner(currentItem.winnerId || null);

      const c = currentItem.countdownEndsAt;
      if (!c) setCountdownEndsAtMs(null);
      else if (c?.toMillis) setCountdownEndsAtMs(c.toMillis());
      else if (typeof c === "number") setCountdownEndsAtMs(c);
      else {
        const parsed = new Date(c).getTime();
        setCountdownEndsAtMs(isNaN(parsed) ? null : parsed);
      }
      countdownStarted.current = !!c;

      if (currentItem.winnerId) {
        try {
          const snap = await getDoc(doc(db, "users", currentItem.winnerId));
          setWinnerData(snap.exists() ? snap.data() : null);
        } catch {
          setWinnerData(null);
        }
      } else {
        setWinnerData(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // --- Entries listener + countdown trigger ---
  useEffect(() => {
    if (!item?.id) return;
    const entriesRef = collection(db, "entries");
    const q = query(entriesRef, where("raffleId", "==", item.id));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const count = snapshot.size;
      setEntriesCount(count);
      if (user) setHasEntered(snapshot.docs.some((d) => d.data().userId === user.uid));

      // Start countdown once
      if (
        item.maxEntries &&
        count >= item.maxEntries &&
        !item.countdownEndsAt &&
        !countdownStarted.current
      ) {
        countdownStarted.current = true;
        const countdownDurationMs = 5 * 60 * 1000; // 5 minutes
        const newCountdownMs = Date.now() + countdownDurationMs;
        try {
          await setDoc(
            doc(db, "items", item.id),
            { countdownEndsAt: Timestamp.fromMillis(newCountdownMs) },
            { merge: true }
          );
          console.log("✅ Countdown started successfully");
        } catch (err) {
          console.warn("⛔️ Firestore denied countdown write", err);
          countdownStarted.current = false;
        }
      }
    });

    return () => unsubscribe();
  }, [item, user]);

  // --- Reveal winner ---
  const revealWinner = useCallback(async () => {
    if (!item || revealingRef.current || item.status === "closed") return;
    revealingRef.current = true;

    try {
      const snap = await getDocs(query(collection(db, "entries"), where("raffleId", "==", item.id)));
      const entries = snap.docs.map((d) => d.data());
      if (!entries.length) return;

      const winnerId = entries[Math.floor(Math.random() * entries.length)].userId;
      await setDoc(
        doc(db, "items", item.id),
        { winnerId, status: "closed", winnerAnnouncedAt: serverTimestamp() },
        { merge: true }
      );

      const winnerSnap = await getDoc(doc(db, "users", winnerId));
      const winnerProfile = winnerSnap.exists() ? winnerSnap.data() : {};

      await setDoc(doc(db, "winners", item.id), {
        raffleId: item.id,
        itemName: item.name || "Unnamed Item",
        itemValue: item.value || "—",
        winnerId,
        winnerName: winnerProfile?.displayName || "Unknown",
        winnerEmail: winnerProfile?.email || "Unknown",
        timestamp: serverTimestamp(),
      });

      setWinner(winnerId);
      setWinnerData(winnerProfile);
      console.info("✅ Winner persisted and announced.");
    } catch (err) {
      console.error("⛔️ Firestore denied reveal write:", err);
    } finally {
      revealingRef.current = false;
    }
  }, [item]);

  // --- Join / Profile ---
  const sanitize = (str) => (str || "").replace(/[<>]/g, "").trim();

  const handleJoinRaffle = async () => {
    if (!user) return alert("Sign in first");
    if (!item || item.status !== "active") return;

    setJoining(true);
    try {
      const existing = await getDocs(
        query(collection(db, "entries"), where("raffleId", "==", item.id), where("userId", "==", user.uid))
      );
      if (!existing.empty) {
        setHasEntered(true);
        return;
      }

      await addDoc(collection(db, "entries"), {
        raffleId: item.id,
        userId: user.uid,
        timestamp: serverTimestamp(),
        status: "paid",
      });

      setHasEntered(true);
    } catch (err) {
      console.error(err);
      toast.error("Failed to join raffle");
    } finally {
      setJoining(false);
    }
  };

  const handleProfileUpdated = async (updatedUser) => {
    setUser(updatedUser);
    setShowProfileForm(false);
    try {
      if (!updatedUser?.uid) return;
      await setDoc(
        doc(db, "users", updatedUser.uid),
        {
          displayName: sanitize(updatedUser.displayName),
          birthday: updatedUser.birthday || "",
          phone: sanitize(updatedUser.phone),
          email: updatedUser.email || auth.currentUser?.email || "",
        },
        { merge: true }
      );
    } catch (err) {
      console.error("Failed to update profile:", err);
    }
  };

  // --- UI ---
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#000", display: "flex", flexDirection: "column" }}>
      <Header user={user} onProfileUpdated={handleProfileUpdated} onFirstSignIn={checkFirstSignIn} />

      <main
      style={{
    maxWidth: "1000px",
    width: "100%",
    margin: "40px auto",
    padding: "0 16px",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    boxSizing: "border-box", // ✅ ensures padding doesn't overflow
  }}
>
  {!item ? (
    <p style={{ fontSize: "20px", textAlign: "center", color: "#fef5da", marginTop: "80px" }}>
      Loading current raffle item...
    </p>
  ) : (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#1f1f1f",
        borderRadius: "20px",
        overflow: "hidden",
        boxShadow: "0 10px 40px rgba(0,0,0,0.6)",
        width: "100%",
        maxWidth: "100%", // ✅ ensures card doesn't exceed screen width
        margin: "0 auto",
        boxSizing: "border-box",
      }}
    >
    {/* IMAGE */}
<div style={{ position: "relative", width: "100%", overflow: "hidden" }}>

  {/* Smart detection for video URLs */}
  {(() => {
    const url = item.imageUrl || "";
    const isVideo =
      url.match(/\.(mp4|webm|ogg)$/i) ||  // normal file endings
      url.includes("alt=media") ||        // Firebase Storage signed URLs
      url.includes("video");              // fallback check

    return isVideo ? (
      <video
        src={url}
        autoPlay
        loop
        muted
        playsInline
        style={{ width: "100%", objectFit: "cover", aspectRatio: "16/9" }}
      />
    ) : (
      <img
        src={url || "/default-item.png"}
        alt={item.name || "Item"}
        style={{ width: "100%", objectFit: "cover", aspectRatio: "16/9" }}
      />
    );
  })()}

  <div
    style={{
      position: "absolute",
      bottom: 0,
      left: 0,
      width: "100%",
      padding: 16,
      background: "linear-gradient(to top, rgba(0,0,0,0.7), transparent)",
      color: "#fef5da",
      display: "flex",
      flexDirection: "column",
      gap: 4,
    }}
  >
    <h2 style={{ margin: 0, fontSize: 22, fontWeight: "bold" }}>
      {item.name}
    </h2>
    <p style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>
      {item.value}
    </p>
  </div>
</div>



            {/* DESCRIPTION */}
            {item.description && (
              <div style={{ padding: "20px 24px", color: "#fef5da", fontSize: 16, lineHeight: 1.5, backgroundColor: "#2a2a2a" }}>
                {item.description}
              </div>
            )}

            {/* STATS */}
            <div style={{ padding: "16px 24px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, backgroundColor: "#1a1a1a", color: "#fef5da" }}>
              <span>
                <strong>Remaining Entries:</strong> {item.maxEntries !== undefined ? Math.max(0, item.maxEntries - entriesCount) : "-"}
              </span>
              <span>
                <strong>Status:</strong> {item.status.toUpperCase()}
              </span>
              {winnerData && <span><strong>Winner:</strong> {winnerData.displayName || "—"}</span>}
            </div>

            {/* JOIN / COUNTDOWN */}
<div
  style={{
    padding: "20px 24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 16,
    backgroundColor: "#2a2a2a",
  }}
>
{winner ? (
  <div
    style={{
      textAlign: "center",
      color: "#fef5da",
      padding: "16px",
      backgroundColor: "#1f1f1f",
      borderRadius: "12px",
      width: "100%",
      boxSizing: "border-box",
    }}
  >
    <p
      style={{
        fontSize: 20,
        fontWeight: "bold",
        color: "#16a34a",
        marginBottom: "10px",
      }}
    >
      🎉 Winner: {winnerData?.displayName || "Unknown"} 🎉
    </p>

    {auth.currentUser?.uid === winner ? (
      <>
        <p style={{ fontSize: 16, marginBottom: "8px", color: "#fef5da" }}>
          Congratulations! We’ll contact you using the details you provided.
        </p>
        <div style={{ fontSize: 15, lineHeight: 1.6 }}>
          <p style={{ margin: 0 }}>
            📧 <strong>Email:</strong> {winnerData?.email || "Not provided"}
          </p>
          <p style={{ margin: 0 }}>
            📞 <strong>Phone:</strong> {winnerData?.phone || "Not provided"}
          </p>
        </div>
      </>
    ) : (
      <p style={{ fontSize: 15, color: "#d4d4d4" }}>
        The winner has been contacted privately. 🎊
      </p>
    )}
  </div>
) : (
  <>
    {countdownEndsAtMs && (
      <Countdown endsAtMs={countdownEndsAtMs} onFinish={revealWinner} />
    )}

    {hasEntered ? (
      <p
        style={{
          fontSize: 16,
          fontWeight: "bold",
          color: "#16a34a",
          textAlign: "center",
        }}
      >
        ✅ You’ve joined! Fingers crossed 🤞
      </p>
    ) : (
      <button
        onClick={handleJoinRaffle}
        disabled={joining || item.status !== "active"}
        style={{
          padding: "12px 28px",
          borderRadius: 12,
          fontSize: 16,
          fontWeight: "bold",
          border: "none",
          backgroundColor:
            joining || item.status !== "active" ? "#9CA3AF" : "#fef5da",
          color: joining || item.status !== "active" ? "#666" : "#000",
          cursor:
            joining || item.status !== "active" ? "not-allowed" : "pointer",
          transition: "all 0.3s ease",
        }}
      >
        {joining ? "Joining..." : "Join Raffle (₦1000)"}
      </button>
      )}
    </>
  )}
</div>
          </div>
        )}
      </main>

      {showProfileForm && user && <ProfileForm user={user} onClose={() => setShowProfileForm(false)} onProfileUpdated={handleProfileUpdated} />}
      <Footer />
    </div>
  );
}
