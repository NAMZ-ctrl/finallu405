export {auth as proxy} from "@/auth";

export const config = {
  matcher: [
    "/admin/:path*",
    "/checkout/:path*",
    "/shipping-address/:path*",
    // add whatever routes actually need auth gating
    // deliberately NOT including /api/uploadthing
  ],
};