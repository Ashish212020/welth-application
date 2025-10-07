import { clerkMiddleware } from '@clerk/nextjs/server';

export default clerkMiddleware({
  // The landing page should be accessible to everyone, logged in or not.
  publicRoutes: ['/'],
});

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
};