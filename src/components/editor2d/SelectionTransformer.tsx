import { useEffect, useRef } from 'react';
import { Transformer } from 'react-konva';
import type Konva from 'konva';

interface Props {
  selectedIds: string[];
  stageRef: React.RefObject<Konva.Stage | null>;
  onTransformEnd: (id: string, patch: { rotation: number; _rawScaleX?: number; _rawScaleY?: number }) => void;
}

export function SelectionTransformer({ selectedIds, stageRef, onTransformEnd }: Props) {
  const transformerRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    const tr = transformerRef.current;
    const stage = stageRef.current;
    if (!tr || !stage) return;

    const nodes = selectedIds.flatMap((id) => {
      const node = stage.findOne(`#${id}`);
      return node ? [node] : [];
    });
    tr.nodes(nodes);
    tr.getLayer()?.batchDraw();
  }, [selectedIds, stageRef]);

  const handleTransformEnd = (e: Konva.KonvaEventObject<Event>) => {
    const node = e.target as Konva.Shape;
    const id = node.id();
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    // Reset scale and bake into dimensions
    node.scaleX(1);
    node.scaleY(1);

    onTransformEnd(id, {
      rotation: node.rotation(),
      _rawScaleX: scaleX,
      _rawScaleY: scaleY,
    });
  };

  return (
    <Transformer
      ref={transformerRef}
      boundBoxFunc={(oldBox, newBox) => {
        if (newBox.width < 5 || newBox.height < 5) return oldBox;
        return newBox;
      }}
      onTransformEnd={handleTransformEnd}
      rotateEnabled
      borderStroke="#16a34a"
      anchorStroke="#16a34a"
      anchorFill="white"
      enabledAnchors={[
        'top-left', 'top-center', 'top-right',
        'middle-left', 'middle-right',
        'bottom-left', 'bottom-center', 'bottom-right',
      ]}
    />
  );
}
