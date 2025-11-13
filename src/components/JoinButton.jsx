import React from 'react';

export default function JoinButton({ onJoin, disabled }) {
  return (
    <button
      onClick={onJoin}
      disabled={disabled}
      className={`px-6 py-3 font-bold rounded-lg transition w-full sm:w-auto
        ${disabled ? "bg-gray-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 text-white"}`}
    >
      Join Raffle (NGN 1000)
    </button>
  );
}
