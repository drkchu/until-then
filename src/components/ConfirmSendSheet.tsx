import Button from "./Button";
import Sheet from "./Sheet";

type Props = {
  line: string;
  photoPreviewUrl: string;
  onConfirm: () => void;
  onCancel: () => void;
  submitting?: boolean;
  error?: string;
};

export default function ConfirmSendSheet({ line, photoPreviewUrl, onConfirm, onCancel, submitting, error }: Props) {
  return (
    <Sheet onClose={onCancel}>
      <div className="flex flex-col gap-3">
        <h2 className="font-pixel text-sm">SEND THIS MEMORY?</h2>
        <img src={photoPreviewUrl} alt="" className="max-h-64 w-full border-2 border-black object-cover" />
        <p className="italic">&ldquo;{line}&rdquo;</p>
        {error && <p className="text-sm text-cranberry">{error}</p>}
        <Button onClick={onConfirm} disabled={submitting}>
          {submitting ? "Sending..." : "Send it"}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Back
        </Button>
      </div>
    </Sheet>
  );
}
