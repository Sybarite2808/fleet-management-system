import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import BookTripPage from "@/features/customer/BookTripPage";

export default async function CustomerBookRoute() {
  const session = await getServerSession(authOptions);
  return <BookTripPage session={session} />;
}
