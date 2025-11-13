import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import { auth } from "./services/firebase";
import { Toaster } from "react-hot-toast";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      if (u) console.log("Logged in UID:", u.uid);
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading)
    return <p style={{ textAlign: "center", marginTop: "40px", color: "#fef5da" }}>Loading...</p>;

  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={<Home user={user} />} />
        </Routes>
      </Router>

      {/* ✅ Centered toast notifications */}
      <Toaster
        position="top-center" // still required, but we override its transform
        containerStyle={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)", // centers on all screens
          zIndex: 9999,
          width: "90%",
          maxWidth: "400px",
          pointerEvents: "none", // lets clicks pass through if needed
        }}
        toastOptions={{
          style: {
            background: "#000",
            color: "#fef5da",
            border: "1px solid #fef5da30",
            borderRadius: "10px",
            fontFamily: "Inter, sans-serif",
            textAlign: "center",
            boxShadow: "0 6px 20px rgba(0,0,0,0.6)",
            pointerEvents: "auto",
          },
          success: {
            iconTheme: {
              primary: "#fef5da",
              secondary: "#000",
            },
          },
          error: {
            iconTheme: {
              primary: "#ff4d4d",
              secondary: "#000",
            },
          },
        }}
      />
    </>
  );
}
