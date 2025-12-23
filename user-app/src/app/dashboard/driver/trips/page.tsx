import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import DriverTripsPage from "@/features/driver/DriverTripsPage";

export default async function DriverTripsRoute() {
  const session = await getServerSession(authOptions);
  return <DriverTripsPage session={session} />;
}
