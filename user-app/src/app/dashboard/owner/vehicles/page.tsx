import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import VehiclesPage from "@/features/owner/VehiclesPage"; // Make sure the path matches the actual file location and extension

export default async function OwnerVehiclesRoute() {
  const session = await getServerSession(authOptions);
  return <VehiclesPage session={session} />;
}
