import React, { useState } from 'react';
import { 
  Check, 
  Sparkles, 
  RotateCcw, 
  X, 
  Palette, 
  Shield, 
  Shirt, 
  Smile,
  Zap,
  Dices,
  Flame,
  Award
} from 'lucide-react';
import { AvatarConfig, LearnerProfile, AvatarArchetype } from '../../types';
import { StudentAvatar, DEFAULT_AVATAR, ARCHETYPE_PRESETS } from '../common/StudentAvatar';
import { updateLearnerProfile } from '../../services/dataService';

interface AvatarCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfile: LearnerProfile;
  onProfileUpdated: (updatedProfile: LearnerProfile) => void;
}

const COLOR_OPTIONS = [
  { id: '#EF4444', name: 'Hero Red', hex: '#EF4444' },
  { id: '#2563EB', name: 'Cosmic Blue', hex: '#2563EB' },
  { id: '#EAB308', name: 'Lightning Gold', hex: '#EAB308' },
  { id: '#059669', name: 'Emerald Guardian', hex: '#059669' },
  { id: '#7C3AED', name: 'Cyber Violet', hex: '#7C3AED' },
  { id: '#0F172A', name: 'Shadow Black', hex: '#0F172A' },
  { id: '#43B7F5', name: 'Arctic Ice', hex: '#43B7F5' },
  { id: '#F97316', name: 'Solar Orange', hex: '#F97316' },
];

const HEADWEAR_OPTIONS = [
  { id: 'superhero_mask', name: 'Hero Mask', icon: '🎭' },
  { id: 'ninja_hood', name: 'Shadow Hood', icon: '🥷' },
  { id: 'explorer_hat', name: 'Explorer Fedora', icon: '🤠' },
  { id: 'cap', name: 'Hero Cap', icon: '🧢' },
  { id: 'academic', name: 'Scholar Cap', icon: '🎓' },
  { id: 'space_helmet', name: 'Space Visor', icon: '🚀' },
  { id: 'none', name: 'Natural Hair', icon: '👤' },
];

const OUTFIT_OPTIONS = [
  { id: 'superhero_suit', name: 'Heroic Spandex', icon: '⚡' },
  { id: 'cyber_armor', name: 'Iron Cyber Armor', icon: '🛡️' },
  { id: 'lab_coat', name: 'Scientist Coat', icon: '🔬' },
  { id: 'explorer_vest', name: 'Explorer Vest', icon: '🦺' },
  { id: 'cloak', name: 'Shadow Cloak', icon: '🪄' },
];

const ACCESSORY_OPTIONS = [
  { id: 'web_shooter', name: 'Web Shooter', icon: '🕸️' },
  { id: 'shield', name: 'Star Shield', icon: '🛡️' },
  { id: 'star_badge', name: 'Solar Crest', icon: '⭐' },
  { id: 'compass', name: 'Golden Compass', icon: '🧭' },
  { id: 'laser_tool', name: 'Quantum Blaster', icon: '🔦' },
  { id: 'magnifier', name: 'Detective Lens', icon: '🔍' },
  { id: 'none', name: 'None', icon: '✖️' },
];

const BACKPACK_OPTIONS = [
  { id: 'cape', name: 'Heroic Flying Cape', icon: '🦸' },
  { id: 'jetpack', name: 'Twin Jetpack', icon: '🚀' },
  { id: 'explorer_bag', name: 'Adventure Satchel', icon: '🎒' },
  { id: 'none', name: 'No Backpack', icon: '✖️' },
];

const BACKGROUND_OPTIONS = [
  { id: 'circuit', name: 'Cyber Grid', icon: '⚡' },
  { id: 'galaxy', name: 'Deep Space Nebula', icon: '🌌' },
  { id: 'sunrise', name: 'Golden Sunrise', icon: '🌅' },
  { id: 'forest', name: 'Emerald Forest', icon: '🌲' },
  { id: 'gradient_blue', name: 'Sky Gradient', icon: '☁️' },
];

const FRAME_OPTIONS = [
  { id: 'gold', name: 'Champion Gold', icon: '🏆' },
  { id: 'neon', name: 'Electric Cyan', icon: '⚡' },
  { id: 'diamond', name: 'Mystic Diamond', icon: '💎' },
  { id: 'stars', name: 'Galaxy Stars', icon: '✨' },
  { id: 'wood', name: 'Forest Oak', icon: '🪵' },
  { id: 'none', name: 'Minimalist', icon: '⭕' },
];

export const AvatarCustomizer: React.FC<AvatarCustomizerProps> = ({
  isOpen,
  onClose,
  activeProfile,
  onProfileUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'archetypes' | 'colors' | 'outfit' | 'gear' | 'frames'>('archetypes');
  const [currentConfig, setCurrentConfig] = useState<AvatarConfig>(activeProfile.avatar || DEFAULT_AVATAR);
  const [previewPose, setPreviewPose] = useState<'idle' | 'celebrate' | 'thinking'>('idle');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSelectPreset = (presetConfig: AvatarConfig) => {
    setCurrentConfig(presetConfig);
    setPreviewPose('celebrate');
    setTimeout(() => setPreviewPose('idle'), 1200);
  };

  const handleRandomize = () => {
    const randomPreset = ARCHETYPE_PRESETS[Math.floor(Math.random() * ARCHETYPE_PRESETS.length)];
    const randomColor = COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)].hex;
    const randomFrame = FRAME_OPTIONS[Math.floor(Math.random() * FRAME_OPTIONS.length)].id;
    setCurrentConfig({
      ...randomPreset.config,
      bodyColor: randomColor,
      frame: randomFrame,
    });
    setPreviewPose('celebrate');
    setTimeout(() => setPreviewPose('idle'), 1000);
  };

  const handleSave = async () => {
    setSaving(true);
    const updated: LearnerProfile = {
      ...activeProfile,
      avatar: currentConfig,
      avatar_color: currentConfig.bodyColor,
      updated_at: new Date().toISOString(),
    };

    await updateLearnerProfile(updated);
    onProfileUpdated(updated);
    setSaving(false);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#17345C]/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div className="bg-[#FFF9EF] max-w-3xl w-full rounded-3xl border-4 border-[#18294F] shadow-duo-navy max-h-[94vh] flex flex-col overflow-hidden">
        
        {/* Top Header */}
        <div className="bg-white px-5 sm:px-6 py-4 border-b-2 border-[#E5E7EB] flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#EF4444] text-white flex items-center justify-center font-black shadow-xs">
              <Zap className="w-5 h-5 fill-white" />
            </div>
            <div>
              <h2 className="text-xl font-black text-[#18294F]">
                Superhero Avatar Wardrobe
              </h2>
              <span className="text-[11px] font-bold text-[#777777]">
                Choose your superhero persona or customize gear &amp; colors
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#777777] hover:text-[#18294F] rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-6 h-6 stroke-[3]" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Live Character Preview Card */}
          <div className="card-tactile bg-white p-5 flex flex-col sm:flex-row items-center justify-between gap-5 border-2 border-[#E5E7EB]">
            <div className="flex items-center space-x-5">
              <div className="relative p-2 rounded-3xl bg-slate-50 border-2 border-slate-200 shadow-inner">
                <StudentAvatar avatar={currentConfig} size={110} pose={previewPose} />
              </div>
              <div className="space-y-1 text-left">
                <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#FFE4E6] text-[#E11D48] text-[10px] font-black uppercase">
                  <Flame className="w-3.5 h-3.5 fill-[#E11D48]" />
                  <span>Class 6 Guardian</span>
                </div>
                <h3 className="text-lg font-black text-[#18294F]">
                  {ARCHETYPE_PRESETS.find(p => p.id === currentConfig.archetype)?.name || 'Custom Superhero'}
                </h3>
                <p className="text-xs font-semibold text-[#777777] max-w-xs">
                  {ARCHETYPE_PRESETS.find(p => p.id === currentConfig.archetype)?.description || 'Personalized hero with custom armor and attributes.'}
                </p>
              </div>
            </div>

            {/* Pose Toggles & Randomize */}
            <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto">
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                <button
                  onClick={() => setPreviewPose('idle')}
                  className={`px-3 py-1 text-xs font-black rounded-lg transition-all cursor-pointer ${
                    previewPose === 'idle' ? 'bg-white text-[#18294F] shadow-xs' : 'text-[#777777]'
                  }`}
                >
                  Idle
                </button>
                <button
                  onClick={() => setPreviewPose('thinking')}
                  className={`px-3 py-1 text-xs font-black rounded-lg transition-all cursor-pointer ${
                    previewPose === 'thinking' ? 'bg-white text-[#18294F] shadow-xs' : 'text-[#777777]'
                  }`}
                >
                  Thinking
                </button>
                <button
                  onClick={() => setPreviewPose('celebrate')}
                  className={`px-3 py-1 text-xs font-black rounded-lg transition-all cursor-pointer ${
                    previewPose === 'celebrate' ? 'bg-white text-[#18294F] shadow-xs' : 'text-[#777777]'
                  }`}
                >
                  Celebrate!
                </button>
              </div>

              <button
                onClick={handleRandomize}
                className="btn-3d-white px-4 py-2 text-xs font-black flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <Dices className="w-4 h-4 text-[#FF8066]" />
                <span>Randomize Appearance</span>
              </button>
            </div>
          </div>

          {/* Navigation Category Tabs */}
          <div className="grid grid-cols-5 gap-1.5 bg-slate-100 p-1.5 rounded-2xl text-xs font-black text-center">
            <button
              onClick={() => setActiveTab('archetypes')}
              className={`py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === 'archetypes' ? 'bg-white text-[#18294F] shadow-xs' : 'text-[#777777]'
              }`}
            >
              🦸 Archetypes
            </button>
            <button
              onClick={() => setActiveTab('colors')}
              className={`py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === 'colors' ? 'bg-white text-[#18294F] shadow-xs' : 'text-[#777777]'
              }`}
            >
              🎨 Colors
            </button>
            <button
              onClick={() => setActiveTab('outfit')}
              className={`py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === 'outfit' ? 'bg-white text-[#18294F] shadow-xs' : 'text-[#777777]'
              }`}
            >
              🛡️ Suit &amp; Mask
            </button>
            <button
              onClick={() => setActiveTab('gear')}
              className={`py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === 'gear' ? 'bg-white text-[#18294F] shadow-xs' : 'text-[#777777]'
              }`}
            >
              🎒 Cape &amp; Gear
            </button>
            <button
              onClick={() => setActiveTab('frames')}
              className={`py-2 rounded-xl transition-all cursor-pointer ${
                activeTab === 'frames' ? 'bg-white text-[#18294F] shadow-xs' : 'text-[#777777]'
              }`}
            >
              ✨ Frames
            </button>
          </div>

          {/* Tab 1: Superhero Archetypes Grid */}
          {activeTab === 'archetypes' && (
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#777777]">
                Choose a Character Persona
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {ARCHETYPE_PRESETS.map((preset) => {
                  const isSelected = currentConfig.archetype === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset.config)}
                      className={`p-3 rounded-2xl border-2 text-center transition-all flex flex-col items-center cursor-pointer ${
                        isSelected 
                          ? 'border-[#EF4444] bg-[#FFF1F2] shadow-duo-coral' 
                          : 'border-[#E5E7EB] bg-white hover:border-slate-300'
                      }`}
                    >
                      <StudentAvatar avatar={preset.config} size={54} />
                      <span className="text-xs font-black text-[#18294F] mt-2 block leading-tight">
                        {preset.name}
                      </span>
                      <span className="text-[10px] text-[#777777] font-bold block mt-0.5">
                        {preset.badge}
                      </span>
                      {isSelected && (
                        <span className="mt-1.5 px-2 py-0.5 rounded-full bg-[#EF4444] text-white text-[9px] font-black uppercase">
                          Selected ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 2: Colors */}
          {activeTab === 'colors' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#777777] mb-2">
                  Primary Suit Color
                </h4>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setCurrentConfig(prev => ({ ...prev, bodyColor: c.hex }))}
                      className={`h-12 rounded-2xl border-2 flex items-center justify-center transition-all cursor-pointer ${
                        currentConfig.bodyColor === c.hex ? 'border-black scale-105 shadow-md' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    >
                      {currentConfig.bodyColor === c.hex && <Check className="w-5 h-5 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#777777] mb-2">
                  Secondary Cape / Accent Color
                </h4>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={`sec-${c.id}`}
                      onClick={() => setCurrentConfig(prev => ({ ...prev, secondaryColor: c.hex }))}
                      className={`h-12 rounded-2xl border-2 flex items-center justify-center transition-all cursor-pointer ${
                        currentConfig.secondaryColor === c.hex ? 'border-black scale-105 shadow-md' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    >
                      {currentConfig.secondaryColor === c.hex && <Check className="w-5 h-5 text-white" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Outfit & Mask */}
          {activeTab === 'outfit' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#777777] mb-2">
                  Headwear &amp; Hero Mask
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {HEADWEAR_OPTIONS.map((h) => (
                    <button
                      key={h.id}
                      onClick={() => setCurrentConfig(prev => ({ ...prev, headwear: h.id }))}
                      className={`p-3 rounded-2xl border-2 text-xs font-black flex items-center space-x-2 cursor-pointer ${
                        currentConfig.headwear === h.id 
                          ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]' 
                          : 'border-[#E5E7EB] bg-white text-[#18294F]'
                      }`}
                    >
                      <span className="text-lg">{h.icon}</span>
                      <span>{h.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#777777] mb-2">
                  Hero Suit &amp; Armor
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {OUTFIT_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => setCurrentConfig(prev => ({ ...prev, outfit: o.id }))}
                      className={`p-3 rounded-2xl border-2 text-xs font-black flex items-center space-x-2 cursor-pointer ${
                        currentConfig.outfit === o.id 
                          ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]' 
                          : 'border-[#E5E7EB] bg-white text-[#18294F]'
                      }`}
                    >
                      <span className="text-lg">{o.icon}</span>
                      <span>{o.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Gear & Accessories */}
          {activeTab === 'gear' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#777777] mb-2">
                  Backpack / Flight Cape
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {BACKPACK_OPTIONS.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => setCurrentConfig(prev => ({ ...prev, backpack: b.id }))}
                      className={`p-3 rounded-2xl border-2 text-xs font-black flex items-center space-x-2 cursor-pointer ${
                        currentConfig.backpack === b.id 
                          ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]' 
                          : 'border-[#E5E7EB] bg-white text-[#18294F]'
                      }`}
                    >
                      <span className="text-lg">{b.icon}</span>
                      <span>{b.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#777777] mb-2">
                  Hand Accessory &amp; Gear
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {ACCESSORY_OPTIONS.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => setCurrentConfig(prev => ({ ...prev, accessory: a.id }))}
                      className={`p-3 rounded-2xl border-2 text-xs font-black flex items-center space-x-2 cursor-pointer ${
                        currentConfig.accessory === a.id 
                          ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]' 
                          : 'border-[#E5E7EB] bg-white text-[#18294F]'
                      }`}
                    >
                      <span className="text-lg">{a.icon}</span>
                      <span>{a.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#777777] mb-2">
                  Background Aura
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {BACKGROUND_OPTIONS.map((bg) => (
                    <button
                      key={bg.id}
                      onClick={() => setCurrentConfig(prev => ({ ...prev, background: bg.id }))}
                      className={`p-3 rounded-2xl border-2 text-xs font-black flex items-center space-x-2 cursor-pointer ${
                        currentConfig.background === bg.id 
                          ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]' 
                          : 'border-[#E5E7EB] bg-white text-[#18294F]'
                      }`}
                    >
                      <span className="text-lg">{bg.icon}</span>
                      <span>{bg.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: Frames */}
          {activeTab === 'frames' && (
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#777777]">
                Mastery Avatar Frame
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {FRAME_OPTIONS.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setCurrentConfig(prev => ({ ...prev, frame: f.id }))}
                    className={`p-3.5 rounded-2xl border-2 text-xs font-black flex items-center space-x-2.5 cursor-pointer ${
                      currentConfig.frame === f.id 
                        ? 'border-[#EAB308] bg-[#FEF9C3] text-[#854D0E] shadow-duo-yellow' 
                        : 'border-[#E5E7EB] bg-white text-[#18294F]'
                    }`}
                  >
                    <span className="text-xl">{f.icon}</span>
                    <span>{f.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Modal Bottom Actions */}
        <div className="bg-white px-6 py-4 border-t-2 border-[#E5E7EB] flex items-center justify-between">
          <button
            onClick={onClose}
            className="btn-3d-white px-5 py-2.5 text-xs font-black cursor-pointer"
          >
            Change Later
          </button>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setCurrentConfig(activeProfile.avatar || DEFAULT_AVATAR)}
              className="text-xs font-bold text-[#777777] hover:text-[#18294F] cursor-pointer"
            >
              Reset
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-3d-green px-8 py-3 text-xs font-black shadow-duo-green flex items-center space-x-2 cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{saving ? 'Saving...' : saveSuccess ? 'Saved! ✓' : 'Save Avatar'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
