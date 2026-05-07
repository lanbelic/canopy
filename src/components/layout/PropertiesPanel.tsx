import { useState } from 'react';
import { useGardenStore } from '../../store/useGardenStore';
import { ELEMENT_DEF_MAP } from '../../constants/elements';
import { metersToDisplay, displayToMeters, unitLabel } from '../../utils/coordinateMapping';

interface NumInputProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  suffix: string;
  min?: number;
}

function NumInput({ label, value, onChange, suffix, min = 0.01 }: NumInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const displayValue = draft ?? value.toFixed(2);

  const commit = () => {
    const parsed = parseFloat(displayValue);
    if (!isNaN(parsed) && parsed >= min) {
      onChange(parsed);
    }
    setDraft(null);
  };

  return (
    <div>
      <label className="block text-xs text-gray-500 mb-0.5">{label}</label>
      <div className="flex items-center border border-gray-200 rounded-md overflow-hidden">
        <input
          type="text"
          inputMode="decimal"
          className="flex-1 px-2 py-1.5 text-xs focus:outline-none"
          value={displayValue}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        <span className="px-2 text-xs text-gray-400 bg-gray-50 border-l border-gray-200">{suffix}</span>
      </div>
    </div>
  );
}

export function PropertiesPanel() {
  const { elements, selectedIds, updateElement, deleteSelected, duplicateElement, project, setBoundary } = useGardenStore();
  const units = project?.units ?? 'metric';
  const u = unitLabel(units);

  if (selectedIds.length === 0) {
    const boundary = project?.boundary;
    return (
      <div className="w-60 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden">
        <div className="p-3 border-b border-gray-100">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Properties</h3>
        </div>
        {boundary?.type === 'rectangle' ? (
          <div className="p-3 space-y-3">
            <p className="text-xs font-medium text-gray-600 flex items-center gap-1">
              <span>🟩</span> Garden Boundary
            </p>
            <div className="grid grid-cols-2 gap-2">
              <NumInput
                label="Width"
                value={metersToDisplay(boundary.width ?? 10, units)}
                onChange={(v) => setBoundary({ width: Math.max(0.5, displayToMeters(v, units)) })}
                suffix={u}
              />
              <NumInput
                label="Depth"
                value={metersToDisplay(boundary.height ?? 8, units)}
                onChange={(v) => setBoundary({ height: Math.max(0.5, displayToMeters(v, units)) })}
                suffix={u}
              />
            </div>
            <p className="text-xs text-gray-400">
              Area: {Math.round((boundary.width ?? 10) * (boundary.height ?? 8))} m²
            </p>
            <p className="text-xs text-gray-400 leading-relaxed">
              Drag the green handles on the canvas boundary to resize, or type values above.
            </p>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-xs text-gray-400 text-center px-4">Select an element to edit its properties</p>
          </div>
        )}
      </div>
    );
  }

  if (selectedIds.length > 1) {
    return (
      <div className="w-60 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Properties</h3>
        </div>
        <div className="p-4 space-y-3">
          <p className="text-xs text-gray-600">{selectedIds.length} elements selected</p>
          <button
            onClick={deleteSelected}
            className="w-full py-2 bg-red-50 text-red-600 text-xs font-medium rounded-lg hover:bg-red-100 transition-colors border border-red-200"
          >
            Delete All Selected
          </button>
        </div>
      </div>
    );
  }

  const id = selectedIds[0];
  const el = elements.find((e) => e.id === id);
  if (!el) return null;

  const def = ELEMENT_DEF_MAP.get(el.type);

  const numInput = (
    label: string,
    value: number,
    onChange: (v: number) => void,
    suffix = u,
    min = 0.01
  ) => (
    <NumInput
      label={label}
      value={metersToDisplay(value, units)}
      onChange={(v) => onChange(displayToMeters(v, units))}
      suffix={suffix}
      min={min}
    />
  );

  return (
    <div className="w-60 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden">
      <div className="p-3 border-b border-gray-100">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Properties</h3>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-base">{def?.icon ?? '⬛'}</span>
          <span className="text-sm font-medium text-gray-800">{el.label}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Label */}
        <div>
          <label className="block text-xs text-gray-500 mb-0.5">Label</label>
          <input
            className="w-full border border-gray-200 rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-green-400"
            value={el.label}
            onChange={(e) => updateElement(id, { label: e.target.value })}
          />
        </div>

        {/* Dimensions */}
        <div className="grid grid-cols-2 gap-2">
          {numInput('Width', el.width, (v) => updateElement(id, { width: v }))}
          {numInput('Depth', el.depth, (v) => updateElement(id, { depth: v }))}
        </div>

        {numInput('3D Height', el.height3d, (v) => updateElement(id, { height3d: v }))}

        {/* Position */}
        <div className="grid grid-cols-2 gap-2">
          {numInput('X pos', el.x, (v) => updateElement(id, { x: v }))}
          {numInput('Y pos', el.y, (v) => updateElement(id, { y: v }))}
        </div>

        {/* Rotation */}
        <div>
          <label className="block text-xs text-gray-500 mb-0.5">Rotation</label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={360}
              step={1}
              className="flex-1 accent-green-600"
              value={el.rotation}
              onChange={(e) => updateElement(id, { rotation: parseInt(e.target.value) })}
            />
            <span className="text-xs text-gray-600 w-10 text-right">{el.rotation}°</span>
          </div>
        </div>

        {/* Color */}
        <div>
          <label className="block text-xs text-gray-500 mb-0.5">Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              className="w-8 h-8 rounded border border-gray-200 cursor-pointer"
              value={el.colorOverride ?? def?.color ?? '#888888'}
              onChange={(e) => updateElement(id, { colorOverride: e.target.value })}
            />
            <span className="text-xs text-gray-500">{el.colorOverride ?? 'default'}</span>
            {el.colorOverride && (
              <button
                onClick={() => updateElement(id, { colorOverride: null })}
                className="text-xs text-gray-400 hover:text-gray-600 ml-auto"
              >
                reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-3 border-t border-gray-100 space-y-2">
        <button
          onClick={() => duplicateElement(id)}
          className="w-full py-1.5 text-xs font-medium text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
        >
          Duplicate
        </button>
        <button
          onClick={deleteSelected}
          className="w-full py-1.5 text-xs font-medium text-red-600 border border-red-200 rounded-md hover:bg-red-50 transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
