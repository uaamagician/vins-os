// A decorative loop pattern drawn from the centre outwards.
const ridges = Array.from({ length: 18 }, (_, i) => {
  const r = 5 + i * 5;
  return `M${95-r} ${138+i}
    C${118-r} 106 ${95-r} ${83-r} 109 ${83-r}
    C${109+r} ${83-r} ${115+r} 111 ${117+r} 126
    Q${121+r} ${163-i*2} ${145+r} ${190-i*2}`;
});

export default function PrintScan({ desk = false }: { desk?: boolean }) {
  const id = desk ? "desk-ridges" : "print-ridges";
  return (
    <svg className={desk ? "print-scan desk-print" : "print-scan"} aria-hidden viewBox="0 0 220 210" fill="none">
      <defs>
        <g id={id} strokeWidth="2.2" strokeLinecap="round" transform="rotate(24 110 98)">
          {ridges.map((d, i) => (
            <path key={i} d={d} pathLength="100" strokeDasharray={i % 4 === 0 ? "38 3 55 4" : "98 2"} strokeDashoffset={i * 13} />
          ))}
          <path d="M107 84Q112 140 79 178M102 126Q98 151 66 180M97 124Q86 160 48 177M117 146Q123 179 147 198M113 155Q118 183 135 201M110 164Q113 187 123 203M106 172L111 201M101 176L99 202M94 181L88 201" />
        </g>
      </defs>
      <use href={`#${id}`} stroke="#2370a9" opacity=".2" />
      <use className="print-pass" href={`#${id}`} stroke="#04a9bc" />
      <path className="print-beam" stroke="#00a5bc" strokeWidth="1" d="M8 0H205" />
    </svg>
  );
}
