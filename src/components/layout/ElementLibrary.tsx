import { useState } from 'react';
import { ELEMENT_DEFS, CATEGORIES } from '../../constants/elements';
import { useGardenStore } from '../../store/useGardenStore';
import type { ElementCategory } from '../../types/garden';

export function ElementLibrary() {
  const addElement = useGardenStore((s) => s.addElement);
  const panX = useGardenStore((s) => s.panX);
  const panY = useGardenStore((s) => s.panY);
  const ppm = useGardenStore((s) => s.pixelsPerMeter);
  const [search, setSearch] = useState('');
  const [openCat, setOpenCat] = useState<ElementCategory>('surfaces');

  const filtered = ELEMENT_DEFS.filter(
    (d) => !search || d.label.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (type: Parameters<typeof addElement>[0]) => {
    // Place near current viewport center
    const centerX = Math.max(0, (-panX + 400) / ppm);
    const centerY = Math.max(0, (-panY + 300) / ppm);
    addElement(type, centerX, centerY);
  };

  return (
    <div className="w-52 bg-white border-r border-gray-200 flex flex-col h-full overflow-hidden">
      <div className="px-3 pt-3 pb-2 border-b border-gray-100">
        <input
          type="text"
          placeholder="🔍 Search elements..."
          className="w-full text-xs border border-gray-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-green-400"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {search ? (
          <div className="p-2 space-y-1">
            {filtered.map((def) => (
              <button
                key={def.type}
                onClick={() => handleAdd(def.type)}
                className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-gray-700 hover:bg-green-50 rounded-md transition-colors text-left"
              >
                <span className="text-base">{def.icon}</span>
                <span>{def.label}</span>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="text-xs text-gray-400 px-2 py-4 text-center">No elements found</p>
            )}
          </div>
        ) : (
          CATEGORIES.map(({ id, label }) => {
            const items = ELEMENT_DEFS.filter(d => d.category === id);
            const isOpen = openCat === id;
            return (
              <div key={id}>
                <button
                  onClick={() => setOpenCat(isOpen ? ('' as ElementCategory) : id)}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  <span>{label}</span>
                  <span className="text-gray-400">{isOpen ? '▾' : '▸'}</span>
                </button>
                {isOpen && (
                  <div className="pb-1">
                    {items.map((def) => (
                      <button
                        key={def.type}
                        onClick={() => handleAdd(def.type)}
                        className="w-full flex items-center gap-2 px-4 py-1.5 text-xs text-gray-700 hover:bg-green-50 transition-colors text-left"
                        title={def.label}
                      >
                        <span className="text-sm leading-none">{def.icon}</span>
                        <span className="truncate">{def.label}</span>
                        <div
                          className="ml-auto w-3 h-3 rounded-sm shrink-0"
                          style={{ background: def.color }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
