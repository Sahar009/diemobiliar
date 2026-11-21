import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser, serializeUser } from "@/services/auth.service";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { DemoBanner } from "@/components/homepage-sections";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LogoutButton } from "@/components/logout-button";

export const metadata = { title: "Dashboard — Die Mobiliar Demo" };
export const instant = false;

export default async function DashboardPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const data = serializeUser(user);

  return (
    <>
      <DemoBanner />
      <SiteHeader />
      <main className="flex-1 bg-muted/30">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Welcome, {data.firstName} {data.lastName}
              </h1>
              <p className="mt-1 text-muted-foreground">{data.email}</p>
            </div>
            <LogoutButton />
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Account</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p><span className="text-muted-foreground">Status:</span> <Badge variant="secondary">{data.status}</Badge></p>
                <p><span className="text-muted-foreground">Email verified:</span> {data.emailVerifiedAt ? "Yes" : "No"}</p>
                <p><span className="text-muted-foreground">Member since:</span> {new Date(data.createdAt).toLocaleDateString()}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Roles & permissions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex flex-wrap gap-1.5">
                  {data.roles.map((r) => (
                    <Badge key={r} className="bg-brand text-brand-foreground">{r}</Badge>
                  ))}
                </div>
                <p className="text-muted-foreground">
                  {data.permissions.length} permissions granted.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
