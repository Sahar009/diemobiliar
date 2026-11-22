import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Settings2 } from "lucide-react";
import { getCurrentUser } from "@/services/auth.service";
import { SettingsForms } from "@/components/dashboard/settings-forms";

export const metadata = { title: "Settings" };
export const instant = false;

export default async function SettingsPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Settings2 className="h-6 w-6 text-[#c01420]" /> Account settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Preferences and account security. Your personal details live under{" "}
          <a href="/dashboard/profile" className="font-medium text-[#c01420] hover:underline">Profile</a>.
        </p>
      </div>
      <SettingsForms language={user.language} />
    </div>
  );
}
