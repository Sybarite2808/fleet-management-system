import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import type { NextAuthOptions } from "next-auth";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        try {
          // DEBUG LOG: print credentials and API URL
          console.log('DEBUG authorize() credentials:', credentials);
          console.log('DEBUG API URL:', process.env.NEXT_PUBLIC_API_URL);
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });
          let data;
          try {
            data = await res.json();
          } catch {
            console.log('DEBUG authorize() failed to parse JSON');
            return null;
          }
          // DEBUG LOG: print backend response
          console.log('DEBUG authorize() backend response:', data, 'status:', res.status);
          if (!res.ok || !data.success) {
            return null;
          }
          
          // Backend returns: { success: true, data: { _id, name, email, role, accessToken, refreshToken } }
          if (data.data?.accessToken && data.data?._id) {
            return {
              id: data.data._id,
              name: data.data.name,
              email: data.data.email,
              role: data.data.role,
              accessToken: data.data.accessToken,
            };
          }
          return null;
        } catch (err) {
          console.log('DEBUG authorize() error:', err);
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24, // 1 day
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.user = {
        ...session.user,
        role: token.role,
        id: token.id as string, // Type assertion to satisfy TS
      } as typeof session.user & { role?: string; id?: string };
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
