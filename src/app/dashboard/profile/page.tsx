import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Mail, CalendarDays } from "lucide-react";
import { getCurrentUser } from "@/services/auth.service";
import { listUserApplications } from "@/services/application.service";
import { ProfileForms } from "@/components/dashboard/profile-forms";
import { AvatarUploader } from "@/components/dashboard/avatar-uploader";

export const metadata = { title: "Profile" };
export const instant = false;

export default async function ProfilePage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const initials = `${user.firstName} ${user.lastName}`
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Fall back to personal details previously entered in an application
  // (stored in Application.data) so the profile form is never needlessly empty.
  const applications = await listUserApplications(user.id);
  const pick = (key: string): string | null => {
    for (const a of applications) {
      const v = (a.data as Record<string, unknown>)?.[key];
      if (typeof v === "string" && v.trim()) return v;
    }
    return null;
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Identity header */}
      <section className="doc-item relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#c01420] via-[#d92331] to-[#8f0d15] p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 flex items-center gap-5">
          <AvatarUploader userId={user.id} initials={initials} avatarUrl={user.avatarUrl} />
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold tracking-tight">
              {user.firstName} {user.lastName}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/85">
              <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {user.email}</span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" />
                Member since {new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </span>
            </p>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[2.5rem] border-white/10" />
        <div className="pointer-events-none absolute -bottom-28 right-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
      </section>

      <ProfileForms
        user={{
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          avatarUrl: user.avatarUrl,
          phone: user.phone ?? pick("phone"),
          dateOfBirth: user.dateOfBirth
            ? user.dateOfBirth.toISOString()
            : pick("dateOfBirth"),
          addressLine1: user.addressLine1 ?? pick("street"),
          addressLine2: user.addressLine2,
          postalCode: user.postalCode ?? pick("zip"),
          city: user.city ?? pick("city"),
          canton: user.canton,
          country: user.country,
          language: user.language,
          emailVerifiedAt: user.emailVerifiedAt ? user.emailVerifiedAt.toISOString() : null,
          lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
          status: user.status,
          createdAt: user.createdAt.toISOString(),
        }}
      />
    </div>
  );
}
