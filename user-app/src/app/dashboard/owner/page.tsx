import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function OwnerDashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "OWNER") {
    redirect("/login");
  }

  return (
    <div>
      <h1>Owner Dashboard</h1>
      <p>Welcome, {session.user?.email}</p>

      <p>
        Use the sidebar to manage your vehicles and trips.
      </p>
    </div>
  );
}
