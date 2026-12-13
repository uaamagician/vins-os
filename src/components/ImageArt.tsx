// Real photos in public/photos; everything else below is drawn.
const PHOTOS: Record<string, string> = {
  "社團合照.jpg": "club-photo",
  "路邊的貓.png": "street-cat",
  "機率筆記_1.jpg": "prob-note-1",
  "機率筆記_2.jpg": "prob-note-2",
  "機率筆記_3.jpg": "prob-note-3",
  "機率筆記_4.jpg": "prob-note-4",
};

export default function ImageArt({ name, className }: { name: string; className?: string }) {
  const common = { viewBox: "0 0 400 300", className, preserveAspectRatio: "xMidYMid slice" as const };

  if (PHOTOS[name]) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/photos/${PHOTOS[name]}.jpg`} alt={name} draggable={false} className={`object-contain bg-[#eef3fd] ${className ?? ""}`} />
    );
  }

  if (name === "宿舍窗外.jpg") {
    const lit = [
      [40, 150], [70, 150], [100, 190], [40, 190], [130, 150], [160, 230], [215, 170], [245, 170], [275, 210], [215, 210],
      [305, 150], [335, 190], [335, 230], [275, 250], [100, 230],
    ];
    return (
      <svg {...common}>
        <defs>
          <linearGradient id="nightsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1a4a" />
            <stop offset="1" stopColor="#3b4f9a" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#nightsky)" />
        {Array.from({ length: 26 }, (_, i) => (
          <circle key={i} cx={(i * 97) % 400} cy={(i * 53) % 120} r={0.8 + (i % 3) * 0.4} fill="#fff" opacity="0.85" />
        ))}
        <circle cx="330" cy="50" r="22" fill="#fff6c8" />
        <circle cx="340" cy="44" r="20" fill="#0b1a4a" opacity="0.0" />
        <rect x="20" y="120" width="140" height="180" fill="#1a2250" />
        <rect x="190" y="140" width="190" height="160" fill="#202a5e" />
        {lit.map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="16" height="20" rx="2" fill="#ffd98a" opacity={0.9 - (i % 3) * 0.2} />
        ))}
        <rect x="0" y="270" width="400" height="30" fill="#10163a" />
      </svg>
    );
  }

  if (name === "截圖.png") {
    return (
      <svg {...common}>
        <rect width="400" height="300" fill="#e9f1ff" />
        <rect x="30" y="30" width="340" height="240" rx="12" fill="#14161d" />
        <rect x="30" y="30" width="340" height="26" rx="12" fill="#2a2e38" />
        <circle cx="48" cy="43" r="5" fill="#ff6b6b" />
        <circle cx="66" cy="43" r="5" fill="#ffd166" />
        <circle cx="84" cy="43" r="5" fill="#4cc26b" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x="48" y={78 + i * 28} width={90 + ((i * 53) % 160)} height="8" rx="4" fill={i === 5 ? "#3ddc97" : "#6b7a99"} />
        ))}
      </svg>
    );
  }

  return null;
}
