import { withAuth } from "next-auth/middleware";

// Sends logged-out visitors to /login?callbackUrl=<page they wanted>.
// Runs before every page except the ones excluded in `matcher` below. It only
// checks that the session cookie is valid (signed with NEXTAUTH_SECRET); it
// doesn't touch the database.
export default withAuth({
  pages: { signIn: "/login" },
});

export const config = {
  matcher: [
    // Everything except:
    // - /api: routes answer 401 themselves (a redirect to an HTML login page
    //   is useless to fetch()), and /api/auth must stay reachable to log in
    // - /login and /register: logged-out visitors need them
    // - Next.js build files and public files (anything with a file extension)
    "/((?!api/|login|register|_next/static|_next/image|.*\\..*).*)",
  ],
};
