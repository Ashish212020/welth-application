// app/(main)/transaction/create/_components/ReceiptScanner.jsx
'use client';

import { useRef, useTransition } from "react";
import { scanReceipt } from "@/actions/transaction";
import { Button } from "@/components/ui/button";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const ReceiptScanner = ({ onScanComplete }) => {
  const fileInputRef = useRef(null);
  const [isPending, startTransition] = useTransition();

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Client-side validation for file size (e.g., 5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB.");
      return;
    }

    const formData = new FormData();
    formData.append("receipt", file);

    startTransition(async () => {
      const result = await scanReceipt(formData);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Receipt scanned successfully!");
        onScanComplete(result.data);
      }
    });
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      <Button
        type="button" // Important: type="button" to prevent form submission
        className="w-full"
        onClick={handleClick}
        disabled={isPending}
      >
        {isPending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Camera className="mr-2 h-4 w-4" />
        )}
        {isPending ? "Scanning..." : "Scan Receipt with AI"}
      </Button>
    </div>
  );
};