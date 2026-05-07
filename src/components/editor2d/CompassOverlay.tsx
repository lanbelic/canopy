import type { CSSProperties } from 'react';

interface Props {
  northAngle: number; // 0 = top is North, 90 = top is East, etc.
}

interface CardinalLabel {
  dir: 'N' | 'E' | 'S' | 'W';
  screenAngle: number; // degrees clockwise from top (0=top, 90=right, 180=bottom, 270=left)
  color: string;
  fontWeight: string;
}

// Given northAngle (direction canvas-top points), compute where each cardinal direction
// sits on the canvas edges.
// northAngle=0 → N at top (angle=0), E at right (angle=90), S at bottom (180), W at left (270)
// northAngle=90 → canvas-top points East, so E is at top (angle=0), S at right (90), etc.
function getCardinals(northAngle: number): CardinalLabel[] {
  return [
    { dir: 'N', screenAngle: ((0   - northAngle) % 360 + 360) % 360, color: '#e04040', fontWeight: '700' },
    { dir: 'E', screenAngle: ((90  - northAngle) % 360 + 360) % 360, color: '#555',    fontWeight: '600' },
    { dir: 'S', screenAngle: ((180 - northAngle) % 360 + 360) % 360, color: '#555',    fontWeight: '600' },
    { dir: 'W', screenAngle: ((270 - northAngle) % 360 + 360) % 360, color: '#555',    fontWeight: '600' },
  ];
}

// Convert a screen angle (0=top, clockwise) to CSS positioning along canvas edges.
// Returns { top, left, right, bottom, transform } as inline style.
function angleToEdgeStyle(angleDeg: number): CSSProperties {
  // Normalise
  const a = ((angleDeg % 360) + 360) % 360;

  // Determine which edge and fraction along that edge
  // Top edge:    a in [315, 360) or [0, 45)   → x position varies
  // Right edge:  a in [45, 135)
  // Bottom edge: a in [135, 225)
  // Left edge:   a in [225, 315)

  const r = a * Math.PI / 180;
  // Fraction along edge: from tan of the angle
  // The edge label sits at the midpoint of the nearest edge, with a slight offset toward corners

  if (a <= 45 || a > 315) {
    // Top edge — vary left/right
    const frac = Math.tan(r);
    const pct = 50 + frac * 30; // keep within 20%–80%
    return {
      top: 8,
      left: `${Math.max(8, Math.min(92, pct))}%`,
      transform: 'translateX(-50%)',
    };
  } else if (a <= 135) {
    // Right edge
    const frac = Math.tan((a - 90) * Math.PI / 180);
    const pct = 50 + frac * 30;
    return {
      right: 8,
      top: `${Math.max(8, Math.min(92, pct))}%`,
      transform: 'translateY(-50%)',
    };
  } else if (a <= 225) {
    // Bottom edge
    const frac = Math.tan((a - 180) * Math.PI / 180);
    const pct = 50 - frac * 30;
    return {
      bottom: 36, // above status bar
      left: `${Math.max(8, Math.min(92, pct))}%`,
      transform: 'translateX(-50%)',
    };
  } else {
    // Left edge
    const frac = Math.tan((a - 270) * Math.PI / 180);
    const pct = 50 - frac * 30;
    return {
      left: 8,
      top: `${Math.max(8, Math.min(92, pct))}%`,
      transform: 'translateY(-50%)',
    };
  }
}

export function CompassOverlay({ northAngle }: Props) {
  const cardinals = getCardinals(northAngle);

  return (
    <>
      {cardinals.map(({ dir, screenAngle, color, fontWeight }) => (
        <div
          key={dir}
          className="absolute pointer-events-none select-none z-10"
          style={{
            ...angleToEdgeStyle(screenAngle),
            color,
            fontWeight,
            fontSize: dir === 'N' ? 14 : 12,
            background: 'rgba(255,255,255,0.82)',
            borderRadius: 4,
            padding: '1px 5px',
            lineHeight: '1.6',
            border: dir === 'N' ? '1px solid rgba(224,64,64,0.3)' : '1px solid rgba(0,0,0,0.08)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
          }}
        >
          {dir}
        </div>
      ))}
    </>
  );
}
