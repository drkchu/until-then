type Props = {
  imageUrl?: string;
  videoUrl?: string;
  line: string;
  fromName: string;
  sentAt: string;
  onClose: () => void;
};

export default function DoorView({ imageUrl, videoUrl, line, fromName, sentAt, onClose }: Props) {
  const date = new Date(sentAt).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return (
    <div className="fixed inset-0 z-20 flex justify-center bg-night">
      <div className="door-open flex w-full max-w-[480px] flex-col overflow-y-auto">
        {videoUrl ? (
          <video
            src={videoUrl}
            autoPlay
            muted
            loop
            playsInline
            onClick={(e) => (e.currentTarget.muted = !e.currentTarget.muted)}
            className="pixelated aspect-[3/4] w-full object-cover"
          />
        ) : imageUrl ? (
          <img src={imageUrl} alt={line} className="pixelated aspect-[3/4] w-full object-cover" />
        ) : (
          <div className="aspect-[3/4] w-full bg-evergreen" />
        )}
        <div className="flex flex-1 flex-col gap-2 p-5">
          <p className="text-lg">&ldquo;{line}&rdquo;</p>
          <p className="text-sm text-cream/70">
            From {fromName} · {date}
          </p>
          <div className="mt-auto">
            <button onClick={onClose} className="w-full border-2 border-cream py-3">
              Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
