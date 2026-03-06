import { createClient } from "@/lib/supabase/server";
import { ThemeToggle } from "./ThemeToggle";
import { logout } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export async function Header() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const name = user?.user_metadata?.name ?? user?.email?.split("@")[0] ?? "Usuario";
  const initials = name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:px-6">
      <div className="flex items-center gap-2 md:hidden">
        <span className="font-bold text-primary">PatrimonioApp</span>
      </div>

      <div className="hidden md:flex md:items-center md:gap-2">
        <span className="text-sm text-muted-foreground">Bienvenido,</span>
        <span className="text-sm font-medium">{name}</span>
      </div>

      <div className="flex items-center gap-1">
        <ThemeToggle />

        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
          {initials}
        </div>

        <form action={logout}>
          <Button variant="ghost" size="icon" type="submit" aria-label="Cerrar sesión">
            <LogOut className="h-5 w-5" />
          </Button>
        </form>
      </div>
    </header>
  );
}
