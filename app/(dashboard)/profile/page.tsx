import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/profile/ProfileForm";

const AVATAR_COLORS = [
  "bg-violet-500",
  "bg-blue-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-cyan-500",
  "bg-indigo-500",
  "bg-teal-500",
];

function getAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name: string | undefined, email: string): string {
  if (name?.trim()) {
    const parts = name.trim().split(" ").filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

export default async function ProfilePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const name: string = user.user_metadata?.name ?? "";
  const email: string = user.email ?? "";
  const createdAt = new Date(user.created_at);

  const memberSince = createdAt.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const initials = getInitials(name, email);
  const avatarColor = getAvatarColor(user.id);

  const adminEmail = process.env.ADMIN_EMAIL;
  const isAdmin = !!adminEmail && email === adminEmail;

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Perfil</h1>
      <ProfileForm
        name={name}
        email={email}
        plan="PREMIUM"
        memberSince={memberSince}
        initials={initials}
        avatarColor={avatarColor}
        isAdmin={isAdmin}
      />
    </div>
  );
}
