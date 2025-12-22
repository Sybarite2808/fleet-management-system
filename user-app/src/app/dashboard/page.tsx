import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function DashboardRedirectPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const role = (session.user as any).role;

  if (role === "OWNER") redirect("/dashboard/owner");
  if (role === "DRIVER") redirect("/dashboard/driver");
  if (role === "CUSTOMER") redirect("/dashboard/customer");

  redirect("/login");
}
