import { Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function LoadingOverlay({ label = "Loading", description = "Please wait while the page gets ready." }: { label?: string; description?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 px-4 backdrop-blur-sm">
      <div className="w-full max-w-sm space-y-5 rounded-lg border bg-card p-6 text-center shadow-soft">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <div className="space-y-2">
          <p className="font-semibold">{label}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="space-y-3">
          <Skeleton className="mx-auto h-3 w-48" />
          <Skeleton className="mx-auto h-3 w-64 max-w-full" />
          <Skeleton className="mx-auto h-3 w-40" />
        </div>
      </div>
    </div>
  );
}
