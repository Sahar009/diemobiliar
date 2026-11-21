import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  DemoBanner, Hero, CategoryGrid, FeaturedProducts, WhyChooseUs,
  ClaimsCta, Services, ArticlesSection, FaqSection,
} from "@/components/homepage-sections";
import { OnlineServices } from "@/components/online-services";
import { DiscoverOffers } from "@/components/discover-offers";
import { GuideSection } from "@/components/guide-section";

export default function HomePage() {
  return (
    <>
      <DemoBanner />
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <OnlineServices />
        <DiscoverOffers />
        <GuideSection />
        <CategoryGrid />
        <FeaturedProducts />
        <WhyChooseUs />
        <ClaimsCta />
        <Services />
        <ArticlesSection />
        <FaqSection />
      </main>
      <SiteFooter />
    </>
  );
}
