import NextAuth from "next-auth";
// TODO: Ensure the correct path to 'authOptions' is used below.
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
