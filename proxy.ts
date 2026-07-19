export { auth as proxy } from "@/auth";

export const config = {
  matcher: [
    "/admin/:path*",
    // checkout, shipping-address, cart, and order routes are now guest-accessible —
    // deliberately NOT gated here. Order access is controlled via accessToken instead.
    // Also deliberately NOT including /api/uploadthing.
  ],
};