import { HealthView } from '@/components/HealthView';

export const dynamic = 'force-dynamic';

export default async function DoctorPage() {
  return <HealthView mode="premortem" />;
}
