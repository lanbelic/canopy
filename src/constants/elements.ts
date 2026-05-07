import type { ElementType, ElementCategory } from '../types/garden';

export interface ElementDef {
  type: ElementType;
  label: string;
  category: ElementCategory;
  defaultWidth: number;   // meters
  defaultDepth: number;   // meters
  height3d: number;       // meters
  color: string;          // hex
  icon: string;           // emoji for palette
  shape: 'rect' | 'circle' | 'polygon';
}

export const ELEMENT_DEFS: ElementDef[] = [
  // Surfaces
  { type: 'grass',        label: 'Grass',           category: 'surfaces',   defaultWidth: 5.0, defaultDepth: 5.0, height3d: 0.05, color: '#5a8a3c', icon: '🌿', shape: 'rect' },
  { type: 'pavers',       label: 'Pavers',          category: 'surfaces',   defaultWidth: 2.0, defaultDepth: 1.0, height3d: 0.05, color: '#b0a090', icon: '⬜', shape: 'rect' },
  { type: 'gravel',       label: 'Gravel',          category: 'surfaces',   defaultWidth: 2.0, defaultDepth: 2.0, height3d: 0.03, color: '#c8b89a', icon: '⬜', shape: 'rect' },
  { type: 'decking',      label: 'Decking',         category: 'surfaces',   defaultWidth: 3.0, defaultDepth: 3.0, height3d: 0.15, color: '#9c7a50', icon: '🟫', shape: 'rect' },
  { type: 'soil',         label: 'Bare Soil',       category: 'surfaces',   defaultWidth: 2.0, defaultDepth: 2.0, height3d: 0.02, color: '#6b4226', icon: '🟤', shape: 'rect' },
  { type: 'mulch',        label: 'Mulch',           category: 'surfaces',   defaultWidth: 2.0, defaultDepth: 2.0, height3d: 0.05, color: '#7a5c3a', icon: '🟤', shape: 'rect' },
  { type: 'concrete',     label: 'Concrete',        category: 'surfaces',   defaultWidth: 3.0, defaultDepth: 2.0, height3d: 0.05, color: '#c0bdb8', icon: '⬜', shape: 'rect' },
  { type: 'pond',         label: 'Pond / Water',    category: 'surfaces',   defaultWidth: 2.0, defaultDepth: 1.5, height3d: 0.00, color: '#4a90d9', icon: '💧', shape: 'circle' },
  // Structures
  { type: 'fence',        label: 'Fence',           category: 'structures', defaultWidth: 3.0, defaultDepth: 0.1, height3d: 1.80, color: '#8b6914', icon: '🚧', shape: 'rect' },
  { type: 'wall',         label: 'Brick Wall',      category: 'structures', defaultWidth: 2.0, defaultDepth: 0.2, height3d: 1.20, color: '#a06040', icon: '🧱', shape: 'rect' },
  { type: 'hedge',        label: 'Hedge',           category: 'structures', defaultWidth: 2.0, defaultDepth: 0.5, height3d: 1.50, color: '#3a6e2a', icon: '🌲', shape: 'rect' },
  { type: 'raised_bed',   label: 'Raised Bed',      category: 'structures', defaultWidth: 1.2, defaultDepth: 0.8, height3d: 0.45, color: '#7a5c3a', icon: '🌱', shape: 'rect' },
  { type: 'house',        label: 'House',           category: 'structures', defaultWidth: 8.0, defaultDepth: 6.0, height3d: 6.00, color: '#c0b090', icon: '🏠', shape: 'rect' },
  { type: 'shed',         label: 'Shed',            category: 'structures', defaultWidth: 2.5, defaultDepth: 2.0, height3d: 2.50, color: '#a08060', icon: '🛖', shape: 'rect' },
  { type: 'pergola',      label: 'Pergola',         category: 'structures', defaultWidth: 3.0, defaultDepth: 3.0, height3d: 2.40, color: '#c8a878', icon: '⛺', shape: 'rect' },
  { type: 'greenhouse',   label: 'Greenhouse',      category: 'structures', defaultWidth: 3.0, defaultDepth: 2.5, height3d: 2.80, color: '#a8d8a8', icon: '🏡', shape: 'rect' },
  { type: 'gazebo',       label: 'Gazebo',          category: 'structures', defaultWidth: 3.0, defaultDepth: 3.0, height3d: 2.80, color: '#d4b896', icon: '⛺', shape: 'rect' },
  { type: 'carport',      label: 'Carport',         category: 'structures', defaultWidth: 5.0, defaultDepth: 3.0, height3d: 2.50, color: '#b0b0b0', icon: '🚗', shape: 'rect' },
  { type: 'compost_bin',  label: 'Compost Bin',     category: 'structures', defaultWidth: 0.8, defaultDepth: 0.8, height3d: 1.00, color: '#5a4020', icon: '♻️', shape: 'rect' },
  { type: 'rain_barrel',  label: 'Rain Barrel',     category: 'structures', defaultWidth: 0.6, defaultDepth: 0.6, height3d: 1.20, color: '#3a6080', icon: '🪣', shape: 'circle' },
  { type: 'bike_storage', label: 'Bike Storage',    category: 'structures', defaultWidth: 1.5, defaultDepth: 0.8, height3d: 2.00, color: '#707080', icon: '🚲', shape: 'rect' },
  { type: 'cold_frame',   label: 'Cold Frame',      category: 'structures', defaultWidth: 1.0, defaultDepth: 0.6, height3d: 0.50, color: '#a8d8c0', icon: '🌱', shape: 'rect' },
  { type: 'sandbox',      label: 'Sandbox',         category: 'structures', defaultWidth: 1.5, defaultDepth: 1.5, height3d: 0.30, color: '#e8d090', icon: '🏖️', shape: 'rect' },
  { type: 'trampoline',   label: 'Trampoline',      category: 'structures', defaultWidth: 3.0, defaultDepth: 3.0, height3d: 0.80, color: '#4060c0', icon: '⭕', shape: 'circle' },
  { type: 'play_structure', label: 'Play Structure', category: 'structures', defaultWidth: 3.0, defaultDepth: 3.0, height3d: 2.50, color: '#d06030', icon: '🎠', shape: 'rect' },
  { type: 'step',         label: 'Step / Stair',    category: 'structures', defaultWidth: 1.0, defaultDepth: 0.3, height3d: 0.20, color: '#c0c0b0', icon: '🪜', shape: 'rect' },
  { type: 'retaining_wall', label: 'Retaining Wall', category: 'structures', defaultWidth: 2.0, defaultDepth: 0.3, height3d: 0.60, color: '#a09070', icon: '🧱', shape: 'rect' },
  // Trees & Plants
  { type: 'tree_large',   label: 'Large Tree',      category: 'trees',      defaultWidth: 6.0, defaultDepth: 6.0, height3d: 10.0, color: '#2d5a1b', icon: '🌳', shape: 'circle' },
  { type: 'tree_medium',  label: 'Medium Tree',     category: 'trees',      defaultWidth: 4.0, defaultDepth: 4.0, height3d: 5.00, color: '#3a6e2a', icon: '🌳', shape: 'circle' },
  { type: 'tree_small',   label: 'Small Tree',      category: 'trees',      defaultWidth: 2.5, defaultDepth: 2.5, height3d: 3.00, color: '#4a7e3a', icon: '🌲', shape: 'circle' },
  { type: 'conifer',         label: 'Conifer',          category: 'trees',      defaultWidth: 1.5, defaultDepth: 1.5, height3d: 6.00, color: '#1a4a1a', icon: '🎄', shape: 'circle' },
  { type: 'tree_columnar',   label: 'Columnar Tree',    category: 'trees',      defaultWidth: 0.5, defaultDepth: 0.5, height3d: 5.00, color: '#1e3d1e', icon: '🌲', shape: 'circle' },
  { type: 'tree_fastigiate', label: 'Fastigiate Tree',  category: 'trees',      defaultWidth: 0.4, defaultDepth: 0.4, height3d: 8.00, color: '#0f280f', icon: '🌲', shape: 'circle' },
  { type: 'tall_hedge',   label: 'Tall Hedge',      category: 'trees',      defaultWidth: 3.0, defaultDepth: 0.6, height3d: 3.50, color: '#2a5a20', icon: '🌿', shape: 'rect' },
  { type: 'bamboo',       label: 'Bamboo Screen',   category: 'trees',      defaultWidth: 2.0, defaultDepth: 0.4, height3d: 4.00, color: '#5a8a20', icon: '🎋', shape: 'rect' },
  { type: 'rose_arch',    label: 'Rose Arch',       category: 'trees',      defaultWidth: 1.2, defaultDepth: 0.4, height3d: 2.20, color: '#c04060', icon: '🌹', shape: 'rect' },
  { type: 'shrub',        label: 'Shrub / Bush',    category: 'trees',      defaultWidth: 1.0, defaultDepth: 1.0, height3d: 1.00, color: '#4a8030', icon: '🌿', shape: 'circle' },
  { type: 'flower_bed',   label: 'Flower Bed',      category: 'trees',      defaultWidth: 1.5, defaultDepth: 0.8, height3d: 0.30, color: '#e060a0', icon: '🌸', shape: 'rect' },
  { type: 'veg_patch',    label: 'Veg Patch',       category: 'trees',      defaultWidth: 2.0, defaultDepth: 1.2, height3d: 0.10, color: '#4a6030', icon: '🥕', shape: 'rect' },
  // Furniture
  { type: 'table',        label: 'Garden Table',    category: 'furniture',  defaultWidth: 1.2, defaultDepth: 0.8, height3d: 0.75, color: '#a0785a', icon: '🪑', shape: 'rect' },
  { type: 'chair',        label: 'Chair',           category: 'furniture',  defaultWidth: 0.6, defaultDepth: 0.6, height3d: 0.90, color: '#d4a574', icon: '🪑', shape: 'rect' },
  { type: 'sun_lounger',  label: 'Sun Lounger',     category: 'furniture',  defaultWidth: 1.9, defaultDepth: 0.7, height3d: 0.40, color: '#d4b494', icon: '🛋️', shape: 'rect' },
  { type: 'parasol',      label: 'Parasol',         category: 'furniture',  defaultWidth: 2.5, defaultDepth: 2.5, height3d: 2.50, color: '#e8c840', icon: '☂️', shape: 'circle' },
  { type: 'bbq',          label: 'BBQ / Grill',     category: 'furniture',  defaultWidth: 0.6, defaultDepth: 0.4, height3d: 1.10, color: '#303030', icon: '🍖', shape: 'rect' },
  { type: 'fire_pit',     label: 'Fire Pit',        category: 'furniture',  defaultWidth: 1.0, defaultDepth: 1.0, height3d: 0.50, color: '#c04010', icon: '🔥', shape: 'circle' },
  { type: 'planter_large', label: 'Planter (large)', category: 'furniture', defaultWidth: 0.6, defaultDepth: 0.6, height3d: 0.60, color: '#805030', icon: '🪴', shape: 'rect' },
  { type: 'planter_small', label: 'Planter (small)', category: 'furniture', defaultWidth: 0.35, defaultDepth: 0.35, height3d: 0.30, color: '#905040', icon: '🪴', shape: 'rect' },
  { type: 'sofa',         label: 'Outdoor Sofa',    category: 'furniture',  defaultWidth: 2.0, defaultDepth: 0.9, height3d: 0.90, color: '#8090a0', icon: '🛋️', shape: 'rect' },
  { type: 'hot_tub',      label: 'Hot Tub',         category: 'furniture',  defaultWidth: 2.0, defaultDepth: 2.0, height3d: 1.00, color: '#4080c0', icon: '🛁', shape: 'circle' },
  { type: 'light_post',   label: 'Lighting Post',   category: 'furniture',  defaultWidth: 0.1, defaultDepth: 0.1, height3d: 2.50, color: '#d0c080', icon: '💡', shape: 'circle' },
  { type: 'clothesline',  label: 'Clothesline Post', category: 'furniture', defaultWidth: 0.1, defaultDepth: 0.1, height3d: 2.00, color: '#808080', icon: '🧺', shape: 'circle' },
  { type: 'bike_rack',    label: 'Bike Rack',       category: 'furniture',  defaultWidth: 1.0, defaultDepth: 0.3, height3d: 1.00, color: '#707070', icon: '🚲', shape: 'rect' },
  // Custom
  { type: 'rectangle',   label: 'Rectangle',        category: 'custom',    defaultWidth: 2.0, defaultDepth: 2.0, height3d: 1.00, color: '#909090', icon: '⬛', shape: 'rect' },
  { type: 'circle',      label: 'Circle',           category: 'custom',    defaultWidth: 2.0, defaultDepth: 2.0, height3d: 1.00, color: '#909090', icon: '⭕', shape: 'circle' },
  { type: 'polygon',     label: 'Polygon',          category: 'custom',    defaultWidth: 2.0, defaultDepth: 2.0, height3d: 1.00, color: '#909090', icon: '🔷', shape: 'polygon' },
];

export const ELEMENT_DEF_MAP = new Map<ElementType, ElementDef>(
  ELEMENT_DEFS.map(d => [d.type, d])
);

export const CATEGORIES: { id: ElementCategory; label: string }[] = [
  { id: 'surfaces',   label: 'Surfaces' },
  { id: 'structures', label: 'Structures' },
  { id: 'trees',      label: 'Trees & Plants' },
  { id: 'furniture',  label: 'Furniture' },
  { id: 'custom',     label: 'Custom' },
];
