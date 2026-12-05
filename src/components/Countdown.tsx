import { Heart, Holly, Star } from "./PixelIcons";

// Cream sign with holly, like the moodboard title.
export default function Countdown({ daysLeft, title }: { daysLeft: number; title: string }) {
  const text = daysLeft === 0 ? `TODAY: ${title}` : `${daysLeft} ${daysLeft === 1 ? "DAY" : "DAYS"} UNTIL ${title}`;
  return (
    <div className="relative border-4 border-[#c9a46a] bg-cream px-8 py-3 hard-shadow">
      <Holly className="absolute -top-3 -left-3 h-8 w-8" />
      <Holly className="absolute -right-3 -bottom-3 h-8 w-8" />
      <Star className="twinkle absolute top-1 right-2 h-3 w-3" />
      <Heart className="absolute bottom-1 left-2 h-3 w-3" />
      <h1 className="font-pixel text-center text-sm leading-relaxed text-midnight uppercase">{text}</h1>
    </div>
  );
}
