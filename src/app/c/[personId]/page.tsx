import { Suspense } from "react";
import BoardPage from "./BoardPage";

export default function CalendarPage() {
  return (
    <Suspense>
      <BoardPage />
    </Suspense>
  );
}
