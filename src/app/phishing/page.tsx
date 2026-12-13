import PageShell from "@/components/site/PageShell";
import PhishingClient from "@/components/site/PhishingClient";

export const metadata = { title: "釣魚信判讀 · VINS_OS" };

export default function PhishingPage() {
  return (
    <PageShell title="釣魚信判讀" intro="八封信,有真有假。看寄件網域、連結實際指向哪裡,再做判斷。">
      <PhishingClient />
    </PageShell>
  );
}
