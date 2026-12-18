import { Shell } from "@/ui/shell";
import { MapView } from "@/ui/mapview";
export default async function Page() {
  return (
    <Shell side>
      <h1>Уақытқа саяхат</h1>
      <MapView />
    </Shell>
  );
}
