import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/services/auth.service";
import { listUserQuotes } from "@/services/quote-engine.service";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { QuoteActions } from "@/components/dashboard/quote-actions";

export const metadata = { title: "My quotes" };
export const instant = false;

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  ACTIVE: "default",
  CONVERTED: "secondary",
  EXPIRED: "outline",
  CANCELLED: "outline",
};

export default async function QuotesPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const quotes = await listUserQuotes(user.id);

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My quotes</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Saved premium calculations. Quotes expire 30 days after creation.
          </p>
        </div>
        <Link href="/insurance-finder" className={buttonVariants({ variant: "outline", size: "sm" })}>
          New quote
        </Link>
      </div>

      {quotes.length === 0 ? (
        <Card className="mt-8">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No saved quotes yet.</p>
            <Link href="/insurance-finder" className="mt-2 inline-block text-sm font-medium text-brand hover:underline">
              Calculate your first premium →
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-6 space-y-4">
          {quotes.map((q) => (
            <Card key={q.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{q.product.name}</p>
                    <Badge variant={statusVariant[q.status] ?? "outline"}>{q.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {q.reference} · {q.product.category.name}
                    {q.plan ? ` · ${q.plan.name}` : ""}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Created {new Date(q.createdAt).toLocaleDateString()} ·
                    expires {new Date(q.expiresAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-xl font-bold">CHF {Number(q.annualPremium).toFixed(2)}<span className="text-sm font-normal text-muted-foreground">/yr</span></p>
                    <p className="text-xs text-muted-foreground">CHF {Number(q.monthlyPremium).toFixed(2)}/mo</p>
                  </div>
                  <QuoteActions quoteId={q.id} status={q.status} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
