import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Button } from "./ui/button";
import { checkUser } from "@/lib/checkUser";
import { LayoutDashboard } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle"; // 1. Import the new toggle button

const Header = async () => {
  await checkUser();

  return (
    <header className="fixed top-0 left-0 w-full bg-background/80 backdrop-blur-md z-50 border-b">
      <nav className="container mx-auto px-4 py-2 flex items-center justify-between">
        <Link href="/">
          <h1 className="text-2xl font-bold text-primary">Wealth.</h1>
        </Link>
        <div>
          <SignedOut>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link href="/sign-in">
                <Button>Sign In</Button>
              </Link>
            </div>
          </SignedOut>
          <SignedIn>
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="outline">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
              <ThemeToggle /> {/* 2. Add the toggle button here */}
              <UserButton afterSignOutUrl="/" />
            </div>
          </SignedIn>
        </div>
      </nav>
    </header>
  );
};

export default Header;
