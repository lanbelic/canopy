import { Rect, Circle, Ellipse, Star, Line, Text, Group } from 'react-konva';
import type Konva from 'konva';
import type { GardenElement } from '../../types/garden';
import { ELEMENT_DEF_MAP } from '../../constants/elements';

interface Props {
  // All spatial fields (x, y, width, depth, points) are in screen pixels.
  element: GardenElement;
  isSelected: boolean;
  showLabel: boolean;
  onClick: (e: Konva.KonvaEventObject<MouseEvent>) => void;
  onDragEnd: (screenTopLeftX: number, screenTopLeftY: number) => void;
}

export function GardenElementShape({ element: el, isSelected, showLabel, onClick, onDragEnd }: Props) {
  const def = ELEMENT_DEF_MAP.get(el.type)!;
  const fill = el.colorOverride ?? def.color;

  // x, y, width, depth are already in screen pixels (pre-converted by Editor2D)
  const px = el.x;
  const py = el.y;
  const pw = el.width;
  const ph = el.depth;
  const cx = px + pw / 2;
  const cy = py + ph / 2;

  const dragProps = {
    draggable: true,
    id: el.id,
    onClick,
    onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => {
      const newCenterX = e.target.x();
      const newCenterY = e.target.y();
      onDragEnd(newCenterX - pw / 2, newCenterY - ph / 2);
    },
  };

  const strokeProps = {
    stroke: isSelected ? '#16a34a' : 'rgba(0,0,0,0.15)',
    strokeWidth: isSelected ? 2 : 1,
  };

  const labelNode = showLabel && pw > 20 && (
    <Text
      x={cx - pw / 2}
      y={cy - 7}
      width={pw}
      text={el.label}
      fontSize={Math.max(8, Math.min(12, pw / 7))}
      fill="rgba(0,0,0,0.65)"
      align="center"
      listening={false}
    />
  );

  // Polygon: points are relative pixel offsets from (px, py)
  if (def.shape === 'polygon' && el.points && el.points.length >= 4) {
    return (
      <Group>
        <Line
          id={el.id}
          draggable
          x={px}
          y={py}
          onClick={onClick}
          onDragEnd={(e) => onDragEnd(e.target.x(), e.target.y())}
          points={el.points}
          closed
          fill={fill}
          {...strokeProps}
          rotation={el.rotation}
        />
        {labelNode}
      </Group>
    );
  }

  if (def.shape === 'circle') {
    const rx = pw / 2;
    const ry = ph / 2;
    // smallest radius drives inner details
    const rMin = Math.min(rx, ry);

    // Broad-canopy deciduous trees → Ellipse with inner shadow dot
    if (el.type === 'tree_large' || el.type === 'tree_medium' || el.type === 'tree_small') {
      return (
        <Group>
          <Group {...dragProps} x={cx} y={cy}>
            <Ellipse radiusX={rx} radiusY={ry} fill={fill} {...strokeProps} />
            <Ellipse radiusX={rMin * 0.28} radiusY={rMin * 0.28} fill="rgba(0,0,0,0.22)" listening={false} />
          </Group>
          {labelNode}
        </Group>
      );
    }

    // Narrow conifers / columnar / fastigiate → star asterisk (conifer top-view symbol)
    if (el.type === 'conifer' || el.type === 'tree_columnar' || el.type === 'tree_fastigiate') {
      return (
        <Group>
          <Star
            {...dragProps}
            x={cx} y={cy}
            numPoints={el.type === 'tree_fastigiate' ? 8 : 6}
            innerRadius={rMin * 0.35}
            outerRadius={rMin}
            scaleY={rx > 0 ? ry / rx : 1}
            fill={fill}
            {...strokeProps}
            rotation={el.rotation}
          />
          {labelNode}
        </Group>
      );
    }

    // Generic circle/ellipse (pond, shrub, parasol, fire_pit, hot_tub, etc.)
    return (
      <Group>
        <Ellipse
          {...dragProps}
          x={cx} y={cy}
          radiusX={rx}
          radiusY={ry}
          fill={fill}
          {...strokeProps}
        />
        {labelNode}
      </Group>
    );
  }

  // Default: Rect with rotation pivot at center
  return (
    <Group>
      <Rect
        {...dragProps}
        x={cx}
        y={cy}
        offsetX={pw / 2}
        offsetY={ph / 2}
        width={pw}
        height={ph}
        fill={fill}
        {...strokeProps}
        rotation={el.rotation}
      />
      {labelNode}
    </Group>
  );
}
