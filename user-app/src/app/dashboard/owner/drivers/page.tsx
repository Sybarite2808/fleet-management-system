import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import DriversPage from "@/features/owner/DriversPage";

export default async function OwnerDriversRoute() {
  const session = await getServerSession(authOptions);
  return <DriversPage session={session} />;
}
