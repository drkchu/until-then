import PainterLoading from "./PainterLoading";

type Props = {
  partnerName: string;
  painting: number; // memories I sent that are still painting
  ready: boolean; // one I'm watching just finished
  onView: () => void;
  onDismiss: () => void;
};

export default function PaintingBanner({ partnerName, painting, ready, onView, onDismiss }: Props) {
  if (!painting && !ready) return null;
  return (
    <div className="sticky top-0 z-10 flex items-center gap-3 border-b-2 border-black bg-evergreen px-4 py-2 text-sm">
      {ready ? (
        <>
          <span className="flex-1">Your memory for {partnerName} is ready.</span>
          <button onClick={onView} className="border-2 border-black bg-cranberry px-3 py-1 font-semibold hard-shadow">
            View
          </button>
          <button onClick={onDismiss} aria-label="Dismiss" className="px-1 text-cream/70">
            ✕
          </button>
        </>
      ) : (
        <>
          <PainterLoading compact />
          <span className="flex-1">
            Painting {painting === 1 ? "your memory" : `${painting} memories`} for {partnerName}...
          </span>
        </>
      )}
    </div>
  );
}
