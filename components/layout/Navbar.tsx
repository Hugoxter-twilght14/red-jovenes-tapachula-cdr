import Link from "next/link";
import { UserMenu } from "@/components/layout/UserMenu";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="font-bold tracking-tight">
          RED <span className="text-purple-600">Jóvenes</span>
        </Link>
        <UserMenu />
      </div>
    </header>
  );
}