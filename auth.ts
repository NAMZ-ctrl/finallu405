import NextAuth from "next-auth";
import { prisma } from "@/db/db";
import Credentials from "next-auth/providers/credentials";
import { compareSync } from "bcrypt-ts-edge";

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: {
    signIn: "/sign-in",
    error: "/sign-in",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  providers: [
    Credentials({
      credentials: {
        email: { type: "email" },
        password: { type: "password" },
      },
      async authorize(credentials) {
        if (!credentials) return null;

        const user = await prisma.user.findFirst({
          where: { email: credentials.email as string },
        });

        if (user && user.password) {
          const isMatch = compareSync(
            credentials.password as string,
            user.password,
          );
          if (isMatch) {
            return {
              id: user.id,
              name: user.name,
              email: user.email,
              role: user.role,
            };
          }
        }
        return null;
      },
    }),
  ],
  callbacks: {
    async session({ session, token, trigger }: any) {
      session.user.id = token.sub;
      session.user.role = token.role;
      session.user.name = token.name;
      if (trigger === "update") {
        session.user.name = token.name;
      }
      return session;
    },

    async jwt({ token, user, trigger }: any) {
      if (user) {
        token.id = user.id;
        token.role = user.role;

        if (user.name === "NO_NAME") {
          token.name = user.email!.split("@")[0];
          await prisma.user.update({
            where: { id: user.id },
            data: { name: token.name },
          });
        }

        if (trigger === "signIn" || trigger === "signUp") {
          // fixed typo: was "sessionCaryId", now correctly reads "sessionCartId"
          const { cookies } = await import("next/headers");
          const cookiesObject = await cookies();
          const sessionCartId = cookiesObject.get("sessionCartId")?.value;

          if (sessionCartId) {
            const sessionCart = await prisma.cart.findFirst({
              where: { sessionCartId },
            });

            if (sessionCart) {
              // delete the user's existing cart, if any
              await prisma.cart.deleteMany({
                where: { userId: user.id },
              });

              // assign the guest cart to the now-signed-in user
              await prisma.cart.update({
                where: { id: sessionCart.id },
                data: { userId: user.id },
              });
            }
          }
        }
      }
      return token;
    },

    // FIX: destructure `auth` from the callback params (NextAuth injects a
    // request-scoped auth check here) instead of relying on the outer
    // imported `auth` export, which is a function reference and is always
    // truthy — meaning `!auth` was always false and this never blocked
    // unauthenticated users from protected routes.
    authorized({ request, auth }: any) {
      const protectedPaths = [
        /\/checkout/,
        /\/admin/,
        /\/user\/(.*)/,
        /\/order\/(.*)/,
      ];

      const { pathname } = request.nextUrl;

      if (!auth && protectedPaths.some((p) => p.test(pathname))) return false;
      return true;
    },
  },
});