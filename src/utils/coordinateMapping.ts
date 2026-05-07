export function metersToPixels(meters: number, ppm: number): number {
  return meters * ppm;
}

export function pixelsToMeters(pixels: number, ppm: number): number {
  return pixels / ppm;
}

// Convert display value to/from meters based on units
export function displayToMeters(value: number, units: 'metric' | 'imperial'): number {
  return units === 'imperial' ? value * 0.3048 : value;
}

export function metersToDisplay(meters: number, units: 'metric' | 'imperial'): number {
  return units === 'imperial' ? meters / 0.3048 : meters;
}

export function unitLabel(units: 'metric' | 'imperial'): string {
  return units === 'imperial' ? 'ft' : 'm';
}

export function formatDimension(meters: number, units: 'metric' | 'imperial', decimals = 2): string {
  const val = metersToDisplay(meters, units);
  return `${val.toFixed(decimals)} ${unitLabel(units)}`;
}
