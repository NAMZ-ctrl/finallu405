import NextAuth from "next-auth";
import { prisma } from "@/db/db";
import Credentials from "next-auth/providers/credentials";
import { compareSync } from "bcrypt-ts-edge";

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: {
    signIn: "/authorized/login", // shopper-facing sign-in no longer needed — this is now admin-only
    error: "/authorized/login",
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

        // NOTE: this cart-merge logic no longer applies to regular shoppers
        // (they never sign in), but is left intact in case an admin account
        // ever ends up with an associated cart for testing purposes.
        if (trigger === "signIn" || trigger === "signUp") {
          const { cookies } = await import("next/headers");
          const cookiesObject = await cookies();
          const sessionCartId = cookiesObject.get("sessionCartId")?.value;

          if (sessionCartId) {
            const sessionCart = await prisma.cart.findFirst({
              where: { sessionCartId },
            });

            if (sessionCart) {
              await prisma.cart.deleteMany({
                where: { userId: user.id },
              });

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

    // Only /admin needs a session now. Checkout, cart, and order tracking
    // are all guest-accessible under the new model — order access is
    // controlled separately via the accessToken on the order itself,
    // not via NextAuth sessions.
    authorized({ request, auth }: any) {
      const protectedPaths = [/\/admin/];

      const { pathname } = request.nextUrl;

      if (!auth && protectedPaths.some((p) => p.test(pathname))) return false;
      return true;
    },
  },
});