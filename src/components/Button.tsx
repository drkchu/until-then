export default function Button({
  children,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" }) {
  const style =
    variant === "primary"
      ? "bg-cranberry text-cream hard-shadow active:translate-x-1 active:translate-y-1 active:shadow-none"
      : "text-cream/70 underline";
  return (
    <button {...props} className={`w-full border-2 border-black px-4 py-3 font-semibold disabled:opacity-50 ${style}`}>
      {children}
    </button>
  );
}
