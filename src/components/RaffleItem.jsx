import React from 'react';

export default function RaffleItem({ item }) {
  return (
    <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-6 flex flex-col items-center sm:max-w-xl md:max-w-2xl">
      <img
        src={item?.imageUrl || "https://via.placeholder.com/400x250"}
        alt={item?.name || "Raffle Item"}
        className="rounded-lg w-full object-cover mb-4"
      />
      <h3 className="text-xl sm:text-2xl font-semibold text-center">{item?.name || "Luxury Watch"}</h3>
      <p className="text-gray-700 mt-2 text-center">
        Value: NGN {item?.value?.toLocaleString() || "500,000"}
      </p>
      <p className="text-gray-500 mt-1 text-center">
        Remaining entries: {item?.remaining || "250,000"}
      </p>
    </div>
  );
}
