// নমুনা ডাটা: আসল ডাটা API/ডাটাবেস থেকে এনে এই অ্যারে বদলে নিন
const items = [
  { icon: "🍚", name: "স্বর্ণমাছি চাল", price: "৬৪", change: "২.১", up: true },
  { icon: "🍚", name: "মিনিকেট চাল", price: "৯৯", change: "২.৯", up: false },
  { icon: "🍚", name: "বাটাম সাইজ চাল", price: "৬৬", change: "৩.১", up: true },
  { icon: "🫘", name: "মসুর ডাল", price: "১৪২", change: "২.৯", up: true },
  { icon: "🫘", name: "ছোলা", price: "১২৩", change: "২.৪", up: false },
  { icon: "🫘", name: "আমন ডাল (খোসা)", price: "১১০", change: "১.৮", up: true },
];

export default function PriceTicker() {
  // দুইবার রাখা হয়েছে যাতে স্ক্রল থামলে ফাঁকা না দেখায়
  const loop = [...items, ...items];

  return (
    <div
      className="overflow-hidden border-b border-gray-200 bg-white"
      aria-label="আজকের দামের তালিকা"
    >
      <ul className="ticker-track flex w-max items-center">
        {loop.map((item, i) => (
          <li
            key={i}
            className="flex shrink-0 items-center gap-2 border-r border-gray-200 px-5 py-2.5 text-sm"
          >
            <span>{item.icon}</span>
            <span className="font-medium text-gray-900">{item.name}</span>
            <span className="text-gray-600">{item.price} টাকা/কেজি</span>
            <span
              className={`font-semibold ${
                item.up ? "text-red-600" : "text-green-600"
              }`}
            >
              {item.up ? "▲" : "▼"} {item.change}%
            </span>
          </li>
        ))}
      </ul>

      <style>{`
        .ticker-track {
          animation: ticker-scroll 40s linear infinite;
        }
        .ticker-track:hover {
          animation-play-state: paused;
        }
        @keyframes ticker-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .ticker-track { animation: none; }
        }
      `}</style>
    </div>
  );
}