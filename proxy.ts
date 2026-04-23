import { auth } from "@/lib/auth";

export const proxy = auth(() => {
  return;
});

export const config = {
  matcher: ["/instructor/:path*", "/student/:path*"],
};
