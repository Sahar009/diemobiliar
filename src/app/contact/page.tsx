import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { DemoBanner } from "@/components/homepage-sections";
import { ContactForm } from "@/components/contact-form";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact — Die Mobiliar Demo",
  description: "Get in touch with the demo support team.",
};

export default function ContactPage() {
  return (
    <>
      <DemoBanner />
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-muted/30 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Contact us</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Questions about products, the demo or anything else — we are happy to help.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4">
            <Card>
              <CardContent className="space-y-4 p-6">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 text-brand" />
                  <div>
                    <p className="font-medium">Demo headquarters</p>
                    <p className="text-sm text-muted-foreground">Musterstrasse 1, 8000 Zürich, Switzerland</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 text-brand" />
                  <div>
                    <p className="font-medium">Phone</p>
                    <p className="text-sm text-muted-foreground">+41 00 000 00 00 (demo)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 text-brand" />
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">support@demo.example.local</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 text-brand" />
                  <div>
                    <p className="font-medium">Opening hours</p>
                    <p className="text-sm text-muted-foreground">Mon–Fri 08:00–18:00, Sat 09:00–12:00</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <ContactForm />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
