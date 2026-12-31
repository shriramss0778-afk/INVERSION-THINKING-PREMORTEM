import { HealthView } from '@/components/HealthView';

export const dynamic = 'force-dynamic';

export default async function InversionPage() {
  return <HealthView mode="inversion" />;
}
