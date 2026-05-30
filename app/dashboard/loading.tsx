import { LoadingOverlay } from "@/components/layout/loading-overlay";

export default function DashboardLoading() {
  return <LoadingOverlay label="Loading dashboard" description="Getting your applications, deadlines, and activity ready." />;
}
