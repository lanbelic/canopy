import { useGardenStore } from '../../store/useGardenStore';
import { exportProject, importProject } from '../../utils/fileIO';
import type { GardenState } from '../../types/garden';

export function Header() {
  const store = useGardenStore();
  const { project, viewMode, setViewMode, loadState } = store;

  const handleExport = () => {
    exportProject(store as unknown as GardenState, project?.name ?? 'garden');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.canopy.json,.gardencraft.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const data = await importProject(file);
        loadState(data);
      } catch {
        alert('Failed to load file. Please check it is a valid Canopy JSON file.');
      }
    };
    input.click();
  };

  return (
    <header className="h-12 bg-white border-b border-gray-200 flex items-center px-4 gap-4 shrink-0">
      <div className="flex items-center gap-2">
        <span className="text-green-600 text-lg">🌿</span>
        <span className="font-semibold text-gray-800 text-sm">Canopy</span>
        {project?.name && (
          <>
            <span className="text-gray-300">|</span>
            <span className="text-gray-500 text-sm truncate max-w-40">{project.name}</span>
          </>
        )}
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        <button
          onClick={handleImport}
          className="px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
        >
          Import
        </button>
        <button
          onClick={handleExport}
          className="px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
        >
          Export
        </button>

        <div className="flex rounded-md border border-gray-300 overflow-hidden">
          <button
            onClick={() => setViewMode('2d')}
            className={`px-3 py-1.5 text-xs font-semibold transition-colors
              ${viewMode === '2d' ? 'bg-green-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            2D
          </button>
          <button
            onClick={() => setViewMode('3d')}
            className={`px-3 py-1.5 text-xs font-semibold transition-colors
              ${viewMode === '3d' ? 'bg-green-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            3D
          </button>
        </div>
      </div>
    </header>
  );
}
