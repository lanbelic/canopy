import { lazy, Suspense, useState } from 'react';
import type { ProjectConfig } from '../../types/garden';
import { useGardenStore } from '../../store/useGardenStore';
import { NorthOrientationPicker } from './NorthOrientationPicker';

type Step = 'name' | 'location' | 'north' | 'boundary';

const STEPS: Step[] = ['name', 'location', 'north', 'boundary'];
const STEP_LABELS = ['Project', 'Location', 'Orientation', 'Boundary'];
const LocationPicker = lazy(() =>
  import('./LocationPicker').then((module) => ({ default: module.LocationPicker }))
);

export function SetupScreen() {
  const setProject = useGardenStore((s) => s.setProject);

  const [step, setStep] = useState<Step>('name');
  const [name, setName] = useState('My Garden');
  const [units, setUnits] = useState<'metric' | 'imperial'>('metric');
  const [location, setLocation] = useState<{ lat: number; lng: number }>({ lat: 52.37, lng: 4.9 });
  const [northAngle, setNorthAngle] = useState(0);
  const [boundaryType, setBoundaryType] = useState<'rectangle' | 'polygon'>('rectangle');
  const [boundaryW, setBoundaryW] = useState(10);
  const [boundaryH, setBoundaryH] = useState(8);

  const stepIndex = STEPS.indexOf(step);

  const handleNext = () => {
    if (step === 'boundary') {
      const project: ProjectConfig = {
        name,
        units,
        location,
        northAngle,
        boundary: {
          type: boundaryType,
          width: boundaryW,
          height: boundaryH,
        },
      };
      setProject(project);
    } else {
      setStep(STEPS[stepIndex + 1]);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) setStep(STEPS[stepIndex - 1]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="bg-green-600 px-6 py-4">
          <h1 className="text-white text-xl font-semibold">🌿 Canopy</h1>
          <p className="text-green-100 text-sm mt-0.5">Garden Planning Tool</p>
        </div>

        {/* Step indicator */}
        <div className="flex px-6 pt-4 gap-2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex-1 flex flex-col items-center gap-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold
                ${i < stepIndex ? 'bg-green-500 text-white' : i === stepIndex ? 'bg-green-600 text-white ring-2 ring-green-200' : 'bg-gray-100 text-gray-400'}`}>
                {i < stepIndex ? '✓' : i + 1}
              </div>
              <span className={`text-xs ${i === stepIndex ? 'text-green-700 font-medium' : 'text-gray-400'}`}>
                {STEP_LABELS[i]}
              </span>
            </div>
          ))}
        </div>

        <div className="px-6 py-5 min-h-64">
          {step === 'name' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-800">Project Details</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Garden name</label>
                <input
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My Dutch Garden"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Units</label>
                <div className="flex gap-3">
                  {(['metric', 'imperial'] as const).map((u) => (
                    <button
                      key={u}
                      onClick={() => setUnits(u)}
                      className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors
                        ${units === u ? 'bg-green-600 text-white border-green-600' : 'border-gray-300 text-gray-600 hover:border-green-400'}`}
                    >
                      {u === 'metric' ? 'Metric (m)' : 'Imperial (ft)'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 'location' && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-gray-800">Garden Location</h2>
              <Suspense fallback={<div className="h-52 rounded-lg bg-green-50" />}>
                <LocationPicker value={location} onChange={setLocation} />
              </Suspense>
            </div>
          )}

          {step === 'north' && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-gray-800">North Orientation</h2>
              <NorthOrientationPicker value={northAngle} onChange={setNorthAngle} />
            </div>
          )}

          {step === 'boundary' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-800">Garden Boundary</h2>
              <div className="flex gap-3">
                {(['rectangle'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setBoundaryType(t)}
                    className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors
                      ${boundaryType === t ? 'bg-green-600 text-white border-green-600' : 'border-gray-300 text-gray-600'}`}
                  >
                    Rectangle
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Width ({units === 'metric' ? 'm' : 'ft'})
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={0.5}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                    value={boundaryW}
                    onChange={(e) => setBoundaryW(parseFloat(e.target.value) || 1)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Height ({units === 'metric' ? 'm' : 'ft'})
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={0.5}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                    value={boundaryH}
                    onChange={(e) => setBoundaryH(parseFloat(e.target.value) || 1)}
                  />
                </div>
              </div>
              <div className="bg-green-50 rounded-lg p-3 text-sm text-green-700">
                Garden size: {boundaryW} × {boundaryH} {units === 'metric' ? 'm' : 'ft'}
                {units === 'metric' && ` (${(boundaryW * boundaryH).toFixed(0)} m²)`}
              </div>
            </div>
          )}
        </div>

        {/* Footer buttons */}
        <div className="px-6 pb-6 flex gap-3">
          {stepIndex > 0 && (
            <button
              onClick={handleBack}
              className="flex-1 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={step === 'name' && !name.trim()}
            className="flex-1 py-2.5 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {step === 'boundary' ? '🌱 Start Designing' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}
