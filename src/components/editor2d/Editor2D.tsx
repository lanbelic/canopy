import { useRef, useCallback, useState, useEffect } from 'react';
import { Stage, Layer, Rect, Line, Text, Circle } from 'react-konva';
import type Konva from 'konva';
import { CompassOverlay } from './CompassOverlay';
import { useGardenStore } from '../../store/useGardenStore';
import { useCanvasSize } from '../../hooks/useCanvasSize';
import { GardenElementShape } from './GardenElementShape';
import { SelectionTransformer } from './SelectionTransformer';
import { StatusBar } from '../layout/StatusBar';

// Returns the "nice" grid step (in metres) so that minor lines are ~50-80px apart.
// Always picks from the series: ..., 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, ...
function getGridStep(ppm: number): { minor: number; major: number } {
  const targetPx = 60;
  const raw = targetPx / ppm;
  const exp = Math.floor(Math.log10(raw));
  const base = Math.pow(10, exp);
  const frac = raw / base;
  const minor = frac <= 1 ? base : frac <= 2 ? 2 * base : frac <= 5 ? 5 * base : 10 * base;
  return { minor, major: minor * 5 };
}

// Format a metre value for ruler labels at the precision needed to avoid duplicates
function fmtMetres(m: number): string {
  const abs = Math.abs(m);
  if (abs < 0.1) return m.toFixed(2);
  if (abs < 1) return m.toFixed(1);
  if (m % 1 === 0) return String(m);
  return m.toFixed(1);
}

export function Editor2D() {
  const {
    elements, selectedIds, showGrid, showLabels, snapToGrid, project,
    selectElement, toggleSelectElement, clearSelection,
    updateElement, pixelsPerMeter, setPan, panX, panY, setPixelsPerMeter,
    setBoundary,
  } = useGardenStore();

  const { containerRef, width, height } = useCanvasSize();
  const stageRef = useRef<Konva.Stage>(null);
  const ppm = pixelsPerMeter;

  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [isPanningCursor, setIsPanningCursor] = useState(false);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        useGardenStore.getState().deleteSelected();
      }
      if (e.key === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
        e.preventDefault();
        useGardenStore.getState().undo();
      }
      if ((e.key === 'y' && (e.ctrlKey || e.metaKey)) ||
          (e.key === 'z' && e.shiftKey && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        useGardenStore.getState().redo();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Zoom toward pointer
  const handleWheel = useCallback((e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;
    const scaleBy = 1.08;
    const oldScale = ppm;
    const pointer = stage.getPointerPosition()!;
    const newScale = e.evt.deltaY < 0
      ? Math.min(1000, oldScale * scaleBy)
      : Math.max(5, oldScale / scaleBy);
    const worldX = (pointer.x - panX) / oldScale;
    const worldY = (pointer.y - panY) / oldScale;
    setPixelsPerMeter(newScale);
    setPan(pointer.x - worldX * newScale, pointer.y - worldY * newScale);
  }, [ppm, panX, panY, setPixelsPerMeter, setPan]);

  const handleMouseMove = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    setCursor({ x: (pos.x - panX) / ppm, y: (pos.y - panY) / ppm });
  }, [panX, panY, ppm]);

  const handleStageClick = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target === e.target.getStage()) clearSelection();
  }, [clearSelection]);

  // Pan with middle-click or Alt+drag
  const isPanning = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.evt.button === 1 || e.evt.altKey) {
      isPanning.current = true;
      setIsPanningCursor(true);
      lastPos.current = { x: e.evt.clientX, y: e.evt.clientY };
      e.evt.preventDefault();
    }
  };
  const handleMouseMoveForPan = (e: Konva.KonvaEventObject<MouseEvent>) => {
    handleMouseMove(e);
    if (isPanning.current) {
      setPan(panX + e.evt.clientX - lastPos.current.x, panY + e.evt.clientY - lastPos.current.y);
      lastPos.current = { x: e.evt.clientX, y: e.evt.clientY };
    }
  };
  const handleMouseUp = () => {
    isPanning.current = false;
    setIsPanningCursor(false);
  };

  // Adaptive grid — minor lines every `minor` metres, major every `major` metres
  const gridLines = useCallback(() => {
    if (!showGrid) return null;
    const { minor, major } = getGridStep(ppm);
    const lines: React.ReactElement[] = [];

    const minorPx = minor * ppm;
    const majorPx = major * ppm;

    const ox = ((panX % minorPx) + minorPx) % minorPx;
    const oy = ((panY % minorPx) + minorPx) % minorPx;
    for (let x = ox - minorPx; x <= width + minorPx; x += minorPx)
      lines.push(<Line key={`v${x}`} points={[x, 0, x, height]} stroke="rgba(0,0,0,0.06)" strokeWidth={1} listening={false} />);
    for (let y = oy - minorPx; y <= height + minorPx; y += minorPx)
      lines.push(<Line key={`h${y}`} points={[0, y, width, y]} stroke="rgba(0,0,0,0.06)" strokeWidth={1} listening={false} />);

    const ox5 = ((panX % majorPx) + majorPx) % majorPx;
    const oy5 = ((panY % majorPx) + majorPx) % majorPx;
    for (let x = ox5 - majorPx; x <= width + majorPx; x += majorPx)
      lines.push(<Line key={`V${x}`} points={[x, 0, x, height]} stroke="rgba(0,0,0,0.13)" strokeWidth={1} listening={false} />);
    for (let y = oy5 - majorPx; y <= height + majorPx; y += majorPx)
      lines.push(<Line key={`H${y}`} points={[0, y, width, y]} stroke="rgba(0,0,0,0.13)" strokeWidth={1} listening={false} />);

    return lines;
  }, [showGrid, ppm, panX, panY, width, height]);

  // Garden boundary
  const boundary = project?.boundary;
  const bw = (boundary?.width ?? 10) * ppm;
  const bh = (boundary?.height ?? 8) * ppm;

  const boundaryEl = boundary ? (
    <Rect
      x={panX} y={panY}
      width={bw} height={bh}
      fill="rgba(255,255,255,0.45)"
      stroke="#4ade80" strokeWidth={2} dash={[8, 4]} listening={false}
    />
  ) : null;

  // Boundary resize handles: right-edge, bottom-edge, corner
  const boundaryHandles = useCallback(() => {
    if (!boundary || boundary.type !== 'rectangle') return null;
    const H = 5; // handle radius px
    const snap = (v: number) => Math.max(0.5, Math.round(v * 10) / 10);

    const handleStyle = {
      radius: H,
      fill: 'white',
      stroke: '#22c55e',
      strokeWidth: 1.5,
    };

    const onCursorSet = (cursor: string) => (e: Konva.KonvaEventObject<MouseEvent>) => {
      e.target.getStage()!.container().style.cursor = cursor;
    };
    const onCursorReset = (e: Konva.KonvaEventObject<MouseEvent>) => {
      e.target.getStage()!.container().style.cursor = 'crosshair';
    };

    return [
      // Right-edge midpoint — resize width
      <Circle
        key="bh-right"
        {...handleStyle}
        x={panX + bw} y={panY + bh / 2}
        draggable
        dragBoundFunc={(pos) => ({ x: pos.x, y: panY + bh / 2 })}
        onMouseEnter={onCursorSet('ew-resize')}
        onMouseLeave={onCursorReset}
        onDragMove={(e) => setBoundary({ width: snap((e.target.x() - panX) / ppm) })}
        onDragEnd={(e) => { setBoundary({ width: snap((e.target.x() - panX) / ppm) }); e.target.getStage()!.container().style.cursor = 'crosshair'; }}
      />,
      // Bottom-edge midpoint — resize height
      <Circle
        key="bh-bottom"
        {...handleStyle}
        x={panX + bw / 2} y={panY + bh}
        draggable
        dragBoundFunc={(pos) => ({ x: panX + bw / 2, y: pos.y })}
        onMouseEnter={onCursorSet('ns-resize')}
        onMouseLeave={onCursorReset}
        onDragMove={(e) => setBoundary({ height: snap((e.target.y() - panY) / ppm) })}
        onDragEnd={(e) => { setBoundary({ height: snap((e.target.y() - panY) / ppm) }); e.target.getStage()!.container().style.cursor = 'crosshair'; }}
      />,
      // Bottom-right corner — resize both
      <Circle
        key="bh-corner"
        {...handleStyle}
        radius={H + 1}
        fill="#22c55e"
        stroke="white"
        x={panX + bw} y={panY + bh}
        draggable
        onMouseEnter={onCursorSet('nwse-resize')}
        onMouseLeave={onCursorReset}
        onDragMove={(e) => {
          setBoundary({
            width: snap((e.target.x() - panX) / ppm),
            height: snap((e.target.y() - panY) / ppm),
          });
        }}
        onDragEnd={(e) => {
          setBoundary({
            width: snap((e.target.x() - panX) / ppm),
            height: snap((e.target.y() - panY) / ppm),
          });
          e.target.getStage()!.container().style.cursor = 'crosshair';
        }}
      />,
    ];
  }, [boundary, panX, panY, bw, bh, ppm, setBoundary]);

  const handleDragEnd = useCallback((id: string, screenX: number, screenY: number) => {
    let worldX = (screenX - panX) / ppm;
    let worldY = (screenY - panY) / ppm;
    if (snapToGrid) {
      const { minor } = getGridStep(ppm);
      worldX = Math.round(worldX / minor) * minor;
      worldY = Math.round(worldY / minor) * minor;
    }
    updateElement(id, { x: worldX, y: worldY });
  }, [updateElement, panX, panY, ppm, snapToGrid]);

  const handleTransformEnd = useCallback((id: string, data: { rotation: number; _rawScaleX?: number; _rawScaleY?: number }) => {
    const el = elements.find(e => e.id === id);
    if (!el) return;
    const patch: Partial<typeof el> = { rotation: data.rotation };
    if (data._rawScaleX !== undefined && data._rawScaleY !== undefined) {
      patch.width  = Math.max(0.05, el.width  * Math.abs(data._rawScaleX));
      patch.depth  = Math.max(0.05, el.depth  * Math.abs(data._rawScaleY));
    }
    updateElement(id, patch);
  }, [elements, updateElement]);

  const northAngle = project?.northAngle ?? 0;

  // Ruler labels — adapt to grid step
  const rulerLabels = useCallback(() => {
    const { minor } = getGridStep(ppm);
    const stepPx = minor * ppm;
    if (stepPx < 20) return null;
    const labels: React.ReactElement[] = [];
    const countX = Math.ceil(width / stepPx) + 2;
    const countY = Math.ceil(height / stepPx) + 2;
    const startX = Math.floor(-panX / stepPx);
    const startY = Math.floor(-panY / stepPx);
    for (let i = startX; i < startX + countX; i++) {
      const sx = panX + i * stepPx;
      if (sx < 20 || sx > width) continue;
      labels.push(<Text key={`rx${i}`} x={sx + 2} y={22} text={`${fmtMetres(i * minor)}m`} fontSize={9} fill="rgba(0,0,0,0.3)" />);
    }
    for (let i = startY; i < startY + countY; i++) {
      const sy = panY + i * stepPx;
      if (sy < 20 || sy > height) continue;
      labels.push(<Text key={`ry${i}`} x={4} y={sy + 2} text={`${fmtMetres(i * minor)}m`} fontSize={9} fill="rgba(0,0,0,0.3)" />);
    }
    return labels;
  }, [ppm, panX, panY, width, height]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div ref={containerRef} className="flex-1 bg-stone-100 overflow-hidden relative" style={{ overscrollBehavior: 'none', touchAction: 'none' }}>
        <Stage
          ref={stageRef}
          width={width} height={height}
          onWheel={handleWheel}
          onClick={handleStageClick}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMoveForPan}
          onMouseUp={handleMouseUp}
          style={{ cursor: isPanningCursor ? 'grabbing' : 'crosshair' }}
        >
          {/* Grid */}
          <Layer listening={false}>{gridLines()}</Layer>

          {/* Boundary */}
          <Layer listening={false}>{boundaryEl}</Layer>

          {/* Elements */}
          <Layer>
            {elements.map(el => {
              const screenEl = {
                ...el,
                x: el.x * ppm + panX,
                y: el.y * ppm + panY,
                width: el.width * ppm,
                depth: el.depth * ppm,
                points: el.points?.map(v => v * ppm),
              };
              return (
                <GardenElementShape
                  key={el.id}
                  element={screenEl}
                  isSelected={selectedIds.includes(el.id)}
                  showLabel={showLabels}
                  onClick={(e) => {
                    e.cancelBubble = true;
                    if (e.evt.shiftKey) toggleSelectElement(el.id);
                    else selectElement(el.id);
                  }}
                  onDragEnd={(sx, sy) => handleDragEnd(el.id, sx, sy)}
                />
              );
            })}
            <SelectionTransformer
              selectedIds={selectedIds}
              stageRef={stageRef}
              onTransformEnd={handleTransformEnd}
            />
          </Layer>

          {/* Ruler labels */}
          <Layer listening={false}>{rulerLabels()}</Layer>

          {/* Boundary resize handles — on top of everything */}
          <Layer>{boundaryHandles()}</Layer>
        </Stage>

        <CompassOverlay northAngle={northAngle} />

        <div className="absolute bottom-9 left-2 text-xs text-gray-400 pointer-events-none">
          Scroll to zoom · Alt+drag to pan
        </div>
      </div>
      <StatusBar cursorX={cursor?.x} cursorY={cursor?.y} />
    </div>
  );
}
