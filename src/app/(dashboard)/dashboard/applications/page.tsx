import { ApplicationsPage } from "@/features/dashboard/pages/ApplicationsPage";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>;
}) {
  const { room } = await searchParams;
  const roomId = room && /^\d+$/.test(room) ? Number(room) : undefined;
  return <ApplicationsPage roomId={roomId} />;
}
