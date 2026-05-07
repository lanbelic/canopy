import { useRef, useEffect, useState, useCallback } from 'react';
import { useGardenStore } from '../../store/useGardenStore';
import SunCalc from 'suncalc';

interface Props {
  sunInfo: { azimuthDeg: number; altitudeDeg: number };
}

export function SunControls3D({ sunInfo }: Props) {
  const { sunConfig, setSunConfig, project, showShadows, toggleShadows } = useGardenStore();
  const animRef = useRef<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const lat = project?.location.lat ?? 52.37;
  const lng = project?.location.lng ?? 4.9;

  // Compute sunrise/sunset for the day
  const times = SunCalc.getTimes(new Date(sunConfig.date), lat, lng);
  const sunriseH = times.sunrise.getHours() + times.sunrise.getMinutes() / 60;
  const sunsetH = times.sunset.getHours() + times.sunset.getMinutes() / 60;

  // Time as decimal hours for slider
  const [hm] = sunConfig.time.split(':').map(Number);
  const currentH = (hm || 12);

  const setTime = useCallback((h: number) => {
    const hours = Math.floor(h);
    const mins = Math.round((h - hours) * 60);
    setSunConfig({ time: `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}` });
  }, [setSunConfig]);

  const startPlay = useCallback(() => {
    setIsPlaying(true);
    const startH = sunriseH;
    const endH = sunsetH;
    const duration = 10000; // 10 seconds for full day sweep
    const startTime = performance.now();
    const animate = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const h = startH + t * (endH - startH);
      setTime(h);
      if (t < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        setIsPlaying(false);
      }
    };
    animRef.current = requestAnimationFrame(animate);
  }, [setTime, sunriseH, sunsetH]);

  const stopPlay = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    setIsPlaying(false);
  };

  useEffect(() => () => { if (animRef.current) cancelAnimationFrame(animRef.current); }, []);

  const isDay = sunInfo.altitudeDeg > 0;

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-gray-900/80 backdrop-blur-sm text-white px-4 py-3">
      <div className="flex items-center gap-4 flex-wrap">
        {/* Sun info */}
        <div className="flex items-center gap-2 text-xs shrink-0">
          <span className={`text-lg ${isDay ? 'text-yellow-300' : 'text-blue-300'}`}>
            {isDay ? '☀️' : '🌙'}
          </span>
          <div>
            <div className="font-medium">{sunConfig.time}</div>
            <div className="text-gray-400 text-xs">
              {isDay ? `Az: ${sunInfo.azimuthDeg.toFixed(0)}° · Alt: ${sunInfo.altitudeDeg.toFixed(0)}°` : 'Below horizon'}
            </div>
          </div>
        </div>

        <div className="w-px h-8 bg-gray-600" />

        {/* Date */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-400">Date</label>
          <input
            type="date"
            className="bg-gray-800 text-white text-xs rounded px-2 py-1 border border-gray-600 focus:outline-none focus:border-green-500"
            value={sunConfig.date}
            onChange={(e) => setSunConfig({ date: e.target.value })}
          />
        </div>

        {/* Time slider */}
        <div className="flex-1 min-w-32 flex items-center gap-2">
          <span className="text-xs text-gray-400 w-14 text-right">
            {String(Math.floor(sunriseH)).padStart(2,'0')}:{String(Math.round((sunriseH%1)*60)).padStart(2,'0')}
          </span>
          <input
            type="range"
            min={sunriseH - 1}
            max={sunsetH + 1}
            step={0.083}
            className="flex-1 accent-yellow-400"
            value={currentH}
            onChange={(e) => setTime(parseFloat(e.target.value))}
          />
          <span className="text-xs text-gray-400 w-14">
            {String(Math.floor(sunsetH)).padStart(2,'0')}:{String(Math.round((sunsetH%1)*60)).padStart(2,'0')}
          </span>
        </div>

        {/* Play button */}
        <button
          onClick={isPlaying ? stopPlay : startPlay}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-yellow-500 hover:bg-yellow-400 text-white font-bold text-sm transition-colors"
          title={isPlaying ? 'Stop' : 'Play day animation'}
        >
          {isPlaying ? '⏹' : '▶'}
        </button>

        {/* Shadow toggle */}
        <button
          onClick={toggleShadows}
          className={`text-xs px-3 py-1.5 rounded-md border transition-colors
            ${showShadows ? 'border-yellow-500 text-yellow-400' : 'border-gray-600 text-gray-400'}`}
        >
          Shadows {showShadows ? 'on' : 'off'}
        </button>
      </div>
    </div>
  );
}
