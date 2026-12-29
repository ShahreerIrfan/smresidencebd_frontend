import { ApplicationsPage } from "@/features/dashboard/pages/ApplicationsPage";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ target?: string }>;
}) {
  const { target } = await searchParams;
  return <ApplicationsPage target={target} />;
}
