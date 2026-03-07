"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CreditCard, BarChart2, Users, User, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const navItems = [
  { href: "/overview", label: "Inicio", icon: Home },
  { href: "/transactions", label: "Movimientos", icon: CreditCard },
  { href: "/patrimony", label: "Tenencias", icon: BarChart2 },
  { href: "/groups", label: "Grupos", icon: Users },
  { href: "/profile", label: "Perfil", icon: User },
  { href: "/settings", label: "Ajustes", icon: SlidersHorizontal },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 hidden h-full w-64 flex-col border-r bg-background md:flex">
      <div className="flex h-14 items-center border-b px-6">
        <span className="text-lg font-bold text-primary">Finan</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <Icon className={cn("h-5 w-5 shrink-0", isActive && "stroke-[2.5]")} />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
