import { Shell } from "@/ui/shell";
import { Profile } from "@/ui/auth";
export default async function Page() {
  return (
    <Shell side>
      <Profile />
    </Shell>
  );
}
