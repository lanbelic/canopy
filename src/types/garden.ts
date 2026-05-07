export type ElementType =
  // Surfaces
  | 'grass' | 'pavers' | 'gravel' | 'decking' | 'soil' | 'mulch' | 'concrete' | 'pond'
  // Structures
  | 'fence' | 'wall' | 'hedge' | 'raised_bed' | 'house' | 'shed' | 'pergola'
  | 'greenhouse' | 'gazebo' | 'carport' | 'compost_bin' | 'rain_barrel'
  | 'bike_storage' | 'cold_frame' | 'sandbox' | 'trampoline' | 'play_structure'
  | 'step' | 'retaining_wall'
  // Trees & Plants
  | 'tree_large' | 'tree_medium' | 'tree_small' | 'conifer' | 'tree_columnar' | 'tree_fastigiate' | 'tall_hedge'
  | 'bamboo' | 'rose_arch' | 'shrub' | 'flower_bed' | 'veg_patch'
  // Furniture
  | 'table' | 'chair' | 'sun_lounger' | 'parasol' | 'bbq' | 'fire_pit'
  | 'planter_large' | 'planter_small' | 'sofa' | 'hot_tub' | 'light_post'
  | 'clothesline' | 'bike_rack'
  // Custom
  | 'rectangle' | 'circle' | 'polygon';

export type ElementCategory = 'surfaces' | 'structures' | 'trees' | 'furniture' | 'custom';

export interface GardenElement {
  id: string;
  type: ElementType;
  label: string;
  x: number;            // meters from canvas origin, East axis
  y: number;            // meters from canvas origin, South axis (down)
  width: number;        // meters, East-West
  depth: number;        // meters, North-South
  height3d: number;     // meters, vertical 3D extrusion
  rotation: number;     // degrees, clockwise
  colorOverride: string | null;
  points?: number[];    // polygon only: flat [x0,y0,...] meters relative to (x,y)
}

export interface ProjectConfig {
  name: string;
  units: 'metric' | 'imperial';
  location: { lat: number; lng: number };
  northAngle: number;   // degrees: angle canvas-up makes with true North (0 = top is North)
  boundary: BoundaryConfig | null;
}

export interface BoundaryConfig {
  type: 'rectangle' | 'polygon';
  width?: number;
  height?: number;
  points?: [number, number][];
}

export interface SunConfig {
  date: string;         // 'YYYY-MM-DD'
  time: string;         // 'HH:MM'
}

export interface GardenState {
  project: ProjectConfig | null;
  elements: GardenElement[];
  selectedIds: string[];
  sunConfig: SunConfig;
  viewMode: '2d' | '3d';
  pixelsPerMeter: number;
  panX: number;
  panY: number;
  showGrid: boolean;
  showLabels: boolean;
  showShadows: boolean;
  snapToGrid: boolean;
}
