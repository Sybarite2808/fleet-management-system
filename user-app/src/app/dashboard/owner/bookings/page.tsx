import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import PendingBookingsPage from "../../../../features/owner/PendingBookingsPage";

export default async function OwnerBookingsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");
  if (session.user?.role !== "OWNER") redirect("/dashboard");

  return <PendingBookingsPage session={session} />;
}
