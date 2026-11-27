import { PortalHero } from "@/components/PortalHero";
import { SystemsSection } from "@/components/SystemsSection";
import { ThesisSection } from "@/components/ThesisSection";
import { OperationalLog } from "@/components/OperationalLog";
import { InterfaceSection } from "@/components/InterfaceSection";

export default function HomePage() {
  return (
    <>
      <PortalHero />
      <SystemsSection />
      <ThesisSection />
      <OperationalLog />
      <InterfaceSection />
    </>
  );
}
