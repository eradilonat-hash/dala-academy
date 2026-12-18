import { Shell } from "@/ui/shell";
import { Course } from "@/ui/study";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ grade: string }>;
}) {
  const { grade } = await params;
  if (!/^(5|6|7|8|9|10|11)$/.test(grade)) notFound();
  return (
    <Shell side>
      <Course grade={Number(grade)} />
    </Shell>
  );
}
