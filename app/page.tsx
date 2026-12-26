import { HomeGate } from "@/components/HomeGate";
import { getAllLevels } from "@/lib/levels";

export default function HomePage() {
  const levels = getAllLevels();

  return <HomeGate levels={levels} />;
}