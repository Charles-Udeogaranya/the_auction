import React from "react";
import { FaInstagram, FaTiktok } from "react-icons/fa";

export default function Footer() {
  return (
    <footer
      style={{
        width: "100%",
        backgroundColor: "#000",
        color: "#fef5da",
        padding: "40px 20px",
        fontFamily: "'Inter', sans-serif",
        borderTop: "1px solid #fef5da30",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "32px",
        boxSizing: "border-box",
      }}
    >
      {/* App Concept / How It Works Card */}
      <div
        style={{
          maxWidth: "900px",
          width: "100%",
          backgroundColor: "rgba(255,255,255,0.05)",
          padding: "24px",
          borderRadius: "12px",
          border: "1px solid #fef5da20",
          textAlign: "center",
          fontSize: "14px",
          lineHeight: "1.8",
        }}
      >
        <h3 style={{ fontSize: "18px", marginBottom: "16px" }}>
          🎟️ How TheAuction Works
        </h3>
        <ol
          style={{
            paddingLeft: "20px",
            textAlign: "left",
            margin: "0 auto",
            maxWidth: "600px",
          }}
        >
          <li>View the single raffle item displayed on the main page.</li>
          <li>
            Click “Join Raffle” to pay the fixed raffle price (NGN set amount)
            via a secure 3rd-party gateway.
          </li>
          <li>
            After successful payment, your entry is confirmed, and the raffle
            countdown continues.
          </li>
          <li>
            Once the raffle ends, the winner is revealed and contacted via
            email & phone.
          </li>
        </ol>
        <p style={{ marginTop: "16px" }}>
          ✅ All raffles conducted fairly and transparently.<br />
          License Number: <strong>LSLGA-XXXX</strong>
        </p>
      </div>

      {/* Social Icons */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "24px",
          flexWrap: "wrap",
        }}
      >
        <a
          href="https://www.instagram.com/theauctionng/"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: "#fef5da",
            fontSize: "26px",
            transition: "all 0.3s",
          }}
        >
          <FaInstagram
            style={{ cursor: "pointer" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#ffb347")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#fef5da")}
          />
        </a>
        <a
          href="https://www.tiktok.com/@theauctionng?lang=en"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: "#fef5da",
            fontSize: "26px",
            transition: "all 0.3s",
          }}
        >
          <FaTiktok
            style={{ cursor: "pointer" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#ffb347")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#fef5da")}
          />
        </a>
      </div>

      {/* Copyright */}
      <div
        style={{
          fontSize: "13px",
          color: "#fef5da70",
          textAlign: "center",
        }}
      >
        © 2025 TheAuction. All rights reserved.
      </div>

      {/* Mobile responsiveness */}
      <style>
        {`
          @media (max-width: 600px) {
            div[style*="maxWidth: 900px"] {
              font-size: 13px !important;
              line-height: 1.6 !important;
              padding: 16px !important;
            }
            ol {
              padding-left: 12px !important;
            }
            h3 {
              font-size: 16px !important;
            }
            div[style*="gap: 32px"] {
              gap: 24px !important;
            }
            div[style*="gap: 24px"] {
              gap: 16px !important;
            }
          }
        `}
      </style>
    </footer>
  );
}
