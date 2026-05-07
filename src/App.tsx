import { lazy, Suspense } from 'react';
import { useGardenStore } from './store/useGardenStore';
import { Header } from './components/layout/Header';
import { ElementLibrary } from './components/layout/ElementLibrary';
import { PropertiesPanel } from './components/layout/PropertiesPanel';

const SetupScreen = lazy(() =>
  import('./components/setup/SetupScreen').then((module) => ({ default: module.SetupScreen }))
);
const Editor2D = lazy(() =>
  import('./components/editor2d/Editor2D').then((module) => ({ default: module.Editor2D }))
);
const Viewer3D = lazy(() =>
  import('./components/viewer3d/Viewer3D').then((module) => ({ default: module.Viewer3D }))
);

function LoadingPane() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-green-50 text-sm font-medium text-green-700">
      Loading...
    </div>
  );
}

export function App() {
  const { project, viewMode } = useGardenStore();

  if (!project) {
    return (
      <Suspense fallback={<LoadingPane />}>
        <SetupScreen />
      </Suspense>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        {viewMode === '2d' && <ElementLibrary />}
        <main className="flex-1 overflow-hidden relative">
          <Suspense fallback={<LoadingPane />}>
            {viewMode === '2d' ? <Editor2D /> : <Viewer3D />}
          </Suspense>
        </main>
        <PropertiesPanel />
      </div>
    </div>
  );
}

export default App;
