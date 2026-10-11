import React from 'react';
import { QuestionVisual } from '../../types';
import { FractionVisual } from './FractionVisual';
import { Zap, Sun, Droplets, Cpu, Magnet, ArrowRight, ArrowDown } from 'lucide-react';

interface ConceptVisualRendererProps {
  visual?: QuestionVisual;
  className?: string;
}

export const ConceptVisualRenderer: React.FC<ConceptVisualRendererProps> = ({ visual, className = '' }) => {
  if (!visual) return null;

  const { type, title, labels = [], steps = [], diagramState } = visual;

  // Fraction types delegate cleanly to FractionVisual
  if (type === 'fraction_bar' || type === 'pizza_circle' || type === 'grid' || type === 'number_line' || type === 'context_item') {
    return <FractionVisual visual={visual} className={className} />;
  }

  return (
    <div className={`p-4 bg-white rounded-3xl border-2 border-[#E5E7EB] shadow-xs flex flex-col items-center justify-center my-3 transition-all ${className}`}>
      {title && (
        <span className="text-xs font-black uppercase tracking-wider text-[#1CB0F6] bg-[#DFF5FF] px-3 py-1 rounded-full border border-[#BAE6FD] mb-3">
          {title}
        </span>
      )}

      {/* 1. ELECTRIC CIRCUIT DIAGRAM */}
      {type === 'electric_circuit' && (
        <div className="w-full max-w-sm flex flex-col items-center p-3 bg-slate-900 rounded-2xl text-white">
          <svg viewBox="0 0 320 180" className="w-full h-44">
            {/* Battery / Cell */}
            <rect x="40" y="65" width="45" height="50" rx="4" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
            <rect x="35" y="80" width="5" height="20" fill="#CBD5E1" />
            <rect x="85" y="83" width="7" height="14" rx="2" fill="#E2E8F0" />
            {/* Terminal Labels */}
            <text x="47" y="95" fill="#EF4444" fontSize="14" fontWeight="bold">-</text>
            <text x="70" y="95" fill="#10B981" fontSize="14" fontWeight="bold">+</text>

            {/* Circuit Wire Loop */}
            <path
              d="M 85 90 L 140 90 L 140 40 L 250 40 L 250 80"
              fill="none"
              stroke={diagramState === 'closed_switch' ? '#F59E0B' : '#64748B'}
              strokeWidth="4"
              strokeDasharray={diagramState === 'closed_switch' ? '6,3' : 'none'}
              className={diagramState === 'closed_switch' ? 'animate-pulse' : ''}
            />
            <path
              d="M 250 100 L 250 140 L 40 140 L 40 90"
              fill="none"
              stroke={diagramState === 'closed_switch' ? '#F59E0B' : '#64748B'}
              strokeWidth="4"
              strokeDasharray={diagramState === 'closed_switch' ? '6,3' : 'none'}
              className={diagramState === 'closed_switch' ? 'animate-pulse' : ''}
            />

            {/* Switch on top wire */}
            <g transform="translate(170, 32)">
              <circle cx="0" cy="8" r="4" fill="#94A3B8" />
              <circle cx="35" cy="8" r="4" fill="#94A3B8" />
              {diagramState === 'closed_switch' ? (
                <line x1="0" y1="8" x2="35" y2="8" stroke="#10B981" strokeWidth="3" />
              ) : (
                <line x1="0" y1="8" x2="28" y2="-12" stroke="#EF4444" strokeWidth="3" />
              )}
            </g>

            {/* Light Bulb */}
            <g transform="translate(250, 90)">
              {/* Glow when closed */}
              {diagramState === 'closed_switch' && (
                <circle cx="0" cy="0" r="28" fill="#FDE047" opacity="0.35" className="animate-ping" />
              )}
              <circle
                cx="0"
                cy="0"
                r="16"
                fill={diagramState === 'closed_switch' ? '#FACC15' : '#334155'}
                stroke="#F1F5F9"
                strokeWidth="2"
              />
              <path d="M -6 -4 Q 0 -12 6 -4 Q 0 4 -6 -4" fill="none" stroke="#EA580C" strokeWidth="1.5" />
              <rect x="-6" y="14" width="12" height="6" fill="#94A3B8" rx="1" />
            </g>

            {/* Current Flow Indicators */}
            {diagramState === 'closed_switch' && (
              <text x="145" y="24" fill="#FBBF24" fontSize="10" fontWeight="bold">Current Flow →</text>
            )}
          </svg>
          <div className="flex justify-between w-full text-[11px] font-bold text-slate-300 px-2 mt-1">
            <span className="text-emerald-400">Cell: 1.5V DC</span>
            <span className={diagramState === 'closed_switch' ? 'text-amber-300' : 'text-rose-400'}>
              {diagramState === 'closed_switch' ? '● Closed Circuit (Current Flows)' : '○ Open Circuit (No Current)'}
            </span>
            <span className={diagramState === 'closed_switch' ? 'text-yellow-400' : 'text-slate-400'}>
              {diagramState === 'closed_switch' ? 'Bulb ON 💡' : 'Bulb OFF'}
            </span>
          </div>
        </div>
      )}

      {/* 2. MAGNET POLES (ATTRACTION / REPULSION) */}
      {type === 'magnet_poles' && (
        <div className="w-full max-w-sm flex flex-col items-center p-4 bg-slate-50 rounded-2xl border border-slate-200">
          <svg viewBox="0 0 300 120" className="w-full h-32">
            {/* Magnet A */}
            <g transform="translate(30, 40)">
              <rect x="0" y="0" width="45" height="40" fill="#3B82F6" rx="4" />
              <text x="22" y="25" fill="white" fontSize="14" fontWeight="black" textAnchor="middle">S</text>
              <rect x="45" y="0" width="45" height="40" fill="#EF4444" rx="4" />
              <text x="67" y="25" fill="white" fontSize="14" fontWeight="black" textAnchor="middle">N</text>
            </g>

            {/* Force Arrows */}
            {diagramState === 'repel' ? (
              <g transform="translate(130, 60)">
                <path d="M 0 -8 L -15 0 L 0 8 Z" fill="#EF4444" />
                <path d="M 40 -8 L 55 0 L 40 8 Z" fill="#EF4444" />
                <text x="20" y="-12" fill="#DC2626" fontSize="11" fontWeight="bold" textAnchor="middle">REPEL</text>
              </g>
            ) : (
              <g transform="translate(130, 60)">
                <path d="M -15 -8 L 0 0 L -15 8 Z" fill="#10B981" />
                <path d="M 55 -8 L 40 0 L 55 8 Z" fill="#10B981" />
                <text x="20" y="-12" fill="#059669" fontSize="11" fontWeight="bold" textAnchor="middle">ATTRACT</text>
              </g>
            )}

            {/* Magnet B */}
            <g transform="translate(180, 40)">
              {diagramState === 'repel' ? (
                <>
                  <rect x="0" y="0" width="45" height="40" fill="#EF4444" rx="4" />
                  <text x="22" y="25" fill="white" fontSize="14" fontWeight="black" textAnchor="middle">N</text>
                  <rect x="45" y="0" width="45" height="40" fill="#3B82F6" rx="4" />
                  <text x="67" y="25" fill="white" fontSize="14" fontWeight="black" textAnchor="middle">S</text>
                </>
              ) : (
                <>
                  <rect x="0" y="0" width="45" height="40" fill="#3B82F6" rx="4" />
                  <text x="22" y="25" fill="white" fontSize="14" fontWeight="black" textAnchor="middle">S</text>
                  <rect x="45" y="0" width="45" height="40" fill="#EF4444" rx="4" />
                  <text x="67" y="25" fill="white" fontSize="14" fontWeight="black" textAnchor="middle">N</text>
                </>
              )}
            </g>
          </svg>
          <div className="text-xs font-black text-center text-[#18294F] mt-1">
            {diagramState === 'repel' 
              ? 'Like Poles (N and N) Push Apart: Repulsion'
              : 'Unlike Poles (N and S) Pull Together: Attraction'}
          </div>
        </div>
      )}

      {/* 3. WATER CYCLE DIAGRAM */}
      {type === 'water_cycle' && (
        <div className="w-full max-w-sm p-3 bg-gradient-to-b from-[#E0F2FE] via-[#BAE6FD] to-[#0284C7] rounded-2xl text-slate-800">
          <svg viewBox="0 0 320 180" className="w-full h-40">
            {/* Sun */}
            <circle cx="45" cy="35" r="18" fill="#FACC15" />
            <path d="M 45 10 L 45 4 M 45 60 L 45 66 M 20 35 L 14 35 M 70 35 L 76 35" stroke="#EAB308" strokeWidth="2" />
            <text x="45" y="39" fontSize="10" textAnchor="middle" fontWeight="bold">☀️ Sun</text>

            {/* Cloud */}
            <path
              d="M 170 35 Q 185 20 205 30 Q 225 20 240 35 Q 255 45 245 60 Q 235 70 215 70 Q 195 70 180 65 Q 165 50 170 35 Z"
              fill="#FFFFFF"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <text x="210" y="52" fontSize="9" fontWeight="bold" fill="#0369A1">☁ Condensation</text>

            {/* Rain Drops */}
            <g fill="#0284C7">
              <circle cx="195" cy="85" r="2.5" />
              <circle cx="215" cy="90" r="2.5" />
              <circle cx="230" cy="85" r="2.5" />
              <circle cx="205" cy="105" r="2.5" />
              <circle cx="225" cy="110" r="2.5" />
              <text x="250" y="100" fontSize="9" fontWeight="bold" fill="#0369A1">Rain ↓</text>
            </g>

            {/* Evaporation Arrows */}
            <path d="M 95 130 Q 115 100 125 75" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="4,2" />
            <path d="M 125 75 L 120 85 M 125 75 L 132 82" stroke="#F59E0B" strokeWidth="2.5" />
            <text x="80" y="95" fontSize="9" fontWeight="bold" fill="#D97706">Evaporation ↑</text>

            {/* Ocean / Lake Base */}
            <path d="M 0 145 Q 80 140 160 145 Q 240 150 320 145 L 320 180 L 0 180 Z" fill="#0369A1" />
            <text x="160" y="165" fill="white" fontSize="11" fontWeight="bold" textAnchor="middle">Ocean / Surface Water</text>
          </svg>
          <div className="grid grid-cols-3 gap-1 text-[10px] font-bold text-center mt-1 text-[#0369A1] bg-white/80 p-1.5 rounded-xl">
            <span>1. Sun Heats Water</span>
            <span>2. Clouds Form</span>
            <span>3. Rain Returns Water</span>
          </div>
        </div>
      )}

      {/* 4. COMPUTER I/O ARCHITECTURE */}
      {type === 'computer_io' && (
        <div className="w-full max-w-sm p-4 bg-slate-900 rounded-2xl text-white">
          <div className="grid grid-cols-3 gap-2 items-center text-center">
            {/* Input Box */}
            <div className="p-3 bg-blue-600/30 border-2 border-blue-400 rounded-xl">
              <span className="text-[10px] font-black uppercase text-blue-300 block mb-1">INPUT</span>
              <span className="text-xl">⌨️ 🖱️</span>
              <span className="text-xs font-bold block mt-1">Keyboard Mouse</span>
            </div>

            {/* Arrow & CPU Center */}
            <div className="p-3 bg-purple-600/30 border-2 border-purple-400 rounded-xl shadow-lg shadow-purple-500/20">
              <span className="text-[10px] font-black uppercase text-purple-300 block mb-1">PROCESS</span>
              <span className="text-xl">🧠 ⚙️</span>
              <span className="text-xs font-bold block mt-1">CPU (Brain)</span>
            </div>

            {/* Output Box */}
            <div className="p-3 bg-emerald-600/30 border-2 border-emerald-400 rounded-xl">
              <span className="text-[10px] font-black uppercase text-emerald-300 block mb-1">OUTPUT</span>
              <span className="text-xl">🖥️ 🖨️</span>
              <span className="text-xs font-bold block mt-1">Monitor Printer</span>
            </div>
          </div>
          <div className="mt-3 text-center text-[11px] font-bold text-slate-300 bg-slate-800 p-2 rounded-xl">
            Data Flow: <span className="text-blue-400 font-mono">User Input</span> → <span className="text-purple-400 font-mono">CPU Compute</span> → <span className="text-emerald-400 font-mono">Result Output</span>
          </div>
        </div>
      )}

      {/* 5. ALGORITHM FLOWCHART */}
      {type === 'algorithm_flowchart' && (
        <div className="w-full max-w-sm p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col items-center space-y-2">
          {/* Start Oval */}
          <div className="px-5 py-1.5 rounded-full bg-emerald-100 border-2 border-emerald-500 text-emerald-800 text-xs font-black">
            START
          </div>
          <ArrowDown className="w-4 h-4 text-slate-400" />

          {/* Action Rectangle */}
          <div className="px-4 py-2 rounded-xl bg-blue-100 border-2 border-blue-500 text-blue-900 text-xs font-black text-center w-48">
            Check Answer: Choice A
          </div>
          <ArrowDown className="w-4 h-4 text-slate-400" />

          {/* Decision Diamond */}
          <div className="relative w-28 h-20 flex items-center justify-center">
            <div className="w-16 h-16 bg-amber-100 border-2 border-amber-500 rotate-45 rounded-sm flex items-center justify-center shadow-xs"></div>
            <span className="absolute text-[10px] font-black text-amber-900 text-center leading-tight">
              Is Answer Correct?
            </span>
          </div>

          {/* Branches */}
          <div className="flex justify-between w-full px-4 text-xs font-black">
            <div className="text-center text-emerald-600">
              <span>✓ YES</span>
              <div className="text-[10px] bg-emerald-50 border border-emerald-200 p-1.5 rounded-lg mt-1 font-bold">
                Award +15 XP
              </div>
            </div>
            <div className="text-center text-rose-600">
              <span>✗ NO</span>
              <div className="text-[10px] bg-rose-50 border border-rose-200 p-1.5 rounded-lg mt-1 font-bold">
                Show Visual Hint
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. LIGHT & SHADOWS */}
      {type === 'light_shadow' && (
        <div className="w-full max-w-sm p-3 bg-slate-900 rounded-2xl text-white">
          <svg viewBox="0 0 320 140" className="w-full h-32">
            {/* Flashlight */}
            <g transform="translate(30, 60)">
              <rect x="0" y="-8" width="30" height="16" rx="3" fill="#64748B" />
              <polygon points="30,-14 45,-20 45,20 30,14" fill="#94A3B8" />
              <text x="15" y="25" fill="#CBD5E1" fontSize="9" textAnchor="middle">Torch</text>
            </g>

            {/* Light Cone */}
            <polygon points="75,40 180,10 180,110 75,80" fill="#FEF08A" opacity="0.4" />

            {/* Opaque Wooden Ball */}
            <g transform="translate(180, 60)">
              <circle cx="0" cy="0" r="22" fill="#78350F" stroke="#B45309" strokeWidth="2" />
              <text x="0" y="32" fill="#FDE68A" fontSize="9" textAnchor="middle" fontWeight="bold">Opaque Ball</text>
            </g>

            {/* Shadow on Screen */}
            <g transform="translate(270, 20)">
              <rect x="0" y="0" width="8" height="85" fill="#E2E8F0" rx="2" />
              {/* Dark Shadow Projection */}
              <ellipse cx="4" cy="42" rx="4" ry="24" fill="#0F172A" />
              <text x="4" y="100" fill="#EF4444" fontSize="9" textAnchor="middle" fontWeight="bold">Dark Shadow</text>
            </g>
          </svg>
          <div className="text-[11px] font-bold text-center text-slate-300 mt-1">
            Light travels in straight lines • Opaque object blocks light = Shadow behind object
          </div>
        </div>
      )}

      {/* 7. ALGEBRA BALANCE SCALE */}
      {type === 'algebra_balance' && (
        <div className="w-full max-w-sm p-4 bg-slate-50 border-2 border-slate-200 rounded-2xl flex flex-col items-center">
          <svg viewBox="0 0 320 150" className="w-full h-36">
            {/* Central Pivot Stand */}
            <polygon points="160,100 145,140 175,140" fill="#475569" />
            <circle cx="160" cy="100" r="6" fill="#1E293B" />

            {/* Horizontal Balance Beam */}
            <rect x="40" y="96" width="240" height="8" rx="4" fill="#334155" />

            {/* Left Hanging Strings & Pan */}
            <line x1="60" y1="104" x2="45" y2="130" stroke="#64748B" strokeWidth="2" />
            <line x1="60" y1="104" x2="75" y2="130" stroke="#64748B" strokeWidth="2" />
            <path d="M 35 130 Q 60 142 85 130" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />

            {/* Left Pan Contents (e.g. x + 3) */}
            <g transform="translate(60, 118)">
              <rect x="-18" y="-14" width="36" height="22" rx="4" fill="#3B82F6" />
              <text x="0" y="2" fill="#FFFFFF" fontSize="11" fontWeight="bold" textAnchor="middle">
                {visual.balanceLeft || 'x + 3'}
              </text>
            </g>

            {/* Right Hanging Strings & Pan */}
            <line x1="260" y1="104" x2="245" y2="130" stroke="#64748B" strokeWidth="2" />
            <line x1="260" y1="104" x2="275" y2="130" stroke="#64748B" strokeWidth="2" />
            <path d="M 235 130 Q 260 142 285 130" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />

            {/* Right Pan Contents (e.g. 7) */}
            <g transform="translate(260, 118)">
              <rect x="-18" y="-14" width="36" height="22" rx="4" fill="#10B981" />
              <text x="0" y="2" fill="#FFFFFF" fontSize="11" fontWeight="bold" textAnchor="middle">
                {visual.balanceRight || '7'}
              </text>
            </g>

            {/* Equal Sign Indicator */}
            <text x="160" y="80" fill="#2563EB" fontSize="16" fontWeight="black" textAnchor="middle">=</text>
          </svg>
          <div className="text-xs font-black text-slate-700 bg-white px-3 py-1 rounded-xl border border-slate-200 mt-1">
            ⚖️ Balanced Equation: {visual.balanceLeft || 'x + 3'} = {visual.balanceRight || '7'}
          </div>
        </div>
      )}

      {/* 8. GEOMETRY ANGLES & TRIANGLES */}
      {(type === 'geometry_angles' || type === 'geometry_angle') && (
        <div className="w-full max-w-sm p-4 bg-slate-50 border-2 border-slate-200 rounded-2xl flex flex-col items-center">
          <svg viewBox="0 0 240 140" className="w-full h-32">
            {/* Vertex & Base Ray */}
            <line x1="40" y1="110" x2="200" y2="110" stroke="#1E293B" strokeWidth="3" markerEnd="url(#arrow)" />
            {/* Angled Ray */}
            {visual.angleType === 'right' ? (
              <>
                <line x1="40" y1="110" x2="40" y2="20" stroke="#1E293B" strokeWidth="3" />
                <rect x="40" y="90" width="20" height="20" fill="none" stroke="#2563EB" strokeWidth="2" />
              </>
            ) : visual.angleType === 'obtuse' ? (
              <>
                <line x1="40" y1="110" x2="10" y2="35" stroke="#1E293B" strokeWidth="3" />
                <path d="M 70 110 A 30 30 0 0 0 25 70" fill="none" stroke="#EA580C" strokeWidth="2.5" />
              </>
            ) : (
              <>
                {/* Acute angle (default ~55 deg) */}
                <line x1="40" y1="110" x2="140" y2="35" stroke="#1E293B" strokeWidth="3" />
                <path d="M 75 110 A 35 35 0 0 0 65 90" fill="none" stroke="#10B981" strokeWidth="2.5" />
              </>
            )}
            {/* Vertex Dot */}
            <circle cx="40" cy="110" r="5" fill="#DC2626" />
            <text x="30" y="125" fill="#64748B" fontSize="11" fontWeight="bold">Vertex</text>
            <text x="90" y="85" fill="#2563EB" fontSize="12" fontWeight="black">
              {visual.angleDegrees ? `${visual.angleDegrees}°` : visual.angleType === 'right' ? '90°' : 'Acute Angle (<90°)'}
            </text>
          </svg>
          <div className="text-xs font-black text-slate-700 bg-white px-3 py-1 rounded-xl border border-slate-200 mt-1">
            📐 {visual.angleType === 'right' ? 'Right Angle (Exactly 90°)' : visual.angleType === 'obtuse' ? 'Obtuse Angle (Between 90° and 180°)' : 'Acute Angle (Less than 90°)'}
          </div>
        </div>
      )}

      {/* 9. GEOMETRY PERIMETER & AREA */}
      {type === 'geometry_perimeter_area' && (
        <div className="w-full max-w-sm p-4 bg-slate-50 border-2 border-slate-200 rounded-2xl flex flex-col items-center">
          <div className="relative p-2 bg-blue-50 border-3 border-blue-600 rounded-xl w-48 h-28 flex flex-col items-center justify-center shadow-inner">
            <span className="text-xs font-black text-blue-900">
              Area = {visual.width || 6} × {visual.height || 4} = {(visual.width || 6) * (visual.height || 4)} sq units
            </span>
            <span className="text-[10px] font-bold text-blue-700 mt-1">
              Perimeter = 2({visual.width || 6} + {visual.height || 4}) = {2 * ((visual.width || 6) + (visual.height || 4))} units
            </span>
            {/* Top dimension label */}
            <span className="absolute -top-4 font-black text-xs text-slate-700">Length = {visual.width || 6} units</span>
            {/* Right dimension label */}
            <span className="absolute -right-16 top-1/2 -translate-y-1/2 font-black text-xs text-slate-700">Width = {visual.height || 4} units</span>
          </div>
          <div className="text-[11px] font-bold text-slate-600 mt-4 text-center">
            Perimeter is the boundary length • Area is the interior surface enclosed
          </div>
        </div>
      )}

      {/* 10. MATTER & PARTICLES */}
      {type === 'matter_particles' && (
        <div className="w-full max-w-sm p-3 bg-white border-2 border-slate-200 rounded-2xl flex flex-col items-center">
          <div className="grid grid-cols-3 gap-2 w-full text-center">
            <div className="p-2 bg-blue-50 border border-blue-200 rounded-xl">
              <span className="text-[10px] font-black uppercase text-blue-800 block">Solid</span>
              <div className="w-12 h-12 mx-auto bg-blue-100 rounded-lg grid grid-cols-3 gap-0.5 p-1 my-1">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="w-2.5 h-2.5 rounded-full bg-blue-600 mx-auto" />
                ))}
              </div>
              <span className="text-[9px] font-bold text-slate-600">Fixed Shape</span>
            </div>

            <div className="p-2 bg-teal-50 border border-teal-200 rounded-xl">
              <span className="text-[10px] font-black uppercase text-teal-800 block">Liquid</span>
              <div className="w-12 h-12 mx-auto bg-teal-100 rounded-lg relative p-1 my-1">
                <div className="w-2.5 h-2.5 rounded-full bg-teal-600 absolute top-2 left-2" />
                <div className="w-2.5 h-2.5 rounded-full bg-teal-600 absolute top-3 right-3" />
                <div className="w-2.5 h-2.5 rounded-full bg-teal-600 absolute bottom-2 left-4" />
                <div className="w-2.5 h-2.5 rounded-full bg-teal-600 absolute bottom-1 right-2" />
              </div>
              <span className="text-[9px] font-bold text-slate-600">Takes Container</span>
            </div>

            <div className="p-2 bg-amber-50 border border-amber-200 rounded-xl">
              <span className="text-[10px] font-black uppercase text-amber-800 block">Gas</span>
              <div className="w-12 h-12 mx-auto bg-amber-100 rounded-lg relative p-1 my-1">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-600 absolute top-1 left-1 animate-pulse" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-600 absolute bottom-2 right-2 animate-pulse" />
              </div>
              <span className="text-[9px] font-bold text-slate-600">Fills Space</span>
            </div>
          </div>
          <div className="text-[11px] font-bold text-slate-600 mt-2 text-center">
            Particle distance &amp; kinetic energy determine state of matter
          </div>
        </div>
      )}

      {/* Caption or Steps Footer */}
      {labels.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs font-bold text-[#777777]">
          {labels.map((lbl, idx) => (
            <span key={idx} className="bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
              {lbl}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
