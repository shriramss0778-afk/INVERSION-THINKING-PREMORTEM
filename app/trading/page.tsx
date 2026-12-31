import { Slab, SlabTitle } from '@/components/slab';
import { RisksHeatMap } from '@/components/RisksHeatMap';

export const dynamic = 'force-dynamic';

export default function RisksPage() {
  return (
    <Slab>
      <SlabTitle eyebrow="risks & heat map" title="Risks & 5×5 Heat Map" />
      <RisksHeatMap />
    </Slab>
  );
}
