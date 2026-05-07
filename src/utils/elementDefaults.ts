import type { ElementType, GardenElement } from '../types/garden';
import { ELEMENT_DEF_MAP } from '../constants/elements';

export function createGardenElement(type: ElementType, x = 1, y = 1): GardenElement {
  const def = ELEMENT_DEF_MAP.get(type)!;
  return {
    id: crypto.randomUUID(),
    type,
    label: def.label,
    x,
    y,
    width: def.defaultWidth,
    depth: def.defaultDepth,
    height3d: def.height3d,
    rotation: 0,
    colorOverride: null,
  };
}
