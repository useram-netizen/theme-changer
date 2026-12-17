import TypingHero from "@/components/typing-hero";
import BrandMarquee from "@/components/brand-marquee";
import ImpactMetrics from "@/components/impact-metrics";
import MeetFounder from "@/components/meet-founder";
import PortfolioProjects from "@/components/portfolio-projects";
import TechStack from "@/components/tech-stack";
import AutomationWorkflow from "@/components/automation-workflow";
import Testimonials from "@/components/testimonials";
import CtaSection from "@/components/cta-section";
import Footer from "@/components/footer";

export default function Home() {
  return (
    <>
      <TypingHero />
      <BrandMarquee />
      <ImpactMetrics />
      {/* <MeetFounder /> */}
      <PortfolioProjects />
      <TechStack />
      <AutomationWorkflow />
      <Testimonials />
      <CtaSection />
      <Footer />
    </>
  );
}
