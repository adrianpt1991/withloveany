import { UsersSkeleton } from "@/components/studio/users/users-skeleton";

// Next.js wraps the page in <Suspense fallback={<UsersLoading />}>, as the
// list of articles: the skeleton shows at once when an admin opens Usuarios.
export default function UsersLoading() {
  return <UsersSkeleton />;
}
