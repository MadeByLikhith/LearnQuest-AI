import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { 
  BikeModel, 
  RiderAvatar, 
  AVAILABLE_BIKES, 
  AVAILABLE_RIDERS 
} from '../../types/racing';
import { buildMotorcycleAndRider } from '../../game/racing/bikeBuilder';
import { Check, Gauge, Zap, Compass, ArrowRight, X, Shield, Sparkles } from 'lucide-react';

export interface BikeSelectionModalProps {
  initialBikeId?: string;
  initialRiderId?: string;
  onConfirmSelection: (bike: BikeModel, rider: RiderAvatar) => void;
  onClose: () => void;
}

export const BikeSelectionModal: React.FC<BikeSelectionModalProps> = ({
  initialBikeId = AVAILABLE_BIKES[0].id,
  initialRiderId = AVAILABLE_RIDERS[0].id,
  onConfirmSelection,
  onClose,
}) => {
  const [selectedBike, setSelectedBike] = useState<BikeModel>(
    AVAILABLE_BIKES.find(b => b.id === initialBikeId) || AVAILABLE_BIKES[0]
  );
  const [selectedRider, setSelectedRider] = useState<RiderAvatar>(
    AVAILABLE_RIDERS.find(r => r.id === initialRiderId) || AVAILABLE_RIDERS[0]
  );
  const [activeTab, setActiveTab] = useState<'bike' | 'rider'>('bike');

  const previewCanvasRef = useRef<HTMLDivElement>(null);

  // Real-time 3D rotating showcase preview
  useEffect(() => {
    const container = previewCanvasRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a); // Slate-900 showcase backdrop

    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(2.8, 1.8, 3.4);
    camera.lookAt(0, 0.9, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Showcase Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
    const keyLight = new THREE.DirectionalLight(0xfff5e6, 2.0);
    keyLight.position.set(5, 8, 4);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
    rimLight.position.set(-5, 4, -4);
    scene.add(ambientLight, keyLight, rimLight);

    // Rotating Platform
    const platformGeom = new THREE.CylinderGeometry(2.4, 2.6, 0.15, 32);
    const platformMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 });
    const platform = new THREE.Mesh(platformGeom, platformMat);
    platform.position.y = -0.08;
    scene.add(platform);

    // Glowing Neon Ring on platform
    const ringGeom = new THREE.RingGeometry(2.1, 2.25, 32);
    ringGeom.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(selectedBike.primaryColor), side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeom, ringMat);
    ring.position.y = 0.01;
    scene.add(ring);

    // Build 3D motorcycle and rider
    const built = buildMotorcycleAndRider(selectedBike, selectedRider);
    scene.add(built.root);

    let frameId: number;
    let rotationAngle = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      rotationAngle += 0.012;
      built.root.rotation.y = rotationAngle;
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [selectedBike, selectedRider]);

  const handleConfirm = () => {
    localStorage.setItem('learnquest_selected_bike_id', selectedBike.id);
    localStorage.setItem('learnquest_selected_rider_id', selectedRider.id);
    onConfirmSelection(selectedBike, selectedRider);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0f172a]/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
      
      <div className="bg-[#FFF9EF] max-w-4xl w-full rounded-3xl border-4 border-[#18294F] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#17345C] via-[#0284C7] to-[#0369A1] p-4 text-white flex items-center justify-between border-b-4 border-[#18294F]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 flex items-center justify-center text-[#18294F] font-black text-xl shadow-md">
              🏍️
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
                Race Garage & Customization
              </h2>
              <span className="text-xs font-bold text-slate-200">
                Choose your superbike and rider outfit before hitting the track
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-6 h-6 stroke-[3]" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          
          {/* Top Tabs: Bike Selection vs Rider Selection */}
          <div className="flex items-center justify-center space-x-3">
            <button
              onClick={() => setActiveTab('bike')}
              className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-black flex items-center space-x-2 transition-all cursor-pointer ${
                activeTab === 'bike'
                  ? 'btn-3d-blue shadow-duo-blue'
                  : 'bg-white text-[#18294F] border-2 border-slate-200 hover:border-slate-400'
              }`}
            >
              <span>🏍️ Select Motorcycle ({AVAILABLE_BIKES.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('rider')}
              className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-black flex items-center space-x-2 transition-all cursor-pointer ${
                activeTab === 'rider'
                  ? 'btn-3d-blue shadow-duo-blue'
                  : 'bg-white text-[#18294F] border-2 border-slate-200 hover:border-slate-400'
              }`}
            >
              <span>👤 Select Rider Outfit ({AVAILABLE_RIDERS.length})</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
            
            {/* LEFT COLUMN: 3D REAL-TIME ROTATING SHOWCASE */}
            <div className="bg-[#0f172a] rounded-3xl border-4 border-[#18294F] p-3 shadow-xl flex flex-col items-center">
              <div 
                ref={previewCanvasRef} 
                className="w-full h-64 sm:h-72 rounded-2xl overflow-hidden relative cursor-grab active:cursor-grabbing"
              />
              <div className="text-center pt-2 text-white">
                <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-[10px] font-black uppercase">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>Interactive 3D Preview</span>
                </div>
                <h4 className="text-base font-black mt-1 text-white">{selectedBike.name}</h4>
                <p className="text-[11px] font-semibold text-slate-300">Rider: {selectedRider.name}</p>
              </div>
            </div>

            {/* RIGHT COLUMN: SELECTION CARDS & SPECS */}
            <div className="space-y-3">
              
              {/* TAB A: MOTORCYCLE CARDS */}
              {activeTab === 'bike' && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                    Available Motorcycles:
                  </h3>
                  
                  {AVAILABLE_BIKES.map((b) => {
                    const isSelected = selectedBike.id === b.id;
                    return (
                      <div
                        key={b.id}
                        onClick={() => setSelectedBike(b)}
                        className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'border-[#0284C7] bg-[#E0F2FE] shadow-md ring-2 ring-[#0284C7]/40'
                            : 'border-[#E5E7EB] bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span 
                              className="w-3.5 h-3.5 rounded-full inline-block shadow-xs border border-white"
                              style={{ backgroundColor: b.primaryColor }}
                            />
                            <span className="text-xs font-black text-[#18294F]">{b.name}</span>
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase">
                              {b.category}
                            </span>
                          </div>
                          <p className="text-[11px] font-semibold text-slate-600 line-clamp-1">
                            {b.description}
                          </p>

                          {/* Stats Bars */}
                          <div className="flex items-center space-x-4 text-[10px] font-black text-slate-500 pt-0.5">
                            <span className="flex items-center space-x-1">
                              <Gauge className="w-3 h-3 text-emerald-500" />
                              <span>{b.specs.topSpeed} km/h</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <Zap className="w-3 h-3 text-amber-500" />
                              <span>Accel {b.specs.acceleration}/10</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <Compass className="w-3 h-3 text-sky-500" />
                              <span>Handling {b.specs.handling}/10</span>
                            </span>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="w-6 h-6 rounded-full bg-[#0284C7] text-white flex items-center justify-center shrink-0">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB B: RIDER CARDS */}
              {activeTab === 'rider' && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                    Available Racing Outfits:
                  </h3>

                  {AVAILABLE_RIDERS.map((r) => {
                    const isSelected = selectedRider.id === r.id;
                    return (
                      <div
                        key={r.id}
                        onClick={() => setSelectedRider(r)}
                        className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'border-[#0284C7] bg-[#E0F2FE] shadow-md ring-2 ring-[#0284C7]/40'
                            : 'border-[#E5E7EB] bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span 
                              className="w-3.5 h-3.5 rounded-full inline-block shadow-xs border border-white"
                              style={{ backgroundColor: r.suitColor }}
                            />
                            <span className="text-xs font-black text-[#18294F]">{r.name}</span>
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              {r.tagline}
                            </span>
                          </div>
                          <p className="text-[11px] font-semibold text-slate-600">
                            {r.description}
                          </p>
                        </div>

                        {isSelected && (
                          <div className="w-6 h-6 rounded-full bg-[#0284C7] text-white flex items-center justify-center shrink-0">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

            </div>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="bg-white p-4 border-t-2 border-[#E5E7EB] flex items-center justify-between">
          <div className="text-xs font-bold text-slate-600">
            Selected: <strong className="text-[#18294F] font-black">{selectedBike.name}</strong> with <strong className="text-[#18294F] font-black">{selectedRider.name}</strong>
          </div>

          <button
            onClick={handleConfirm}
            className="btn-3d-green px-6 py-2.5 text-xs sm:text-sm font-black flex items-center space-x-2 shadow-duo-green cursor-pointer"
          >
            <span>Confirm & Enter Circuit</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

      </div>

    </div>
  );
};
