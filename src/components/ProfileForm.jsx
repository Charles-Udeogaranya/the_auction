import React, { useEffect, useState, useRef, useCallback } from "react";
import { auth, db } from "../services/firebase";
import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { toast } from "react-hot-toast";

export default function ProfileForm({ user, onClose, onProfileUpdated }) {
  const [formData, setFormData] = useState({
    googleName: "",
    displayName: "",
    birthday: "",
    stateOfResidence: "",
    address: "",
    phone: "",
  });
  const [loading, setLoading] = useState(true);
  const containerRef = useRef(null);

  const loadUserData = useCallback(async () => {
    if (!user) return;
    try {
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) {
        const data = snap.data();
        setFormData({
          googleName: data.googleName || user.displayName || "",
          displayName: data.displayName || "",
          birthday: data.birthday?.toDate
            ? data.birthday.toDate().toISOString().split("T")[0]
            : data.birthday || "",
          stateOfResidence: data.stateOfResidence || "",
          address: data.address || "",
          phone: data.phone || "",
        });
      } else {
        setFormData((prev) => ({ ...prev, googleName: user.displayName || "" }));
      }
    } catch (err) {
      console.error("Error loading user data:", err);
      toast.error("Failed to load profile data");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        onClose?.();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    for (const [key, value] of Object.entries(formData)) {
      if (!value.trim() && key !== "googleName") {
        toast(
          `${key === "stateOfResidence" ? "State of Residence" : key} is required!`
        );
        return;
      }
    }

    const birthDate = new Date(formData.birthday);
    if (isNaN(birthDate)) return toast("Please enter a valid birthday");

    const age = new Date().getFullYear() - birthDate.getFullYear();
    if (age < 18) return toast("You must be 18 or older");

    try {
      const userRef = doc(db, "users", user.uid);
      await setDoc(
        userRef,
        {
          googleName: formData.googleName || user.displayName || "",
          displayName: formData.displayName.trim(),
          birthday: Timestamp.fromDate(birthDate),
          stateOfResidence: formData.stateOfResidence.trim(),
          address: formData.address.trim(),
          phone: formData.phone.trim(),
          email: user.email || "",
          photoURL: user.photoURL || "",
        },
        { merge: true }
      );

      const freshSnap = await getDoc(userRef);
      if (freshSnap.exists()) {
        onProfileUpdated?.({ ...user, ...freshSnap.data() });
      }

      toast.success("✅ Profile saved successfully!");
      onClose?.();
    } catch (err) {
      console.error("Save error:", err);
      toast.error("❌ Failed to save profile.");
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      onProfileUpdated?.(null);
      onClose?.();
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  if (loading) return null;

  return (
   <div
  ref={containerRef}
  style={{
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    backgroundColor: "#000",
    border: "1px solid #fef5da30",
    color: "#fef5da",
    padding: "24px",
    borderRadius: "12px",
    width: "min(92vw, 400px)", // ✅ ensures it never exceeds viewport width
    boxShadow: "0 8px 24px rgba(0,0,0,0.6)",
    zIndex: 1000,
    fontFamily: "Inter, sans-serif",
    maxHeight: "90vh",
    overflowY: "auto",
    boxSizing: "border-box", // ✅ prevents padding from pushing it out
  }}
>
  <style>
    {`
      html, body {
        overflow-x: hidden; /* ✅ no horizontal scroll anywhere */
      }

      input, textarea {
        width: 100%;
        box-sizing: border-box;
      }

      input:focus, textarea:focus {
        outline: none;
        border-color: #fef5da;
        box-shadow: 0 0 6px #fef5da40;
      }

      @media (max-width: 600px) {
        div[ref] {
          padding: 16px !important;
        }

        input, textarea {
          font-size: 14px !important;
          padding: 8px !important;
        }

        button {
          font-size: 14px !important;
          padding: 8px 0 !important;
        }
      }
    `}
  </style>


      <h2 style={{ marginBottom: "20px", fontSize: "22px", textAlign: "center" }}>Profile</h2>

      {/* Google Name */}
      <div style={{ marginBottom: "12px" }}>
        <label style={{ fontWeight: 600, fontSize: "14px" }}>Google Name:</label>
        <input
          type="text"
          value={formData.googleName}
          disabled
          style={{
            padding: "10px",
            marginTop: "4px",
            borderRadius: "8px",
            border: "1px solid #fef5da30",
            backgroundColor: "rgba(255,255,255,0.05)",
            color: "#fef5da",
          }}
        />
      </div>

      {/* Display Name */}
      <div style={{ marginBottom: "12px" }}>
        <label style={{ fontWeight: 600, fontSize: "14px" }}>Display Name:</label>
        <input
          type="text"
          name="displayName"
          value={formData.displayName}
          onChange={handleChange}
          required
          style={{
            padding: "10px",
            marginTop: "4px",
            borderRadius: "8px",
            border: "1px solid #fef5da30",
            backgroundColor: "rgba(255,255,255,0.05)",
            color: "#fef5da",
          }}
        />
      </div>

      {/* Birthday */}
      <div style={{ marginBottom: "12px" }}>
        <label style={{ fontWeight: 600, fontSize: "14px" }}>Birthday:</label>
        <input
          type="date"
          name="birthday"
          value={formData.birthday}
          onChange={handleChange}
          required
          style={{
            padding: "10px",
            marginTop: "4px",
            borderRadius: "8px",
            border: "1px solid #fef5da30",
            backgroundColor: "rgba(255,255,255,0.05)",
            color: "#fef5da",
          }}
        />
      </div>

      {/* State of Residence (max 8 chars) */}
      <div style={{ marginBottom: "12px" }}>
        <label style={{ fontWeight: 600, fontSize: "14px" }}>State of Residence:</label>
        <input
          type="text"
          name="stateOfResidence"
          value={formData.stateOfResidence}
          onChange={handleChange}
          maxLength={8}
          required
          style={{
            padding: "10px",
            marginTop: "4px",
            borderRadius: "8px",
            border: "1px solid #fef5da30",
            backgroundColor: "rgba(255,255,255,0.05)",
            color: "#fef5da",
          }}
        />
      </div>

      {/* Address (textarea, taller) */}
      <div style={{ marginBottom: "12px" }}>
        <label style={{ fontWeight: 600, fontSize: "14px" }}>Address:</label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleChange}
          required
          rows={3}
          style={{
            padding: "10px",
            marginTop: "4px",
            borderRadius: "8px",
            border: "1px solid #fef5da30",
            backgroundColor: "rgba(255,255,255,0.05)",
            color: "#fef5da",
            resize: "none",
          }}
        />
      </div>

      {/* Phone */}
      <div style={{ marginBottom: "12px" }}>
        <label style={{ fontWeight: 600, fontSize: "14px" }}>Phone:</label>
        <input
          type="text"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          required
          style={{
            padding: "10px",
            marginTop: "4px",
            borderRadius: "8px",
            border: "1px solid #fef5da30",
            backgroundColor: "rgba(255,255,255,0.05)",
            color: "#fef5da",
          }}
        />
      </div>

      {/* Buttons */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: "12px",
          marginTop: "20px",
        }}
      >
        <button
          onClick={handleSubmit}
          style={{
            flex: "1 1 45%",
            padding: "10px 0",
            borderRadius: "8px",
            backgroundColor: "#fef5da30",
            border: "1px solid #fef5da60",
            color: "#fff",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Save
        </button>

        <button
          onClick={handleLogout}
          style={{
            flex: "1 1 45%",
            padding: "10px 0",
            borderRadius: "8px",
            backgroundColor: "#ff444430",
            border: "1px solid #ff444460",
            color: "#fff",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Logout
        </button>

        <button
          onClick={onClose}
          style={{
            flex: "1 1 100%",
            padding: "10px 0",
            borderRadius: "8px",
            backgroundColor: "#fef5da10",
            border: "1px solid #fef5da30",
            color: "#fff",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}
