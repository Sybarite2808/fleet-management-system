import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "../api/auth/[...nextauth]/route";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const role = session?.user?.role;

  if (role === "OWNER") return redirect("/dashboard/owner");
  if (role === "DRIVER") return redirect("/dashboard/driver");
  if (role === "CUSTOMER") return redirect("/dashboard/customer");

  // If not authenticated or unknown role
  return redirect("/login");
}
