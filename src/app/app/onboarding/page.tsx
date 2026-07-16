import { PageHeader } from "@/components/console/widgets";
import { OnboardingFlow } from "@/components/console/OnboardingFlow";
import { requireSession } from "@/lib/server/auth";

export default function OnboardingPage() {
  const MERCHANT_ID = requireSession().mid;
  return (
    <>
      <PageHeader title="Onboarding" subtitle="Markanı bağla, widget'ını 4 adımda yayına al." />
      <OnboardingFlow merchantId={MERCHANT_ID} />
    </>
  );
}
