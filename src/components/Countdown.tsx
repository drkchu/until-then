export default function Countdown({ daysLeft, title }: { daysLeft: number; title: string }) {
  const text = daysLeft === 0 ? `TODAY: ${title}` : `${daysLeft} ${daysLeft === 1 ? "DAY" : "DAYS"} UNTIL ${title}`;
  return <h1 className="font-pixel text-center text-lg leading-relaxed text-gold uppercase">{text}</h1>;
}
