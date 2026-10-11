import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Volume2, VolumeX, Zap, Trophy, Clock, LogOut } from 'lucide-react';
import { CheckpointData, CheckpointRaceState, RacingDiagnostics } from '../../types/racing';
import { CIRCUIT_SPLINE_POINTS, getCircuitSvgData } from '../../game/racing/trackGenerator';

export interface RacingHUDProps {
  currentSpeed: number;
  maxSpeed: number;
  trackProgress: number; // 0.0 to 1.0
  checkpoints: CheckpointData[];
  currentCheckpointIndex: number;
  checkpointRaceState?: CheckpointRaceState;
  elapsedTime: number; // in seconds
  score: number;
  xpEarned: number;
  isMuted: boolean;
  topicName: string;
  diagnostics?: RacingDiagnostics | null;
  showDiagnostics?: boolean;
  onToggleDiagnostics?: () => void;
  onPause: () => void;
  onToggleMute: () => void;
  onQuitRequest?: () => void;
  // Mobile control callbacks
  onMobileAccelerateStart: () => void;
  onMobileAccelerateEnd: () => void;
  onMobileBrakeStart: () => void;
  onMobileBrakeEnd: () => void;
  onMobileSteerLeftStart: () => void;
  onMobileSteerLeftEnd: () => void;
  onMobileSteerRightStart: () => void;
  onMobileSteerRightEnd: () => void;
}

export const RacingHUD: React.FC<RacingHUDProps> = ({
  currentSpeed,
  maxSpeed,
  trackProgress,
  checkpoints,
  currentCheckpointIndex,
  checkpointRaceState = 'RACING',
  elapsedTime,
  score,
  xpEarned,
  isMuted,
  topicName,
  diagnostics,
  showDiagnostics = false,
  onToggleDiagnostics,
  onPause,
  onToggleMute,
  onQuitRequest,
  onMobileAccelerateStart,
  onMobileAccelerateEnd,
  onMobileBrakeStart,
  onMobileBrakeEnd,
  onMobileSteerLeftStart,
  onMobileSteerLeftEnd,
  onMobileSteerRightStart,
  onMobileSteerRightEnd,
}) => {
  // Developer diagnostics check (hidden from production by default)
  const isDevMode = typeof window !== 'undefined' && (
    Boolean((window as any).__LQ_ENABLE_DEV) || 
    new URLSearchParams(window.location.search).get('dev') === '1'
  );

  // Format elapsed time MM:SS
  const mins = Math.floor(elapsedTime / 60);
  const secs = Math.floor(elapsedTime % 60);
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  // Mathematical projection of the exact 3.3km irregular closed circuit onto the 2D minimap
  const circuitCurve = useMemo(
    () => new THREE.CatmullRomCurve3(CIRCUIT_SPLINE_POINTS, true, 'centripetal'),
    []
  );

  const svgData = useMemo(() => getCircuitSvgData(circuitCurve), [circuitCurve]);

  // Speedometer arc gauge active segments (7 total segments)
  const speedRatio = Math.min(1, currentSpeed / (maxSpeed || 175));
  const activeSegments = Math.round(speedRatio * 7);

  // Real-time coordinates for Player on the irregular minimap
  const playerMapPos = svgData.projectProgress(trackProgress);

  return (
    <div className="absolute inset-0 pointer-events-none select-none flex flex-col justify-between p-3 sm:p-5 z-20">
      
      {/* 1. TOP HEADER ROW */}
      <div className="flex items-start justify-between w-full relative z-60">
        
        {/* UPPER-LEFT RACE STATUS PANEL (Directly matching Reference Image B) */}
        <div className="flex items-center space-x-2 pointer-events-auto">
          {/* Blue Square Pause Button */}
          <button
            onClick={onPause}
            className="w-12 h-12 sm:w-14 sm:h-14 bg-[#1d4ed8] hover:bg-[#1e40af] text-white rounded-xl border-3 border-white shadow-2xl flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
            title="Pause Race (Esc or P)"
          >
            <div className="flex items-center space-x-1.5">
              <div className="w-1.5 h-6 bg-white rounded-xs"></div>
              <div className="w-1.5 h-6 bg-white rounded-xs"></div>
            </div>
          </button>

          {/* White Status Card (No. 3 | 1/1 | Checkpoint | Timer) */}
          <div className="bg-white/95 backdrop-blur-md rounded-xl border-2 border-[#1e293b] shadow-2xl px-3 py-1.5 flex items-center space-x-3 text-[#0f172a]">
            {/* Position */}
            <div className="border-r border-slate-300 pr-2.5">
              <span className="text-[10px] font-black uppercase text-slate-500 block leading-none">Pos</span>
              <span className="text-sm sm:text-base font-black text-[#1d4ed8]">No. 3</span>
            </div>

            {/* Checkpoint Counter */}
            <div className="border-r border-slate-300 pr-2.5">
              <span className="text-[10px] font-black uppercase text-slate-500 block leading-none">Checkpoint</span>
              <span className="text-sm sm:text-base font-black text-[#0f172a]">
                {Math.min(currentCheckpointIndex + 1, checkpoints.length)}/{checkpoints.length}
              </span>
            </div>

            {/* Orange Clock Timer */}
            <div className="flex items-center space-x-1.5">
              <div className="w-6 h-6 rounded-full bg-[#f59e0b] border border-amber-600 flex items-center justify-center">
                <Clock className="w-3.5 h-3.5 text-white stroke-[3]" />
              </div>
              <span className="text-sm sm:text-base font-black font-mono tracking-tight text-[#0f172a]">
                {timeFormatted}
              </span>
            </div>
          </div>

          {/* Audio Toggle */}
          <button
            onClick={onToggleMute}
            className="w-10 h-10 bg-black/55 hover:bg-black/75 backdrop-blur-md text-white rounded-xl border border-white/30 flex items-center justify-center transition-colors cursor-pointer shadow-md"
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
          </button>

          {/* Dev Diagnostics Toggle Button (Only if explicitly enabled via __LQ_ENABLE_DEV or ?dev=1) */}
          {isDevMode && onToggleDiagnostics && (
            <button
              onClick={onToggleDiagnostics}
              className={`h-10 px-2.5 rounded-xl border text-[10px] sm:text-xs font-black uppercase tracking-wider backdrop-blur-md cursor-pointer transition-all flex items-center justify-center ${
                showDiagnostics 
                  ? 'bg-amber-500/90 text-black border-amber-300 shadow-md' 
                  : 'bg-black/55 text-slate-300 border-white/30 hover:bg-black/75'
              }`}
              title="Toggle Authoritative Gameplay Diagnostics"
            >
              DEV
            </button>
          )}
        </div>

        {/* AUTHORITATIVE DEVELOPER DIAGNOSTICS OVERLAY (Hidden in normal gameplay; only in dev mode) */}
        {isDevMode && showDiagnostics && diagnostics && (
          <div className="absolute top-16 left-3 sm:left-5 z-30 pointer-events-auto bg-black/85 backdrop-blur-md border border-amber-500/60 rounded-xl p-3 text-[10px] sm:text-xs font-mono text-slate-200 shadow-2xl max-w-xs space-y-1">
            <div className="flex items-center justify-between border-b border-amber-500/40 pb-1 font-bold text-amber-400">
              <span>SIMULATION DIAGNOSTICS</span>
              <span className={`px-1.5 py-0.5 rounded text-[9px] ${diagnostics.isMovementLocked ? 'bg-red-600 text-white animate-pulse' : 'bg-emerald-600 text-white'}`}>
                {diagnostics.isMovementLocked ? 'LOCKED' : 'UNLOCKED'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Race State:</span>
              <span className="font-bold text-white">{diagnostics.raceState}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Checkpoint:</span>
              <span className="text-sky-300 font-bold">{diagnostics.checkpointSequence} / {diagnostics.totalCheckpoints} ({diagnostics.checkpointId})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Track Progress:</span>
              <span>{diagnostics.trackProgress.toFixed(4)} (Stop: {diagnostics.stopLineProgress.toFixed(4)})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Dist to Stop Line:</span>
              <span className={`font-bold ${diagnostics.distanceToStopMeters < 15 ? 'text-amber-400' : 'text-slate-200'}`}>
                {diagnostics.distanceToStopMeters.toFixed(1)} m
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Speedometer:</span>
              <span className="font-bold text-yellow-300">{diagnostics.speedKmH} km/h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">World Pos:</span>
              <span className="text-[9px]">({diagnostics.worldPosition.x}, {diagnostics.worldPosition.y}, {diagnostics.worldPosition.z})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Barrier Beam:</span>
              <span className={`font-bold ${diagnostics.barrierHeight > 5 ? 'text-emerald-400' : 'text-red-400'}`}>
                {diagnostics.barrierHeight.toFixed(1)}m ({diagnostics.barrierColor})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Quiz Active:</span>
              <span className={diagnostics.isQuizActive ? 'text-amber-400 font-bold' : 'text-slate-500'}>
                {diagnostics.isQuizActive ? 'YES' : 'NO'}
              </span>
            </div>
          </div>
        )}

        {/* TOP CENTER: STATUS & QUEST NOTIFICATIONS */}
        <div className="flex flex-col items-center pointer-events-auto">
          {/* Dynamic Checkpoint State Banners */}
          {checkpointRaceState === 'APPROACHING_CHECKPOINT' && (
            <div className="mb-1.5 px-4 py-1.5 rounded-full bg-amber-500/95 text-black border-2 border-yellow-200 font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center space-x-2 shadow-2xl animate-bounce">
              <span>⚠️</span>
              <span>Checkpoint Ahead — Prepare to Stop!</span>
            </div>
          )}
          {checkpointRaceState === 'BRAKING_FOR_CHECKPOINT' && (
            <div className="mb-1.5 px-4 py-1.5 rounded-full bg-red-600/95 text-white border-2 border-red-200 font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center space-x-2 shadow-2xl animate-pulse">
              <span>🛑</span>
              <span>Automatic Braking — Decelerating to Barrier</span>
            </div>
          )}
          {checkpointRaceState === 'STOPPED_AT_CHECKPOINT' && (
            <div className="mb-1.5 px-4 py-1.5 rounded-full bg-blue-600/95 text-white border-2 border-blue-200 font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center space-x-2 shadow-2xl">
              <span>🛑</span>
              <span>Motorcycle Stopped — Loading Quiz...</span>
            </div>
          )}
          {checkpointRaceState === 'BARRIER_OPENING' && (
            <div className="mb-1.5 px-4 py-1.5 rounded-full bg-emerald-600/95 text-white border-2 border-emerald-200 font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center space-x-2 shadow-2xl animate-bounce">
              <span>✅</span>
              <span>Barrier Unlocked — Accelerate!</span>
            </div>
          )}

          {/* Standard Quest Pill */}
          <div className="hidden md:flex flex-col items-center">
            <div className="px-4 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/30 text-white flex items-center space-x-2 shadow-2xl">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-[11px] font-black tracking-wider uppercase text-slate-300">Quest:</span>
              <span className="text-xs font-black text-amber-300 truncate max-w-xs">{topicName}</span>
            </div>
            
            <div className="mt-1 flex items-center space-x-3 text-xs font-black text-white drop-shadow-md">
              <span className="flex items-center space-x-1 text-yellow-300">
                <Trophy className="w-3.5 h-3.5 fill-yellow-400" />
                <span>{score} PTS</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1 text-emerald-300">
                <Zap className="w-3.5 h-3.5 fill-emerald-400" />
                <span>+{xpEarned} XP</span>
              </span>
            </div>
          </div>
        </div>

        {/* UPPER-RIGHT MINIMAP (Actual Irregular Closed Circuit matching Reference Image B!) */}
        <div className="pointer-events-auto bg-black/60 backdrop-blur-md rounded-2xl border-2 border-white/60 p-2 sm:p-2.5 shadow-2xl flex flex-col items-center">
          <div className="text-[9px] font-black tracking-widest text-slate-300 uppercase mb-1">
            CIRCUIT MAP
          </div>
          
          <svg className="w-24 h-24 sm:w-28 sm:h-28" viewBox="0 0 100 100">
            {/* The exact irregular closed circuit track outline derived from the 3D spline */}
            <path
              d={svgData.pathD}
              fill="none"
              stroke="#ffffff"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.95"
            />
            {/* Inner Curbs accent line */}
            <path
              d={svgData.pathD}
              fill="none"
              stroke="#0284c7"
              strokeWidth="1.8"
              opacity="0.6"
            />

            {/* Checkpoint Markers positioned mathematically along the irregular circuit */}
            {checkpoints.map((chk, i) => {
              const chkPos = svgData.projectProgress(chk.trackProgress);
              const isCompleted = chk.status === 'completed';
              const isCurrent = i === currentCheckpointIndex;
              return (
                <circle
                  key={chk.id}
                  cx={chkPos.x}
                  cy={chkPos.y}
                  r={isCurrent ? 3.5 : 2.2}
                  fill={isCompleted ? '#10b981' : isCurrent ? '#ef4444' : '#94a3b8'}
                  stroke="#ffffff"
                  strokeWidth="0.8"
                />
              );
            })}

            {/* Finish Line Checkered Marker at t=0.995 */}
            {(() => {
              const finishPos = svgData.projectProgress(0.995);
              return (
                <circle cx={finishPos.x} cy={finishPos.y} r="3.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />
              );
            })()}

            {/* Competitor AI Bikes on map (ahead of player) */}
            {(() => {
              const ai1Pos = svgData.projectProgress((trackProgress + 0.035) % 1.0);
              const ai2Pos = svgData.projectProgress((trackProgress + 0.055) % 1.0);
              return (
                <g>
                  <circle cx={ai1Pos.x} cy={ai1Pos.y} r="2.8" fill="#ef4444" stroke="#ffffff" strokeWidth="0.6" />
                  <circle cx={ai2Pos.x} cy={ai2Pos.y} r="2.8" fill="#38bdf8" stroke="#ffffff" strokeWidth="0.6" />
                </g>
              );
            })()}

            {/* Player Location Marker (Glowing Yellow Indicator) */}
            <g>
              <circle cx={playerMapPos.x} cy={playerMapPos.y} r="5" fill="#facc15" opacity="0.6" className="animate-ping" />
              <circle cx={playerMapPos.x} cy={playerMapPos.y} r="4.2" fill="#facc15" stroke="#1e293b" strokeWidth="1.5" />
            </g>
          </svg>
        </div>

      </div>

      {/* 2. BOTTOM CONTROLS & SPEEDOMETER ROW */}
      <div className="flex items-end justify-between w-full">
        
        {/* LOWER-LEFT: TOUCH STEERING (Mobile) & DESKTOP CONTROLS HINT */}
        <div className="pointer-events-auto flex flex-col space-y-2">
          {/* Desktop Controls Guide Banner */}
          <div className="hidden sm:inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md border border-white/20 text-[11px] font-bold text-white shadow-xl">
            <span className="px-1.5 py-0.5 rounded bg-white/20 text-yellow-300 font-mono font-black">W / ↑</span>
            <span>Gas</span>
            <span className="px-1.5 py-0.5 rounded bg-white/20 text-red-300 font-mono font-black">S / ↓</span>
            <span>Brake</span>
            <span className="px-1.5 py-0.5 rounded bg-white/20 text-sky-300 font-mono font-black">A / D</span>
            <span>Steer</span>
          </div>

          {/* Mobile Steering Touch Button (Circular horn/steering pad as in Reference Image B) */}
          <div className="flex sm:hidden items-center space-x-3">
            <button
              onTouchStart={onMobileSteerLeftStart}
              onTouchEnd={onMobileSteerLeftEnd}
              onMouseDown={onMobileSteerLeftStart}
              onMouseUp={onMobileSteerLeftEnd}
              className="w-16 h-16 rounded-full bg-black/50 active:bg-[#0284c7] backdrop-blur-md border-2 border-white/60 text-white font-black text-2xl flex items-center justify-center shadow-2xl transition-transform active:scale-95 cursor-pointer"
            >
              ◀
            </button>
            <button
              onTouchStart={onMobileSteerRightStart}
              onTouchEnd={onMobileSteerRightEnd}
              onMouseDown={onMobileSteerRightStart}
              onMouseUp={onMobileSteerRightEnd}
              className="w-16 h-16 rounded-full bg-black/50 active:bg-[#0284c7] backdrop-blur-md border-2 border-white/60 text-white font-black text-2xl flex items-center justify-center shadow-2xl transition-transform active:scale-95 cursor-pointer"
            >
              ▶
            </button>
          </div>
        </div>

        {/* LOWER-RIGHT: RACING SPEEDOMETER & PEDALS (Directly matching Reference Image B!) */}
        <div className="pointer-events-auto flex items-end space-x-3 sm:space-x-4">
          
          {/* Mobile Touch Pedals (Brake & Throttle) */}
          <div className="flex sm:hidden items-center space-x-2.5">
            {/* Brake Pedal */}
            <button
              onTouchStart={onMobileBrakeStart}
              onTouchEnd={onMobileBrakeEnd}
              onMouseDown={onMobileBrakeStart}
              onMouseUp={onMobileBrakeEnd}
              className="w-14 h-16 rounded-2xl bg-red-600/85 active:bg-red-700 backdrop-blur-md border-2 border-white text-white font-black text-xs flex flex-col items-center justify-center shadow-2xl transition-transform active:scale-95 cursor-pointer"
            >
              <span className="text-lg">🛑</span>
              <span>BRAKE</span>
            </button>

            {/* Accelerator Pedal */}
            <button
              onTouchStart={onMobileAccelerateStart}
              onTouchEnd={onMobileAccelerateEnd}
              onMouseDown={onMobileAccelerateStart}
              onMouseUp={onMobileAccelerateEnd}
              className="w-14 h-18 rounded-2xl bg-emerald-600/90 active:bg-emerald-700 backdrop-blur-md border-2 border-white text-white font-black text-xs flex flex-col items-center justify-center shadow-2xl transition-transform active:scale-95 cursor-pointer"
            >
              <span className="text-xl">⚡</span>
              <span>GAS</span>
            </button>
          </div>

          {/* Speedometer & Pedal Pad Assembly (Matching Reference Image B!) */}
          <div className="flex items-end space-x-2">
            
            {/* Radial Speedometer Gauge */}
            <div className="flex flex-col items-end">
              {/* Digital Speed Value */}
              <div className="text-right mb-1">
                <span className="text-3xl sm:text-4xl font-black italic tracking-tighter text-white drop-shadow-[0_2px_5px_rgba(0,0,0,0.9)] font-mono">
                  {currentSpeed}
                </span>
                <span className="text-xs sm:text-sm font-black text-white ml-1.5 uppercase drop-shadow-md">
                  km/h
                </span>
              </div>

              {/* Curved Radial Tachometer Arc (Matching Reference Images) */}
              <div className="relative w-32 h-12 sm:w-36 sm:h-14">
                <svg viewBox="0 0 140 55" className="w-full h-full">
                  {/* Gauge Arc Segments: 4 Green, 2 Yellow, 1 Red */}
                  {[
                    { d: "M 10,48 A 45,45 0 0,1 24,32", color: "#10b981", active: activeSegments >= 1 },
                    { d: "M 28,28 A 45,45 0 0,1 46,18", color: "#10b981", active: activeSegments >= 2 },
                    { d: "M 50,16 A 45,45 0 0,1 70,12", color: "#10b981", active: activeSegments >= 3 },
                    { d: "M 74,12 A 45,45 0 0,1 94,14", color: "#10b981", active: activeSegments >= 4 },
                    { d: "M 98,15 A 45,45 0 0,1 114,24", color: "#facc15", active: activeSegments >= 5 },
                    { d: "M 118,26 A 45,45 0 0,1 128,38", color: "#f59e0b", active: activeSegments >= 6 },
                    { d: "M 130,41 A 45,45 0 0,1 135,50", color: "#ef4444", active: activeSegments >= 7 },
                  ].map((seg, idx) => (
                    <path
                      key={idx}
                      d={seg.d}
                      fill="none"
                      stroke={seg.active ? seg.color : "#475569"}
                      strokeWidth="8"
                      strokeLinecap="round"
                      opacity={seg.active ? 1 : 0.35}
                      className="transition-colors duration-150"
                    />
                  ))}
                </svg>
              </div>
            </div>

            {/* Desktop Pedal Icons (Visual matching Image B bottom-right pads) */}
            <div className="hidden sm:flex items-center space-x-1.5 bg-black/65 backdrop-blur-md p-1.5 rounded-xl border border-white/30 shadow-2xl">
              {/* Dotted Accelerator Pad */}
              <div className="w-9 h-12 rounded-lg bg-slate-200 border border-slate-400 flex flex-col items-center justify-center space-y-1 p-1">
                <div className="flex space-x-1">
                  <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                  <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                </div>
                <div className="flex space-x-1">
                  <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                  <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                </div>
                <div className="flex space-x-1">
                  <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                  <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                </div>
              </div>

              {/* Ribbed Brake Pad */}
              <div className="w-10 h-10 rounded-lg bg-slate-200 border border-slate-400 flex flex-col items-center justify-center space-y-1 p-1">
                <div className="w-6 h-0.5 bg-slate-700 rounded-full"></div>
                <div className="w-6 h-0.5 bg-slate-700 rounded-full"></div>
                <div className="w-6 h-0.5 bg-slate-700 rounded-full"></div>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
