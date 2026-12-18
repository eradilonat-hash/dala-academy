import { Shell } from "@/ui/shell";
import { Game } from "@/ui/game";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Shell side>
      <Game id={id} />
    </Shell>
  );
}
