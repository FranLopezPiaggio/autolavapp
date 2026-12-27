import { AdminDashboard, type AdminDashboardData } from '@/components/modules/admin/AdminDashboard';
import { getAdminDayData } from '@/modules/analytics/use-cases';
import { createDrizzleAnalyticsRepo } from '@/modules/analytics/repo.drizzle';

function todayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string }>;
}) {
  const { day } = await searchParams;
  const data = await getAdminDayData(createDrizzleAnalyticsRepo(), { day: day ?? todayKey() });

  const dto: AdminDashboardData = {
    ...data,
    agenda: data.agenda.map((item) => ({
      ...item,
      startsAt: item.startsAt.toISOString(),
      endsAt: item.endsAt.toISOString(),
    })),
    messages: data.messages.map((message) => ({
      ...message,
      createdAt: message.createdAt.toISOString(),
    })),
  };

  return <AdminDashboard data={dto} />;
}
