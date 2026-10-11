import React from 'react';
import { QuestionVisual } from '../../types';

interface FractionVisualProps {
  visual?: QuestionVisual;
  className?: string;
  interactive?: boolean;
}

export const FractionVisual: React.FC<FractionVisualProps> = ({ visual, className = '' }) => {
  if (!visual) return null;

  const { type, secondaryNumerator, secondaryDenominator, title } = visual;
  const numerator = visual.numerator ?? 1;
  const denominator = (visual.denominator && visual.denominator > 0) ? visual.denominator : 2;

  return (
    <div className={`p-4 bg-white/90 border border-slate-200 rounded-xl shadow-xs flex flex-col items-center justify-center my-3 transition-all ${className}`}>
      {title && (
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          {title}
        </span>
      )}

      {/* 1. FRACTION BAR */}
      {type === 'fraction_bar' && (
        <div className="w-full max-w-md flex flex-col items-center">
          <div className="w-full h-14 bg-slate-100 border-2 border-slate-700 rounded-lg overflow-hidden flex shadow-inner">
            {Array.from({ length: denominator }).map((_, index) => {
              const isShaded = index < numerator;
              return (
                <div
                  key={index}
                  className={`flex-1 border-r last:border-r-0 border-slate-400 flex items-center justify-center transition-colors duration-300 font-mono text-xs font-bold ${
                    isShaded 
                      ? 'bg-teal-500 text-white' 
                      : 'bg-amber-50/50 text-slate-400'
                  }`}
                  style={{ width: `${100 / denominator}%` }}
                >
                  <span className="select-none">{index + 1}</span>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between w-full mt-2 text-xs font-medium text-slate-600 px-1">
            <span>0</span>
            <span className="font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
              Shaded: {numerator} of {denominator} parts
            </span>
            <span>1 whole</span>
          </div>
        </div>
      )}

      {/* 2. PIZZA CIRCLE / PIZZA SLICE BREAKDOWN (Prompt 11.1) */}
      {(type === 'pizza_circle' || type === 'pizza_slice_breakdown') && (
        <div className="flex flex-col items-center w-full max-w-md py-2">
          <div className="relative flex items-center justify-center">
            <svg width="190" height="190" viewBox="-1.2 -1.2 2.4 2.4" className="drop-shadow-md">
              {/* Outer Pizza Crust */}
              <circle cx="0" cy="0" r="1.12" fill="#D97706" stroke="#92400E" strokeWidth="0.04" />
              {/* Sauce & Base */}
              <circle cx="0" cy="0" r="1.0" fill="#DC2626" />

              {Array.from({ length: denominator }).map((_, index) => {
                const startAngle = (index / denominator) * 2 * Math.PI - Math.PI / 2;
                const endAngle = ((index + 1) / denominator) * 2 * Math.PI - Math.PI / 2;
                const midAngle = (startAngle + endAngle) / 2;
                const x1 = Math.cos(startAngle) * 0.98;
                const y1 = Math.sin(startAngle) * 0.98;
                const x2 = Math.cos(endAngle) * 0.98;
                const y2 = Math.sin(endAngle) * 0.98;
                const isShaded = index < numerator;

                // Pepperoni coordinates on eaten/shaded slice
                const pepX = Math.cos(midAngle) * 0.58;
                const pepY = Math.sin(midAngle) * 0.58;

                // Number label coordinates
                const lblX = Math.cos(midAngle) * 0.78;
                const lblY = Math.sin(midAngle) * 0.78;

                return (
                  <g key={index}>
                    <path
                      d={`M 0 0 L ${x1} ${y1} A 0.98 0.98 0 0 1 ${x2} ${y2} Z`}
                      fill={isShaded ? '#FEF08A' : '#F1F5F9'}
                      stroke="#78350F"
                      strokeWidth="0.03"
                      className="transition-colors duration-300"
                    />
                    {/* Pepperoni on selected/eaten slices */}
                    {isShaded && (
                      <circle cx={pepX} cy={pepY} r="0.14" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="0.02" />
                    )}
                    {/* Slice number label */}
                    <text
                      x={lblX}
                      y={lblY + 0.04}
                      textAnchor="middle"
                      fill={isShaded ? '#92400E' : '#64748B'}
                      fontSize="0.14"
                      fontWeight="bold"
                    >
                      {index + 1}
                    </text>
                  </g>
                );
              })}
              {/* Pizza center hub */}
              <circle cx="0" cy="0" r="0.08" fill="#78350F" />
            </svg>

            {/* Fraction Badge Badge Overlay */}
            <div className="absolute -bottom-2 bg-white px-3 py-1 rounded-full border-2 border-[#1CB0F6] shadow-sm flex items-center space-x-1.5">
              <span className="text-xs font-black text-[#0284C7]">{numerator}</span>
              <span className="text-xs font-black text-slate-400">/</span>
              <span className="text-xs font-black text-[#18294F]">{denominator}</span>
            </div>
          </div>

          {/* Visual Legend & Conceptual Breakdown */}
          <div className="grid grid-cols-2 gap-2 w-full mt-5 text-xs">
            <div className="p-2.5 bg-[#FEF9C3] rounded-2xl border border-[#FDE047] flex flex-col items-center text-center">
              <span className="text-[10px] font-black uppercase text-[#854D0E]">
                🍕 Numerator (Parts Taken)
              </span>
              <span className="text-sm font-black text-[#854D0E] mt-0.5">
                {numerator} Slices Eaten
              </span>
            </div>

            <div className="p-2.5 bg-slate-100 rounded-2xl border border-slate-200 flex flex-col items-center text-center">
              <span className="text-[10px] font-black uppercase text-slate-600">
                🥧 Denominator (Total Equal Parts)
              </span>
              <span className="text-sm font-black text-slate-700 mt-0.5">
                {denominator} Equal Slices Total
              </span>
            </div>
          </div>

          <div className="mt-2.5 p-2 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl text-[11px] font-semibold text-[#166534] text-center w-full">
            Remaining un-eaten slices: <strong>{denominator - numerator} of {denominator}</strong>
          </div>
        </div>
      )}

      {/* 3. GRID AREA */}
      {type === 'grid' && (
        <div className="flex flex-col items-center">
          <div 
            className="grid gap-1.5 p-2 bg-slate-100 border-2 border-slate-700 rounded-lg shadow-sm"
            style={{
              gridTemplateColumns: `repeat(${Math.min(denominator, 4)}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: denominator }).map((_, idx) => {
              const isFilled = idx < numerator;
              return (
                <div
                  key={idx}
                  className={`w-12 h-12 rounded-md flex items-center justify-center font-bold text-xs border border-slate-400 transition-all ${
                    isFilled 
                      ? 'bg-blue-500 text-white shadow-xs' 
                      : 'bg-white text-slate-400'
                  }`}
                >
                  {idx + 1}
                </div>
              );
            })}
          </div>
          <div className="mt-2 text-xs font-medium text-slate-600">
            {numerator} filled squares out of {denominator} total
          </div>
        </div>
      )}

      {/* 4. NUMBER LINE */}
      {type === 'number_line' && (
        <div className="w-full max-w-lg py-2">
          <div className="relative pt-6 pb-2">
            {/* Main axis line */}
            <div className="h-1.5 bg-slate-700 rounded-full w-full"></div>
            
            {/* Tick marks */}
            {Array.from({ length: denominator + 1 }).map((_, idx) => {
              const percent = (idx / denominator) * 100;
              const isCurrent = idx === numerator;
              return (
                <div 
                  key={idx}
                  className="absolute top-4 flex flex-col items-center -translate-x-1/2"
                  style={{ left: `${percent}%` }}
                >
                  <div className={`w-0.5 ${isCurrent ? 'h-5 bg-teal-600' : 'h-3.5 bg-slate-600'}`}></div>
                  <span className={`text-[11px] mt-1 font-mono font-medium ${isCurrent ? 'font-bold text-teal-700' : 'text-slate-500'}`}>
                    {idx === 0 ? '0' : idx === denominator ? '1' : `${idx}/${denominator}`}
                  </span>
                </div>
              );
            })}

            {/* Indicator Marker at fraction position */}
            <div 
              className="absolute -top-1 -translate-x-1/2 flex flex-col items-center animate-bounce"
              style={{ left: `${(numerator / denominator) * 100}%` }}
            >
              <div className="bg-teal-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
                {numerator}/{denominator}
              </div>
              <div className="w-2.5 h-2.5 bg-teal-600 rotate-45 -mt-1"></div>
            </div>
          </div>
        </div>
      )}

      {/* 5. CONTEXT ITEM (CHOCOLATE BAR / RECIPE) */}
      {type === 'context_item' && (
        <div className="flex flex-col items-center p-2 bg-amber-50/70 border border-amber-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🍫</span>
            <div className="flex border-2 border-amber-800 rounded bg-amber-900/10 overflow-hidden">
              {Array.from({ length: denominator }).map((_, idx) => (
                <div
                  key={idx}
                  className={`w-7 h-9 border-r last:border-r-0 border-amber-800 flex items-center justify-center text-[10px] font-bold ${
                    idx < numerator ? 'bg-amber-700 text-amber-100' : 'bg-amber-100 text-amber-400'
                  }`}
                >
                  {idx + 1}
                </div>
              ))}
            </div>
          </div>
          <span className="text-xs text-amber-900 font-medium mt-2">
            Shared {numerator} of {denominator} equal chocolate pieces
          </span>
        </div>
      )}

      {/* SECONDARY FRACTION COMPARISON (for equivalent fractions or comparing fractions) */}
      {secondaryNumerator !== undefined && secondaryDenominator !== undefined && (
        <div className="w-full max-w-md mt-4 pt-3 border-t border-slate-200 flex flex-col items-center">
          <span className="text-[11px] font-semibold text-slate-500 mb-1.5">Comparison Fraction:</span>
          <div className="w-full h-10 bg-slate-100 border-2 border-blue-600 rounded-lg overflow-hidden flex shadow-inner">
            {Array.from({ length: secondaryDenominator }).map((_, index) => {
              const isShaded = index < secondaryNumerator;
              return (
                <div
                  key={index}
                  className={`flex-1 border-r last:border-r-0 border-blue-300 flex items-center justify-center text-xs font-bold ${
                    isShaded ? 'bg-blue-500 text-white' : 'bg-blue-50/40 text-blue-300'
                  }`}
                >
                  {index + 1}
                </div>
              );
            })}
          </div>
          <span className="text-xs font-bold text-blue-700 mt-1">
            {secondaryNumerator} of {secondaryDenominator} parts
          </span>
        </div>
      )}
    </div>
  );
};
