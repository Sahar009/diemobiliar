import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { DemoBanner } from "@/components/homepage-sections";
import { RegisterForm } from "@/components/register-form";

export const metadata: Metadata = { title: "Register — Die Mobiliar Demo" };

export default function RegisterPage() {
  return (
    <>
      <DemoBanner />
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center bg-muted/30 px-4 py-16">
        <div className="w-full max-w-md">
          <RegisterForm />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
