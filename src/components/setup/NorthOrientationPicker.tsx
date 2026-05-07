import { useRef, useCallback } from 'react';

interface Props {
  value: number;  // northAngle: degrees canvas-up is rotated from true North (0 = top is North)
  onChange: (angle: number) => void;
}

const PRESETS = [
  { label: 'N', angle: 0,   desc: 'Top faces North' },
  { label: 'E', angle: 90,  desc: 'Top faces East'  },
  { label: 'S', angle: 180, desc: 'Top faces South' },
  { label: 'W', angle: 270, desc: 'Top faces West'  },
];

function topFacesLabel(angle: number): string {
  const n = ((angle % 360) + 360) % 360;
  if (n < 22.5 || n >= 337.5)  return 'North';
  if (n < 67.5)                 return 'North-East';
  if (n < 112.5)                return 'East';
  if (n < 157.5)                return 'South-East';
  if (n < 202.5)                return 'South';
  if (n < 247.5)                return 'South-West';
  if (n < 292.5)                return 'West';
  return 'North-West';
}

export function NorthOrientationPicker({ value, onChange }: Props) {
  const ringRef = useRef<SVGCircleElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Drag the ring to set the angle
  const handleRingPointer = useCallback((e: React.PointerEvent) => {
    if (!(e.buttons & 1)) return;
    const svg = svgRef.current!;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    // atan2(dx, -dy): 0 = top, +90 = right
    const angle = Math.atan2(dx, -dy) * 180 / Math.PI;
    onChange(Math.round(((angle % 360) + 360) % 360));
  }, [onChange]);

  const size = 180;
  const cx = size / 2;
  const cy = size / 2;
  const ringR = 72;
  const gardenW = 52;
  const gardenH = 40;

  // The garden rectangle rotates opposite to northAngle
  // (we're rotating the canvas, not the compass)
  const gardenRotation = value;

  // Cardinal labels fixed around the ring (compass always points the same way)
  const cardinals = [
    { label: 'N', angle: 0,   color: '#e04040', fontWeight: 'bold' },
    { label: 'E', angle: 90,  color: '#555',    fontWeight: 'normal' },
    { label: 'S', angle: 180, color: '#555',    fontWeight: 'normal' },
    { label: 'W', angle: 270, color: '#555',    fontWeight: 'normal' },
  ];

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600">
        Tell Canopy which real-world direction the <strong>top of your canvas</strong> faces.
        This is used to calculate accurate sun shadows.
      </p>

      {/* Quick preset buttons */}
      <div className="flex gap-2">
        {PRESETS.map((p) => {
          const active = Math.abs(((value - p.angle + 360) % 360)) < 22.5;
          return (
            <button
              key={p.label}
              onClick={() => onChange(p.angle)}
              className={`flex-1 py-2 rounded-lg border text-sm font-semibold transition-colors
                ${active
                  ? 'bg-green-600 text-white border-green-600'
                  : 'border-gray-300 text-gray-600 hover:border-green-400 hover:text-green-700'}`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-5">
        {/* Interactive diagram */}
        <svg
          ref={svgRef}
          width={size}
          height={size}
          className="shrink-0 cursor-crosshair select-none"
          onPointerMove={handleRingPointer}
          onPointerDown={handleRingPointer}
        >
          {/* Outer compass ring */}
          <circle cx={cx} cy={cy} r={ringR + 14} fill="#f5f5f0" stroke="#ddd" strokeWidth={1.5} />
          <circle cx={cx} cy={cy} r={ringR} fill="none" stroke="#e0e0d8" strokeWidth={1} strokeDasharray="4 4" />

          {/* Cardinal labels — fixed, not rotated */}
          {cardinals.map(({ label, angle, color, fontWeight }) => {
            const rad = (angle - 90) * Math.PI / 180;
            const lx = cx + (ringR + 9) * Math.cos(rad);
            const ly = cy + (ringR + 9) * Math.sin(rad);
            return (
              <text
                key={label}
                x={lx}
                y={ly + 4}
                textAnchor="middle"
                fontSize={12}
                fontWeight={fontWeight}
                fill={color}
              >
                {label}
              </text>
            );
          })}

          {/* North indicator tick on compass ring */}
          <line
            x1={cx}
            y1={cy - ringR - 14}
            x2={cx}
            y2={cy - ringR - 2}
            stroke="#e04040"
            strokeWidth={2}
          />

          {/* Garden rectangle — rotates to show current orientation */}
          <g transform={`rotate(${gardenRotation}, ${cx}, ${cy})`}>
            <rect
              x={cx - gardenW / 2}
              y={cy - gardenH / 2}
              width={gardenW}
              height={gardenH}
              rx={3}
              fill="rgba(134,239,172,0.4)"
              stroke="#16a34a"
              strokeWidth={1.5}
            />
            {/* "TOP" label on the top edge of the garden */}
            <text x={cx} y={cy - gardenH / 2 - 5} textAnchor="middle" fontSize={9} fill="#16a34a" fontWeight="bold">
              TOP
            </text>
            {/* Small arrow pointing up from garden top */}
            <polygon
              points={`${cx},${cy - gardenH / 2 - 12} ${cx - 4},${cy - gardenH / 2 - 4} ${cx + 4},${cy - gardenH / 2 - 4}`}
              fill="#16a34a"
            />
          </g>

          {/* Drag hint arc */}
          <circle
            ref={ringRef}
            cx={cx}
            cy={cy}
            r={ringR}
            fill="none"
            stroke="transparent"
            strokeWidth={28}
            style={{ cursor: 'grab' }}
          />
        </svg>

        {/* Description */}
        <div className="space-y-2 text-sm">
          <div className="text-gray-700">
            Top of canvas faces:
            <div className="text-green-700 font-semibold text-base mt-0.5">
              {topFacesLabel(value)}
            </div>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Drag the compass ring or use the buttons above. The green rectangle represents your canvas — rotate it to match how your garden sits in real life.
          </p>
          {value !== 0 && (
            <button
              onClick={() => onChange(0)}
              className="text-xs text-gray-400 underline hover:text-gray-600"
            >
              Reset to North
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
