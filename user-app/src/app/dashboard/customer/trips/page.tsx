import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import CustomerTripsPage from "../../../../features/customer/CustomerTripsPage";

export default async function CustomerTripsRoute() {
  const session = await getServerSession(authOptions);
  return <CustomerTripsPage session={session} />;
}
