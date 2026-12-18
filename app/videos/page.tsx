import { Shell } from "@/ui/shell";
import { Videos } from "@/ui/sections";
export default async function Page() {
  return (
    <Shell side>
      <h1>Бейнесабақтар</h1>
      <Videos />
    </Shell>
  );
}
