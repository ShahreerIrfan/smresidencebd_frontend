import { notFound } from "next/navigation";
import { TenancyDetailPage } from "@/features/admin/ops/TenancyDetailPage";

export default async function AdminTenancyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) notFound();
  return <TenancyDetailPage id={n} />;
}
