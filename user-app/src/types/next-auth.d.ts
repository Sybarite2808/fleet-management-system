import NextAuth, { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    user?: {
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role?: "OWNER" | "DRIVER" | "CUSTOMER";
    };
  }
  interface User extends DefaultUser {
    accessToken?: string;
    role?: "OWNER" | "DRIVER" | "CUSTOMER";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    role?: "OWNER" | "DRIVER" | "CUSTOMER";
  }
}
