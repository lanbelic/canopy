import { useGardenStore } from '../../store/useGardenStore';
import { unitLabel } from '../../utils/coordinateMapping';

interface Props {
  cursorX?: number;
  cursorY?: number;
}

export function StatusBar({ cursorX, cursorY }: Props) {
  const { project, pixelsPerMeter, showGrid, toggleGrid, showLabels, toggleLabels, snapToGrid, toggleSnap, canUndo, canRedo, undo, redo } = useGardenStore();
  const units = project?.units ?? 'metric';
  const u = unitLabel(units);

  return (
    <div className="h-7 bg-gray-800 flex items-center px-3 gap-4 shrink-0 text-xs text-gray-300">
      {cursorX !== undefined && cursorY !== undefined && (
        <span>x: {cursorX.toFixed(1)}{u} · y: {cursorY.toFixed(1)}{u}</span>
      )}
      <span className="text-gray-500">|</span>
      <span>Zoom: {Math.round(pixelsPerMeter / 50 * 100)}%</span>
      <span className="text-gray-500">|</span>
      <span>{units === 'metric' ? 'm' : 'ft'}</span>
      <span className="text-gray-500">|</span>
      <button
        onClick={toggleGrid}
        className={`hover:text-white transition-colors ${showGrid ? 'text-green-400' : 'text-gray-500'}`}
      >
        Grid {showGrid ? 'on' : 'off'}
      </button>
      <button
        onClick={toggleLabels}
        className={`hover:text-white transition-colors ${showLabels ? 'text-green-400' : 'text-gray-500'}`}
      >
        Labels {showLabels ? 'on' : 'off'}
      </button>
      <button
        onClick={toggleSnap}
        className={`hover:text-white transition-colors ${snapToGrid ? 'text-green-400' : 'text-gray-500'}`}
      >
        Snap {snapToGrid ? 'on' : 'off'}
      </button>
      <div className="flex-1" />
      <div className="flex items-center gap-1">
        <button
          onClick={undo}
          disabled={!canUndo()}
          className="px-2 py-0.5 rounded text-xs disabled:opacity-30 hover:bg-gray-700 transition-colors"
          title="Undo (Ctrl+Z)"
        >
          ↩
        </button>
        <button
          onClick={redo}
          disabled={!canRedo()}
          className="px-2 py-0.5 rounded text-xs disabled:opacity-30 hover:bg-gray-700 transition-colors"
          title="Redo (Ctrl+Y)"
        >
          ↪
        </button>
      </div>
    </div>
  );
}
