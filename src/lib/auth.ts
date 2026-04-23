import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { Role } from "@/generated/prisma";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      authorize: async (rawCredentials) => {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
        });

        if (!user) {
          return null;
        }

        const passwordOk = await verifyPassword(
          parsed.data.password,
          user.password,
        );
        if (!passwordOk) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.sub = user.id;
        token.role = (user as { role?: Role }).role;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) {
        session.user.id = typeof token.sub === "string" ? token.sub : "";
        session.user.role =
          token.role === Role.INSTRUCTOR || token.role === Role.STUDENT
            ? token.role
            : Role.STUDENT;
      }
      return session;
    },
    authorized: async ({ auth: authData, request }) => {
      const isLoggedIn = !!authData?.user;
      const path = request.nextUrl.pathname;

      if (path.startsWith("/instructor")) {
        return isLoggedIn && authData?.user?.role === Role.INSTRUCTOR;
      }

      if (path.startsWith("/student")) {
        return isLoggedIn && authData?.user?.role === Role.STUDENT;
      }

      return true;
    },
  },
});
