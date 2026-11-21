import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { DemoBanner } from "@/components/homepage-sections";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Sign in — Die Mobiliar Demo" };

export default function LoginPage() {
  return (
    <>
      <DemoBanner />
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center bg-muted/30 px-4 py-16">
        <div className="w-full max-w-md">
          <LoginForm />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
