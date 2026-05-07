import { useMemo } from 'react';
import { useGardenStore } from '../store/useGardenStore';
import { getSunLightPosition } from '../utils/sunPosition';

export function useSunPosition() {
  const sunConfig = useGardenStore((s) => s.sunConfig);
  const location = useGardenStore((s) => s.project?.location);

  return useMemo(() => {
    const lat = location?.lat ?? 52.37;
    const lng = location?.lng ?? 4.9;
    const dateTime = new Date(`${sunConfig.date}T${sunConfig.time}`);
    return getSunLightPosition(lat, lng, dateTime);
  }, [sunConfig, location]);
}
