import { GeistSans } from "geist/font/sans"; // 1. Import Geist Sans
import "./globals.css";
import Header from "@/components/Header";
import { Toaster } from "@/components/ui/sonner";
import { ClerkProvider } from '@clerk/nextjs';

// 2. Remove the old 'Inter' font setup

export const metadata = {
  title: "Wealth",
  description: "One-stop finance platform",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning={true}>
        {/* 3. Apply the Geist Sans class to the body */}
        <body className={GeistSans.className}>
          <Header />
          <main className="pt-20"> {/* Removed min-h-screen to let content define height */}
            {children}
          </main>
          <footer className="py-8 border-t">
            <div className="container mx-auto px-4 text-center text-gray-500">
              <p>Made with ❤️ by a Ashish.</p>
            </div>
          </footer>
          <Toaster richColors />
        </body>
      </html>
    </ClerkProvider>
  );
}
