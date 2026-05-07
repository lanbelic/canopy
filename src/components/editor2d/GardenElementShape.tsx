import { Rect, Circle, Line, Text, Group } from 'react-konva';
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
      // For shapes positioned at center (cx, cy), e.target.x() returns center.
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

    return (
      <Group>
        {(el.type === 'tree_large' || el.type === 'tree_medium' || el.type === 'tree_small') ? (
          <Group {...dragProps} x={cx} y={cy}>
            <Circle radius={rx} fill={fill} {...strokeProps} />
            <Circle radius={rx * 0.28} fill="rgba(0,0,0,0.25)" listening={false} />
          </Group>
        ) : (
          <Circle
            {...dragProps}
            x={cx}
            y={cy}
            radius={rx}
            scaleY={rx > 0 ? ry / rx : 1}
            fill={fill}
            {...strokeProps}
          />
        )}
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
