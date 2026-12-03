import { Separator } from "@repo/ui";
import { Link } from "react-router";
import { Navigation } from "./Navigation.tsx";
import { UserMenu } from "./UserMenu.tsx";

export function Header() {
  return (
    <header className="flex h-14 items-center gap-8 border-b bg-background px-6">
      <Link to="/" className="font-heading text-lg font-bold tracking-tight">
        Federation
      </Link>
      <div className="ml-auto flex items-center gap-4">
        <Navigation />
        <Separator orientation="vertical" className="data-vertical:h-6 data-vertical:self-center" />
        <UserMenu />
      </div>
    </header>
  );
}
