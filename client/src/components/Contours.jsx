// Deterministic "topographic map" lines, used on destination cards that have no photograph.
function seeded(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function ring(cx, cy, r, rnd, wobble) {
  const n = 9;
  const offsets = Array.from({ length: n }, () => 1 + (rnd() - 0.5) * wobble);
  const pts = offsets.map((o, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * r * o, cy + Math.sin(a) * r * o * 1.25];
  });
  // Closed Catmull-Rom → cubic Bézier for smooth contour lines.
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

export default function Contours({ seed = 'x' }) {
  const rnd = seeded(seed);
  const cx = 60 + rnd() * 180;
  const cy = 120 + rnd() * 160;
  const rings = Array.from({ length: 11 }, (_, i) => ring(cx, cy, 14 + i * 22, rnd, 0.35 + i * 0.02));
  return (
    <svg className="contours" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {rings.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth={i % 4 === 0 ? 0.9 : 0.45} opacity={0.55} />
      ))}
    </svg>
  );
}
