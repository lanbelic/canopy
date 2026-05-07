import { useGardenStore } from './store/useGardenStore';
import { SetupScreen } from './components/setup/SetupScreen';
import { Header } from './components/layout/Header';
import { ElementLibrary } from './components/layout/ElementLibrary';
import { PropertiesPanel } from './components/layout/PropertiesPanel';
import { Editor2D } from './components/editor2d/Editor2D';
import { Viewer3D } from './components/viewer3d/Viewer3D';

export function App() {
  const { project, viewMode } = useGardenStore();

  if (!project) {
    return <SetupScreen />;
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        {viewMode === '2d' && <ElementLibrary />}
        <main className="flex-1 overflow-hidden relative">
          {viewMode === '2d' ? <Editor2D /> : <Viewer3D />}
        </main>
        <PropertiesPanel />
      </div>
    </div>
  );
}

export default App;
