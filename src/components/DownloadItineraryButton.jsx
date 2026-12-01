// The secondary, user-triggered handoff action: writes the trip draft to a JSON
// file in the browser. No upload, no cross-origin request, no navigation — the
// file is built and handed to the browser's own download mechanism.
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { draftFileName, draftToJson } from "@/lib/tripDraft";
import { Download } from "lucide-react";

export default function DownloadItineraryButton({ draft }) {
  const handleDownload = () => {
    try {
      const blob = new Blob([draftToJson(draft)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = draftFileName(draft);
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Revoked on the next tick so the browser has taken the blob first.
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch {
      // Nothing was uploaded and nothing was sent, so the trip is untouched —
      // say so where the traveller is already looking.
      toast({
        title: "Couldn't download the itinerary",
        description: "Your trip is unchanged. Try again in a moment."
      });
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleDownload}
      className="w-full sm:w-auto min-h-12"
    >
      <Download className="w-4 h-4 mr-2" />
      Download itinerary
    </Button>
  );
}