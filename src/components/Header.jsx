import React, { useState, useEffect, useCallback } from "react";
import { auth, googleProvider, signInWithPopup, db } from "../services/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import ProfileForm from "./ProfileForm";
import { FcGoogle } from "react-icons/fc"; 

export default function Header({ user, onProfileUpdated, onFirstSignIn }) {
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profile, setProfile] = useState(null);

  // --- Responsive mobile state ---
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 666 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 666);
    };

    handleResize(); // run once on mount
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ─── Fetch user profile once ───
  const fetchProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      return;
    }
    try {
      const ref = doc(db, "users", user.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setProfile(snap.data());
      } else {
        setProfile(null);
      }
    } catch (err) {
      console.error("Failed to fetch profile:", err);
    }
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // ─── Google Sign-In ───
  const handleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const signedUser = result.user;
      const ref = doc(db, "users", signedUser.uid);
      const snap = await getDoc(ref);

      let newProfile;
      if (!snap.exists()) {
        newProfile = {
          googleName: signedUser.displayName || "",
          email: signedUser.email || "",
          photoURL: signedUser.photoURL || "",
          createdAt: new Date(),
        };
        await setDoc(ref, newProfile);
        onFirstSignIn?.(signedUser);
      } else {
        newProfile = snap.data();
      }

      setProfile(newProfile);
      onProfileUpdated?.({ ...signedUser, ...newProfile });
    } catch (err) {
      console.error("Sign-in error:", err);
      alert("Sign-in failed. Please try again.");
    }
  };

  // ─── Sign-Out ───
  const handleSignOut = async () => {
    try {
      await auth.signOut();
      setProfile(null);
      onProfileUpdated?.(null);
    } catch (err) {
      console.error("Sign-out error:", err);
    }
  };

  // ─── Placeholder profile picture ───
  const placeholderPfp = `data:image/svg+xml;utf8,
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>
  <rect width='64' height='64' rx='12' fill='%23000000'/>
  <circle cx='32' cy='24' r='12' fill='%23fef5da'/>
  <rect x='16' y='40' width='32' height='16' rx='8' fill='%23fef5da'/>
</svg>`.replace(/\\n\\s*/g, "");

  return (
    <header
      style={{
        display: "grid",
        gridTemplateColumns: "1fr auto 1fr",
        alignItems: "center",
        backgroundColor: "#000",
        color: "#000",
        padding: "16px 40px",
        borderBottom: "1px solid #00000020",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center" }}>
        <img
          src="https://i.pinimg.com/736x/26/3f/df/263fdf268fb73120c4fbb3e7db1694f1.jpg"
          alt="Logo"
          onClick={() => window.location.reload()}
          style={{
            width: "52px",
            height: "52px",
            borderRadius: "12px",
            objectFit: "cover",
            border: "1px solid #00000030",
            boxShadow: "0 0 6px #00000025",
            cursor: "pointer",
          }}
        />
      </div>

      {/* Title */}
      <h1
        className="header-title"
        style={{
          textAlign: "center",
          fontSize: "28px",
          fontFamily: "'Playfair Display', serif",
          fontWeight: "700",
          margin: 0,
          letterSpacing: "1px",
          color: "#fef5da",
        }}
      >
        The Auction
      </h1>

      {/* Auth/Profile */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: "18px",
        }}
      >
        {!user ? (
          <button
            onClick={handleSignIn}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "#000",
              color: "#fef5da",
              border: "1px solid #fef5da",
              padding: isMobile ? "8px 12px" : "9px 18px",
              borderRadius: "8px",
              fontSize: isMobile ? "14px" : "15px",
              fontWeight: "600",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            <FcGoogle size={isMobile ? 20 : 22} />
            {isMobile ? "Sign In" : "Sign In with Google"}
          </button>
        ) : (
          <img
            src={profile?.photoURL || user.photoURL || placeholderPfp}
            alt={profile?.displayName || user.displayName || "Profile"}
            onClick={() => setShowProfileForm(true)}
            className="profile-img"
            style={{
              width: "46px",
              height: "46px",
              borderRadius: "50%",
              cursor: "pointer",
              border: "2px solid #00000070",
              objectFit: "cover",
              transition: "all 0.3s ease",
              backgroundColor: "#fef5da20",
            }}
            onError={(e) => {
              if (e.currentTarget.src !== placeholderPfp)
                e.currentTarget.src = placeholderPfp;
            }}
          />
        )}
      </div>

      {/* Profile Form */}
      {showProfileForm && user && (
        <ProfileForm
          user={{ ...user, ...profile }}
          onClose={() => setShowProfileForm(false)}
          onProfileUpdated={(updatedProfile) => {
            setProfile(updatedProfile);
            onProfileUpdated?.(updatedProfile);
          }}
          onSignOut={handleSignOut}
        />
      )}
    </header>
  );
}
