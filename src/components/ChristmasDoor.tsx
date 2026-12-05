// Pixel Christmas door (4 styles from the moodboard, picked by door number).
const styles = [
  { frame: "#5a3a1e", door: "#8b5a2b", top: "garland" }, // wooden door
  { frame: "#e8dcc4", door: "#b12426", top: "garland" }, // red door, stone frame
  { frame: "#6b4423", door: "#b12426", top: "snow" }, // log cabin
  { frame: "#f4ead7", door: "#1c3e35", top: "snow" }, // green door, white arch
];

export default function ChristmasDoor({ number, ajar = false }: { number: number; ajar?: boolean }) {
  const s = styles[(number - 1) % styles.length];
  return (
    <svg viewBox="0 0 24 30" className="pixelated absolute inset-0 h-full w-full" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden>
      <rect width="24" height="30" fill={s.frame} />
      <rect x="4" y="5" width="16" height="25" fill={ajar ? "#fff3c4" : s.door} />
      {ajar ? (
        <rect x="4" y="5" width="5" height="25" fill={s.door} />
      ) : (
        <>
          <rect x="6" y="20" width="5" height="8" fill="#000" opacity="0.18" />
          <rect x="13" y="20" width="5" height="8" fill="#000" opacity="0.18" />
          <rect x="8" y="8" width="8" height="8" fill="#2e7d4f" />
          <rect x="10" y="10" width="4" height="4" fill={s.door} />
          <rect x="11" y="7" width="2" height="2" fill="#b12426" />
          <rect x="17" y="19" width="1" height="1" fill="#f2c14e" />
        </>
      )}
      {s.top === "garland" ? (
        <>
          <rect x="2" y="2" width="20" height="2" fill="#2e7d4f" />
          <rect x="5" y="2" width="1" height="1" fill="#b12426" />
          <rect x="11" y="1" width="2" height="2" fill="#b12426" />
          <rect x="18" y="2" width="1" height="1" fill="#b12426" />
        </>
      ) : (
        <rect x="0" y="0" width="24" height="3" fill="#ffffff" />
      )}
      <rect x="0" y="28" width="24" height="2" fill="#ffffff" />
    </svg>
  );
}
