import { Shell } from "@/ui/shell";
import { Auth } from "@/ui/auth";
export default async function Page() {
  return (
    <Shell>
      <Auth register />
    </Shell>
  );
}
