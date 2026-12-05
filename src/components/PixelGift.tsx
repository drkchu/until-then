// A 16x16 present drawn cell by cell (from Dishaa's Magic Patterns export).
const PALETTE = {
  crimson: { box: "#B12426", shade: "#7E1517", ribbon: "#F4EAD7" },
  pine: { box: "#1C3E35", shade: "#0A241C", ribbon: "#B12426" },
  cream: { box: "#F4EAD7", shade: "#CDBF9F", ribbon: "#B12426" },
};

export type GiftColor = keyof typeof PALETTE;
export const giftColors: GiftColor[] = ["crimson", "pine", "cream"];

const SPRITE = [
  "................",
  "....rr....rr....",
  "...rwrr..rrwr...",
  "...r..rrrr..r...",
  "....rr.rr.rr....",
  ".kkkkkkrrkkkkkk.",
  ".kbbbbbrrbbbbbk.",
  ".kwbbbbrrbbbbbk.",
  ".kkkkkkrrkkkkkk.",
  "..kbbbbrrbbbbk..",
  "..kbbbbrrbbbbk..",
  "..rrrrrrrrrrrr..",
  "..kbbbbrrbbbsk..",
  "..kbbbbrrbbbsk..",
  "..kssssrrssssk..",
  "..kkkkkkkkkkkk..",
];

export default function PixelGift({ color }: { color: GiftColor }) {
  const p = PALETTE[color];
  const fills: Record<string, string> = { k: "#0A241C", b: p.box, s: p.shade, r: p.ribbon, w: "#FFFFFF" };
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="block h-auto w-full" aria-hidden>
      {SPRITE.flatMap((row, y) =>
        row.split("").map((c, x) =>
          fills[c] ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fills[c]} /> : null,
        ),
      )}
    </svg>
  );
}
