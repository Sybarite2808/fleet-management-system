import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import OwnerTripsPage from "@/features/owner/OwnerTripsPage";

export default async function OwnerTripsRoute() {
  const session = await getServerSession(authOptions);
  return <OwnerTripsPage session={session} />;
}
