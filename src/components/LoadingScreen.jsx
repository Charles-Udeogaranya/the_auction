import React from "react";

export default function LoadingScreen({ message = "Loading..." }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#000",
        color: "#fef5da",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* Spinner */}
      <div
        style={{
          border: "4px solid #fef5da30",
          borderTop: "4px solid #fef5da",
          borderRadius: "50%",
          width: "50px",
          height: "50px",
          animation: "spin 1s linear infinite",
          marginBottom: "16px",
        }}
      />

      {/* Loading message */}
      <p style={{ fontSize: "20px", fontWeight: "bold", textAlign: "center" }}>
        {message}
      </p>

      {/* Keyframes for spinner */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}
