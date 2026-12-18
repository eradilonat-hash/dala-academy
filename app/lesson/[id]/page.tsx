import { Shell } from "@/ui/shell";
import { LessonPage } from "@/ui/lesson";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Shell>
      <LessonPage id={id} />
    </Shell>
  );
}
