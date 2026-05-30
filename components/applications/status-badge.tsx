import { Badge } from "@/components/ui/badge";
import { getPriorityColor, getStatusColor, getStatusLabel } from "@/lib/utils";

export function StatusBadge({ status }: { status: string }) {
  return <Badge className={getStatusColor(status)}>{getStatusLabel(status)}</Badge>;
}

export function PriorityBadge({ priority }: { priority: string }) {
  return <Badge className={getPriorityColor(priority)}>{priority}</Badge>;
}
