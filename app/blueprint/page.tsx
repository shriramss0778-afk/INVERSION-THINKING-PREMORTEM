import { HealthView } from '@/app/doctor/page';

export const dynamic = 'force-dynamic';

export default async function InversionPage() {
  return <HealthView mode="inversion" />;
}
