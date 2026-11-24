import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/services/auth.service";
import { listUserApplications } from "@/services/application.service";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ApplicationActions } from "@/components/dashboard/application-actions";

export const metadata = { title: "My applications" };
export const instant = false;

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  DRAFT: "outline",
  SUBMITTED: "default",
  IN_REVIEW: "default",
  INFORMATION_REQUESTED: "secondary",
  APPROVED: "secondary",
  ISSUED: "secondary",
  REJECTED: "destructive",
  CANCELLED: "outline",
};

export default async function ApplicationsPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const applications = await listUserApplications(user.id);

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My applications</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Insurance applications created from your quotes. Submit a draft to start the review.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link href="/dashboard/quotes" className={buttonVariants({ variant: "outline", size: "sm" })}>
            My quotes
          </Link>
          <Link href="/apply" className={buttonVariants({ size: "sm" }) + " bg-brand hover:bg-brand/90"}>
            New application
          </Link>
        </div>
      </div>

      {applications.length === 0 ? (
        <Card className="mt-8">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No applications yet.</p>
            <Link href="/apply" className="mt-2 inline-block text-sm font-medium text-brand hover:underline">
              Start a new application →
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-6 space-y-4">
          {applications.map((a) => {
            const annual = (a.data as { annualPremium?: unknown } | null)?.annualPremium;
            const premium = annual != null ? Number(annual) : null;
            const type = (a.data as { type?: string } | null)?.type;
            const title = a.product?.name ?? (type === "BENEFICIARY_CLAIM" ? "Beneficiary claim" : type === "ESTATE_CLAIM" ? "Estate / inheritance claim" : "Application");
            const subtitle = a.product?.category.name ?? (type ? "Claim" : "");
            return (
              <Card key={a.id} className="relative transition-shadow hover:shadow-md">
                <Link
                  href={`/dashboard/applications/${a.id}`}
                  aria-label={`View application ${a.reference}`}
                  className="absolute inset-0 z-0 rounded-xl"
                />
                <CardContent className="pointer-events-none relative flex flex-wrap items-center justify-between gap-4 py-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{title}</p>
                      <Badge variant={statusVariant[a.status] ?? "outline"}>{a.status.replaceAll("_", " ")}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {a.reference}{subtitle ? ` · ${subtitle}` : ""}
                      {a.quote ? ` · quote ${a.quote.reference}` : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Created {new Date(a.createdAt).toLocaleDateString()}
                      {a.submittedAt ? ` · submitted ${new Date(a.submittedAt).toLocaleDateString()}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-6">
                    {premium != null && (
                      <div className="text-right">
                        <p className="text-xl font-bold">CHF {premium.toFixed(2)}<span className="text-sm font-normal text-muted-foreground">/yr</span></p>
                      </div>
                    )}
                    <span className="pointer-events-auto">
                      <ApplicationActions applicationId={a.id} status={a.status} />
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
