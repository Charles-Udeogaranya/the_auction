import React from 'react';

export default function SpinWheel({ winner }) {
  return (
    <div className="mt-8 w-full max-w-md h-40 sm:h-48 md:h-64 bg-yellow-300 rounded-t-full flex flex-col items-center justify-center text-xl sm:text-2xl font-bold shadow-lg">
      {winner ? (
        <p className="text-green-700">🎉 Winner: {winner.name} 🎉</p>
      ) : (
        <p>Spin Wheel Placeholder</p>
      )}
    </div>
  );
}
