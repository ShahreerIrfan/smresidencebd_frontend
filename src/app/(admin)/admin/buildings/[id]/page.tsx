import { notFound } from "next/navigation";
import { BuildingDetailPage } from "@/features/admin/BuildingDetailPage";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n < 1) notFound();
  return <BuildingDetailPage id={n} />;
}
