import { DashboardSkeleton } from "@/components/studio/dashboard/dashboard-skeleton";

// Next.js wraps the dashboard in <Suspense fallback={<DashboardLoading />}>.
// The skeleton is part of what Next.js prefetches for the dashboard, so it
// shows at once when Any comes back from another section.
export default function DashboardLoading() {
  return <DashboardSkeleton />;
}
