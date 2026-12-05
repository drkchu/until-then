import { Suspense } from "react";
import SendMemory from "./SendMemory";

export default function CalendarPage() {
  return (
    <Suspense>
      <SendMemory />
    </Suspense>
  );
}
