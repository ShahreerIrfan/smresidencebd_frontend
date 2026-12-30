import { notFound } from "next/navigation";
import { MealSheetPage } from "@/features/admin/ops/MealSheetPage";

export default async function AdminMealSheetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) notFound();
  return <MealSheetPage id={n} />;
}
