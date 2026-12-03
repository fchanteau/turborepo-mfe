import { Button, Tabs, TabsList, TabsTrigger } from "@repo/ui";
import { Bell } from "lucide-react";
import { matchPath, NavLink, useLocation } from "react-router";
import { navItems } from "../navigation.ts";

/** Horizontal top-level navigation displayed in the header. */
export function Navigation() {
  const { pathname } = useLocation();
  // The active tab follows the URL; `null` means no tab is selected (e.g. 404 page).
  const activeItem = navItems.find((item) =>
    matchPath({ path: item.to, end: item.to === "/" }, pathname),
  );

  return (
    <nav aria-label="Main" className="flex items-center gap-2">
      <Tabs value={activeItem?.to ?? null}>
        <TabsList variant="line" className="group-data-horizontal/tabs:h-auto">
          {navItems.map((item) => (
            <TabsTrigger
              key={item.to}
              value={item.to}
              nativeButton={false}
              render={<NavLink to={item.to} end={item.to === "/"} />}
              className="px-3 py-2 after:bg-destructive data-active:text-destructive!"
            >
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <Button type="button" variant="ghost" size="icon" aria-label="Notifications">
        <Bell />
      </Button>
    </nav>
  );
}
