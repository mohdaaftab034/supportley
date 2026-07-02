import { Hero }          from './_components/Hero';
import { StatsBar }      from './_components/StatsBar';
import { Problem }       from './_components/Problem';
import { Features }      from './_components/Features';
import { ChatbotShowcase } from './_components/ChatbotShowcase';
import { HowItWorks }    from './_components/HowItWorks';
import { UseCases }      from './_components/UseCases';
import { LiveDemo }      from './_components/LiveDemo';
import { Integrations }  from './_components/Integrations';
import { Testimonials }  from './_components/Testimonials';
import { Pricing }       from './_components/Pricing';
import { FAQ }           from './_components/FAQ';
import { FinalCTA }      from './_components/FinalCTA';

export default function HomePage() {
  return (
    <>
      <Hero />
      <StatsBar />
      <Problem />
      <Features />
      <ChatbotShowcase />
      <HowItWorks />
      <UseCases />
      <LiveDemo />
      <Integrations />
      <Testimonials />
      <Pricing />
      <FAQ />
      <FinalCTA />
    </>
  );
}
