import React, { useState } from 'react';
import { 
  Zap, 
  Lightbulb, 
  Sliders, 
  Play, 
  RotateCcw, 
  CheckCircle2, 
  Sparkles, 
  PieChart, 
  Hash, 
  Shapes, 
  ArrowRight,
  Magnet,
  Sun,
  Cpu
} from 'lucide-react';
import { LessonStep } from '../../types/lesson';
import { ConceptVisualRenderer } from '../common/ConceptVisualRenderer';

interface InteractiveLessonVisualProps {
  step: LessonStep;
  onExplored?: () => void;
}

export const InteractiveLessonVisual: React.FC<InteractiveLessonVisualProps> = ({
  step,
  onExplored,
}) => {
  // 1. FRACTION EXPLORER STATE
  const [fractionDenom, setFractionDenom] = useState<number>(8);
  const [fractionNum, setFractionNum] = useState<number>(5);
  const [visualMode, setVisualMode] = useState<'pizza' | 'bar'>('pizza');

  // 2. ELECTRIC CIRCUIT STATE
  const [isSwitchClosed, setIsSwitchClosed] = useState<boolean>(false);

  // 3. GEOMETRY ANGLE STATE
  const [angleDegrees, setAngleDegrees] = useState<number>(90);
  const [rectLength, setRectLength] = useState<number>(15);
  const [rectBreadth, setRectBreadth] = useState<number>(8);

  // 4. FLOWCHART LOGIC STATE
  const [flowchartNumber, setFlowchartNumber] = useState<number>(8);
  const [flowchartActiveStep, setFlowchartActiveStep] = useState<number>(0);

  // 5. MAGNETS STATE
  const [isLikePoles, setIsLikePoles] = useState<boolean>(false);

  // Helper for fraction circle SVG paths
  const getFractionCircleSlices = (num: number, denom: number) => {
    const slices = [];
    const center = 100;
    const radius = 80;

    for (let i = 0; i < denom; i++) {
      const startAngle = (i / denom) * 2 * Math.PI - Math.PI / 2;
      const endAngle = ((i + 1) / denom) * 2 * Math.PI - Math.PI / 2;

      const x1 = center + radius * Math.cos(startAngle);
      const y1 = center + radius * Math.sin(startAngle);
      const x2 = center + radius * Math.cos(endAngle);
      const y2 = center + radius * Math.sin(endAngle);

      const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
      const d = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;

      const isSelected = i < num;
      slices.push({
        pathD: d,
        isSelected,
        index: i,
      });
    }
    return slices;
  };

  // Helper for gcd / fraction simplification
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(fractionNum, fractionDenom);
  const simplifiedNum = fractionNum / divisor;
  const simplifiedDenom = fractionDenom / divisor;

  // Classify Angle
  const getAngleClassification = (deg: number) => {
    if (deg < 90) return { name: 'Acute Angle', desc: 'Sharp angle, strictly less than 90°', color: 'text-amber-500', bg: 'bg-amber-100' };
    if (deg === 90) return { name: 'Right Angle', desc: 'Exact square perpendicular corner (90°)', color: 'text-emerald-600', bg: 'bg-emerald-100' };
    if (deg < 180) return { name: 'Obtuse Angle', desc: 'Open angle, greater than 90° but less than 180°', color: 'text-blue-600', bg: 'bg-blue-100' };
    return { name: 'Straight Angle', desc: 'Flat straight line (180°)', color: 'text-purple-600', bg: 'bg-purple-100' };
  };

  const angleInfo = getAngleClassification(angleDegrees);

  // =========================================================================
  // RENDER STEP VISUALS ACCORDING TO STEP TYPE & VISUAL TYPE
  // =========================================================================

  // A. INTERACTIVE FRACTION EXPLORER (Step 2)
  if (step.visualType === 'interactive_fraction_explorer') {
    const slices = getFractionCircleSlices(fractionNum, fractionDenom);

    return (
      <div className="bg-white rounded-3xl border-2 border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-sky-600 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200">
              Interactive Sandbox
            </span>
            <h4 className="text-base font-black text-[#18294F] mt-1">
              Live Fraction Modeler & Partition Engine
            </h4>
          </div>

          {/* Toggle between Pizza Circle and Rectangular Bar */}
          <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setVisualMode('pizza')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                visualMode === 'pizza' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🍕 Pizza Circle
            </button>
            <button
              onClick={() => setVisualMode('bar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                visualMode === 'bar' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🍫 Fraction Bar
            </button>
          </div>
        </div>

        {/* Dynamic Visual Display */}
        <div className="flex flex-col md:flex-row items-center justify-around gap-6 py-2">
          {/* SVG Diagram */}
          <div className="shrink-0 flex flex-col items-center">
            {visualMode === 'pizza' ? (
              <div className="relative">
                <svg viewBox="0 0 200 200" className="w-48 h-48 sm:w-56 sm:h-56 drop-shadow-md">
                  {/* Base plate */}
                  <circle cx="100" cy="100" r="90" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="4" />
                  
                  {/* Render slices */}
                  {slices.map((slice) => (
                    <path
                      key={slice.index}
                      d={slice.pathD}
                      fill={slice.isSelected ? '#EF4444' : '#FFFBEB'}
                      stroke="#B45309"
                      strokeWidth="2"
                      className="transition-colors duration-200"
                    />
                  ))}
                  <circle cx="100" cy="100" r="5" fill="#78350F" />
                </svg>
                <div className="text-center mt-2 text-xs font-bold text-slate-500">
                  {fractionNum} of {fractionDenom} slices selected
                </div>
              </div>
            ) : (
              <div className="w-64 sm:w-72 space-y-2">
                <div className="text-xs font-bold text-slate-500 text-center">Rectangular Fraction Bar</div>
                <div className="w-full h-16 bg-slate-100 rounded-2xl border-2 border-slate-300 overflow-hidden flex shadow-inner">
                  {Array.from({ length: fractionDenom }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`flex-1 border-r border-slate-300 last:border-r-0 flex items-center justify-center font-bold text-[11px] transition-colors duration-200 ${
                        idx < fractionNum ? 'bg-emerald-500 text-white' : 'bg-slate-50 text-slate-400'
                      }`}
                    >
                      {idx < fractionNum ? '1' : ''}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-[11px] font-bold text-slate-400 px-1">
                  <span>0</span>
                  <span>{fractionNum}/{fractionDenom}</span>
                  <span>1 Whole</span>
                </div>
              </div>
            )}
          </div>

          {/* Mathematical Proportions Card */}
          <div className="bg-[#FFF9EF] p-5 rounded-2xl border-2 border-[#18294F]/20 space-y-3 w-full max-w-xs shadow-xs">
            <div className="flex items-center justify-between border-b border-amber-200 pb-2">
              <span className="text-xs font-black text-slate-600 uppercase">Written Fraction:</span>
              <div className="text-center">
                <span className="text-xl font-black text-rose-600 block leading-tight">{fractionNum}</span>
                <div className="w-8 h-0.5 bg-slate-900 mx-auto my-0.5"></div>
                <span className="text-xl font-black text-blue-600 block leading-tight">{fractionDenom}</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Numerator (Selected):</span>
                <span className="font-black text-rose-600">{fractionNum}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Denominator (Total):</span>
                <span className="font-black text-blue-600">{fractionDenom}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Simplified Ratio:</span>
                <span className="font-black text-emerald-600">{simplifiedNum}/{simplifiedDenom}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Percentage Value:</span>
                <span className="font-black text-purple-600">{Math.round((fractionNum / fractionDenom) * 100)}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Sliders */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-4">
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>Denominator (Total Equal Parts): <strong>{fractionDenom}</strong></span>
              <span className="text-blue-600 font-black">2 to 12 slices</span>
            </div>
            <input
              type="range"
              min="2"
              max="12"
              value={fractionDenom}
              onChange={(e) => {
                const newDenom = parseInt(e.target.value);
                setFractionDenom(newDenom);
                if (fractionNum > newDenom) setFractionNum(newDenom);
                onExplored?.();
              }}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>Numerator (Selected Parts): <strong>{fractionNum}</strong></span>
              <span className="text-rose-600 font-black">0 to {fractionDenom} slices</span>
            </div>
            <input
              type="range"
              min="0"
              max={fractionDenom}
              value={fractionNum}
              onChange={(e) => {
                setFractionNum(parseInt(e.target.value));
                onExplored?.();
              }}
              className="w-full accent-rose-600 cursor-pointer"
            />
          </div>
        </div>
      </div>
    );
  }

  // B. INTERACTIVE ELECTRIC CIRCUIT EXPLORER (Step 2)
  if (step.visualType === 'interactive_circuit_explorer') {
    return (
      <div className="bg-slate-900 rounded-3xl border-2 border-slate-700 p-5 sm:p-6 text-white shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-950/60 px-2.5 py-1 rounded-full border border-amber-800">
              Circuit Workbench
            </span>
            <h4 className="text-base font-black text-white mt-1">
              Interactive 1.5V DC Circuit & Current Loop
            </h4>
          </div>

          <button
            onClick={() => {
              setIsSwitchClosed(prev => !prev);
              onExplored?.();
            }}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all shadow-md cursor-pointer flex items-center space-x-2 ${
              isSwitchClosed 
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white' 
                : 'bg-red-600 hover:bg-red-700 text-white'
            }`}
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>{isSwitchClosed ? 'SWITCH: CLOSED (ON)' : 'SWITCH: OPEN (OFF)'}</span>
          </button>
        </div>

        {/* Circuit Diagram SVG */}
        <div className="flex flex-col items-center py-2">
          <svg viewBox="0 0 340 190" className="w-full max-w-md h-48 sm:h-56">
            {/* Battery / Cell */}
            <rect x="40" y="70" width="50" height="55" rx="5" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
            <rect x="35" y="85" width="5" height="25" fill="#CBD5E1" />
            <rect x="90" y="88" width="8" height="18" rx="2" fill="#E2E8F0" />
            <text x="47" y="103" fill="#EF4444" fontSize="16" fontWeight="bold">-</text>
            <text x="74" y="103" fill="#10B981" fontSize="16" fontWeight="bold">+</text>
            <text x="65" y="140" fill="#94A3B8" fontSize="11" fontWeight="bold" textAnchor="middle">1.5V Cell</text>

            {/* Top Wire & Switch */}
            <path
              d="M 90 97 L 150 97 L 150 45 L 260 45 L 260 85"
              fill="none"
              stroke={isSwitchClosed ? '#F59E0B' : '#64748B'}
              strokeWidth="4"
              strokeDasharray={isSwitchClosed ? '8,4' : 'none'}
              className={isSwitchClosed ? 'animate-pulse' : ''}
            />

            {/* Bottom Wire */}
            <path
              d="M 260 115 L 260 150 L 40 150 L 40 97"
              fill="none"
              stroke={isSwitchClosed ? '#F59E0B' : '#64748B'}
              strokeWidth="4"
              strokeDasharray={isSwitchClosed ? '8,4' : 'none'}
              className={isSwitchClosed ? 'animate-pulse' : ''}
            />

            {/* Switch Mechanism */}
            <g transform="translate(180, 36)">
              <circle cx="0" cy="9" r="5" fill="#CBD5E1" />
              <circle cx="40" cy="9" r="5" fill="#CBD5E1" />
              {isSwitchClosed ? (
                <line x1="0" y1="9" x2="40" y2="9" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
              ) : (
                <line x1="0" y1="9" x2="30" y2="-15" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
              )}
              <text x="20" y={isSwitchClosed ? "28" : "32"} fill="#CBD5E1" fontSize="10" fontWeight="bold" textAnchor="middle">
                {isSwitchClosed ? 'CLOSED' : 'OPEN (AIR GAP)'}
              </text>
            </g>

            {/* Light Bulb */}
            <g transform="translate(260, 100)">
              {isSwitchClosed && (
                <>
                  <circle cx="0" cy="0" r="34" fill="#FDE047" opacity="0.3" className="animate-ping" />
                  <circle cx="0" cy="0" r="26" fill="#FACC15" opacity="0.5" />
                </>
              )}
              <circle
                cx="0"
                cy="0"
                r="18"
                fill={isSwitchClosed ? '#FACC15' : '#334155'}
                stroke="#F1F5F9"
                strokeWidth="2"
              />
              <path d="M -7 -5 Q 0 -15 7 -5 Q 0 5 -7 -5" fill="none" stroke="#EA580C" strokeWidth="2" />
              <rect x="-7" y="16" width="14" height="8" fill="#94A3B8" rx="2" />
            </g>
          </svg>

          {/* Status Message */}
          <div className="w-full bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700 flex items-center justify-between text-xs font-bold">
            <span className={isSwitchClosed ? 'text-emerald-400' : 'text-red-400'}>
              {isSwitchClosed ? '● Circuit Status: Complete Closed Path' : '○ Circuit Status: Open Air Gap (Broken)'}
            </span>
            <span className={isSwitchClosed ? 'text-yellow-300 font-black' : 'text-slate-400'}>
              {isSwitchClosed ? 'Bulb Glowing Brightly 💡' : 'Bulb Off (No Charge Flow)'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // C. INTERACTIVE GEOMETRY ANGLE & SHAPE EXPLORER (Step 2)
  if (step.visualType === 'interactive_geometry_explorer') {
    const rad = (angleDegrees * Math.PI) / 180;
    const armLen = 85;
    const ax = 120 + armLen * Math.cos(-rad);
    const ay = 120 + armLen * Math.sin(-rad);

    return (
      <div className="bg-white rounded-3xl border-2 border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
              Geometry Sandbox
            </span>
            <h4 className="text-base font-black text-[#18294F] mt-1">
              Dynamic Protractor & Angle Classifier
            </h4>
          </div>

          <div className={`px-3 py-1 rounded-xl text-xs font-black ${angleInfo.bg} ${angleInfo.color}`}>
            {angleInfo.name} ({angleDegrees}°)
          </div>
        </div>

        {/* Angle Visualizer SVG */}
        <div className="flex flex-col md:flex-row items-center justify-around gap-6">
          <div className="shrink-0">
            <svg viewBox="0 0 240 160" className="w-56 h-40 sm:w-64 sm:h-44 bg-slate-50 rounded-2xl border border-slate-200">
              {/* Protractor Arc Guide */}
              <path d="M 40 120 A 80 80 0 0 1 200 120" fill="none" stroke="#E2E8F0" strokeWidth="2" strokeDasharray="4,4" />
              
              {/* Angle Arc */}
              <path
                d={`M 150 120 A 30 30 0 0 0 ${120 + 30 * Math.cos(-rad)} ${120 + 30 * Math.sin(-rad)}`}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="3"
              />

              {/* Base Ray (Horizontal to the right) */}
              <line x1="120" y1="120" x2="210" y2="120" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
              
              {/* Rotating Ray */}
              <line x1="120" y1="120" x2={ax} y2={ay} stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />

              {/* Vertex Circle */}
              <circle cx="120" cy="120" r="5" fill="#0284C7" />
              <text x="120" y="138" fill="#64748B" fontSize="10" fontWeight="bold" textAnchor="middle">Vertex</text>
            </svg>
          </div>

          {/* Classification details */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 max-w-xs w-full text-xs">
            <div className="font-black text-slate-800 text-sm">{angleInfo.name}</div>
            <p className="text-slate-600 font-semibold">{angleInfo.desc}</p>
            <div className="pt-2 border-t border-slate-200 flex justify-between font-mono text-[11px]">
              <span className="text-slate-500">Angle in Radians:</span>
              <span className="font-bold text-slate-800">{rad.toFixed(2)} rad</span>
            </div>
          </div>
        </div>

        {/* Angle Slider */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
          <div className="flex justify-between text-xs font-bold text-slate-700">
            <span>Drag Angle Degree: <strong>{angleDegrees}°</strong></span>
            <span className="text-amber-600 font-black">0° to 180°</span>
          </div>
          <input
            type="range"
            min="10"
            max="180"
            value={angleDegrees}
            onChange={(e) => {
              setAngleDegrees(parseInt(e.target.value));
              onExplored?.();
            }}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>
      </div>
    );
  }

  // D. INTERACTIVE FLOWCHART LOGIC EXPLORER (Step 2)
  if (step.visualType === 'interactive_flowchart_explorer') {
    const isEven = flowchartNumber % 2 === 0;

    return (
      <div className="bg-white rounded-3xl border-2 border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-purple-600 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
              Logic & Flowchart Simulator
            </span>
            <h4 className="text-base font-black text-[#18294F] mt-1">
              Decision Diamond Branching Test
            </h4>
          </div>

          <span className="text-xs font-bold text-slate-500">
            Algorithm: Even or Odd
          </span>
        </div>

        {/* Interactive Number Picker */}
        <div className="flex items-center space-x-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
          <span className="text-xs font-black text-slate-700">Enter Number N:</span>
          <div className="flex items-center space-x-2">
            {[4, 7, 12, 15, 20].map((num) => (
              <button
                key={num}
                onClick={() => {
                  setFlowchartNumber(num);
                  onExplored?.();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
                  flowchartNumber === num 
                    ? 'bg-purple-600 text-white shadow-sm' 
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Flowchart Diagram SVG */}
        <div className="flex justify-center py-2">
          <svg viewBox="0 0 320 220" className="w-full max-w-sm h-56">
            {/* 1. START OVAL */}
            <rect x="110" y="10" width="100" height="30" rx="15" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
            <text x="160" y="30" fill="#1E293B" fontSize="12" fontWeight="bold" textAnchor="middle">START</text>
            <line x1="160" y1="40" x2="160" y2="55" stroke="#475569" strokeWidth="2" markerEnd="url(#arrow)" />

            {/* 2. INPUT PARALLELOGRAM */}
            <polygon points="105,85 225,85 210,55 90,55" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
            <text x="155" y="74" fill="#0369A1" fontSize="11" fontWeight="bold" textAnchor="middle">INPUT N = {flowchartNumber}</text>
            <line x1="155" y1="85" x2="155" y2="105" stroke="#475569" strokeWidth="2" />

            {/* 3. DECISION DIAMOND */}
            <polygon points="155,105 215,135 155,165 95,135" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
            <text x="155" y="132" fill="#854D0E" fontSize="10" fontWeight="bold" textAnchor="middle">N MOD 2 == 0 ?</text>
            <text x="155" y="145" fill="#854D0E" fontSize="9" fontWeight="bold" textAnchor="middle">({flowchartNumber} % 2 = {flowchartNumber % 2})</text>

            {/* YES Branch (Left) */}
            <path d="M 95 135 L 50 135 L 50 175" fill="none" stroke={isEven ? "#10B981" : "#94A3B8"} strokeWidth={isEven ? "3" : "1.5"} />
            <text x="70" y="130" fill={isEven ? "#059669" : "#64748B"} fontSize="10" fontWeight="bold">YES</text>

            {/* NO Branch (Right) */}
            <path d="M 215 135 L 260 135 L 260 175" fill="none" stroke={!isEven ? "#EF4444" : "#94A3B8"} strokeWidth={!isEven ? "3" : "1.5"} />
            <text x="240" y="130" fill={!isEven ? "#DC2626" : "#64748B"} fontSize="10" fontWeight="bold">NO</text>

            {/* 4. OUTPUT BOXES */}
            {/* Even Output */}
            <rect x="15" y="175" width="70" height="30" rx="6" fill={isEven ? "#D1FAE5" : "#F1F5F9"} stroke={isEven ? "#10B981" : "#CBD5E1"} strokeWidth="2" />
            <text x="50" y="195" fill={isEven ? "#065F46" : "#94A3B8"} fontSize="11" fontWeight="bold" textAnchor="middle">EVEN</text>

            {/* Odd Output */}
            <rect x="225" y="175" width="70" height="30" rx="6" fill={!isEven ? "#FEE2E2" : "#F1F5F9"} stroke={!isEven ? "#EF4444" : "#CBD5E1"} strokeWidth="2" />
            <text x="260" y="195" fill={!isEven ? "#991B1B" : "#94A3B8"} fontSize="11" fontWeight="bold" textAnchor="middle">ODD</text>
          </svg>
        </div>

        <div className="bg-purple-50 p-3.5 rounded-2xl border border-purple-200 text-xs text-purple-900 font-bold text-center">
          Active Branch: N = {flowchartNumber} is {isEven ? 'EVEN (Followed YES Arrow)' : 'ODD (Followed NO Arrow)'}
        </div>
      </div>
    );
  }

  // DEFAULT / WORKED EXAMPLE / DISCOVER VISUAL RENDERER
  return (
    <div className="w-full flex flex-col items-center justify-center p-4">
      {step.visualType === 'fraction_intro_visual' && (
        <ConceptVisualRenderer visual={{ type: 'fraction_bar', numerator: 3, denominator: 5, title: 'Concept: 3 out of 5 parts shaded' }} />
      )}
      {step.visualType === 'circuit_intro_visual' && (
        <ConceptVisualRenderer visual={{ type: 'electric_circuit', diagramState: 'closed_switch', title: 'Closed Circuit Architecture' }} />
      )}
      {step.visualType === 'geometry_intro_visual' && (
        <ConceptVisualRenderer visual={{ type: 'geometry_angles', angleDegrees: 90, angleType: 'right', title: 'Geometric Right Angle' }} />
      )}
      {step.visualType === 'flowchart_intro_visual' && (
        <ConceptVisualRenderer visual={{ type: 'algorithm_flowchart', title: 'Algorithmic Flowchart Sequence' }} />
      )}
      {step.visualType === 'ready_to_race_visual' && (
        <div className="p-8 bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-600 rounded-3xl text-white text-center space-y-3 shadow-xl max-w-md w-full">
          <span className="text-5xl block animate-bounce">🏍️</span>
          <h4 className="text-xl font-black">All Academic Lessons Completed!</h4>
          <p className="text-xs font-semibold text-emerald-100">
            Speed onto the Grand Prix track and conquer all 15 educational checkpoints!
          </p>
        </div>
      )}
    </div>
  );
};
