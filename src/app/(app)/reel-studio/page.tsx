import { redirect } from "next/navigation";

/** "Reel Studio" lives inside Video Studio — keep this URL working too. */
export default function ReelStudioPage() {
  redirect("/video-studio");
}
