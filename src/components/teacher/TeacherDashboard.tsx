import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { 
  Users, 
  AlertTriangle, 
  Search, 
  Eye, 
  X,
  Sparkles,
  Info,
  Lightbulb,
  CheckCircle2
} from 'lucide-react';
import { getTeacherClassAnalytics } from '../../services/dataService';
import { Attempt } from '../../types';

export const TeacherDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentDetail, setSelectedStudentDetail] = useState<any | null>(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    const data = await getTeacherClassAnalytics();
    setAnalytics(data);
    setLoading(false);
  };

  if (loading || !analytics) {
    return (
      <div className="p-16 text-center text-[#777777] font-black">
        Loading teacher analytics...
      </div>
    );
  }

  const conceptChartData = Object.values(analytics.conceptBreakdown).map((c: any) => ({
    name: c.concept_name.length > 18 ? c.concept_name.substring(0, 16) + '...' : c.concept_name,
    fullName: c.concept_name,
    accuracy: c.accuracy,
    attempts: c.questions_attempted,
  }));

  const filteredStudents = analytics.studentSummaries.filter((s: any) =>
    s.profile.display_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10 animate-fadeIn pb-16 max-w-5xl mx-auto">
      
      {/* 1. HEADER */}
      <div className="card-tactile p-6 sm:p-8 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#EDE5FF] text-[#A559D9] text-xs font-black mb-2 border border-[#CE82FF]/30">
            <Users className="w-3.5 h-3.5 text-[#CE82FF]" />
            <span>Teacher Analytics & Intervention Hub</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#17345C] tracking-tight">
            Class 6 Mathematics: Fractions Mastery
          </h1>
          <p className="text-xs sm:text-sm text-[#777777] font-semibold mt-1">
            Concept diagnostic data, student error patterns, and actionable reteaching recommendations.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-black text-[#46A302] bg-[#DDF8E8] border border-[#58CC02]/30 px-3 py-1.5 rounded-xl self-start md:self-auto">
          <span className="w-2 h-2 rounded-full bg-[#58CC02] animate-pulse"></span>
          <span>Read-Only Sync Active</span>
        </div>
      </div>

      {/* 2. STAT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="card-tactile p-5 flex flex-col justify-between">
          <span className="text-xs font-black text-[#777777] uppercase tracking-wider">Demo Learners</span>
          <div className="mt-2">
            <span className="text-3xl font-black text-[#17345C]">{analytics.studentCount}</span>
            <p className="text-xs font-bold text-[#A0AEC0] mt-0.5">Class 6 Section A</p>
          </div>
        </div>

        <div className="card-tactile p-5 flex flex-col justify-between">
          <span className="text-xs font-black text-[#777777] uppercase tracking-wider">Class Accuracy</span>
          <div className="mt-2">
            <span className="text-3xl font-black text-[#58CC02]">{analytics.classAccuracy}%</span>
            <p className="text-xs font-bold text-[#A0AEC0] mt-0.5">Across logged questions</p>
          </div>
        </div>

        <div className="card-tactile p-5 flex flex-col justify-between">
          <span className="text-xs font-black text-[#777777] uppercase tracking-wider">Logged Attempts</span>
          <div className="mt-2">
            <span className="text-3xl font-black text-[#1CB0F6]">{analytics.totalAttempts}</span>
            <p className="text-xs font-bold text-[#A0AEC0] mt-0.5">Stored interactions</p>
          </div>
        </div>

        <div className="card-tactile p-5 flex flex-col justify-between">
          <span className="text-xs font-black text-[#777777] uppercase tracking-wider">Need Support</span>
          <div className="mt-2">
            <span className="text-3xl font-black text-[#FF4B4B]">
              {analytics.studentSummaries.filter((s: any) => s.needsSupport).length}
            </span>
            <p className="text-xs font-bold text-[#FF4B4B] mt-0.5">&lt;65% Accuracy</p>
          </div>
        </div>
      </div>

      {/* 3. RECHARTS CONCEPT MASTERY BAR CHART */}
      <div className="card-tactile p-6 bg-white space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-black text-[#17345C]">
              Concept Mastery Accuracy
            </h2>
            <p className="text-xs text-[#777777] font-semibold mt-0.5">
              Class performance per fraction competence (Target: ≥80% mastery line)
            </p>
          </div>
          <span className="text-xs font-black text-[#46A302] bg-[#DDF8E8] px-3 py-1 rounded-full border border-[#58CC02]/30 self-start sm:self-auto">
            Goal: ≥80%
          </span>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={conceptChartData} margin={{ top: 10, right: 20, left: -10, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#17345C', fontWeight: 700 }} interval={0} angle={-10} textAnchor="end" />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#17345C', fontWeight: 700 }} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-[#17345C] text-white text-xs p-3 rounded-2xl shadow-lg space-y-1 font-bold">
                        <p>{data.fullName}</p>
                        <p className="text-[#58CC02]">Accuracy: {data.accuracy}%</p>
                        <p className="text-[#A0AEC0]">Attempts: {data.attempts}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="accuracy" radius={[8, 8, 0, 0]} maxBarSize={48}>
                {conceptChartData.map((entry: any, index: number) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.accuracy >= 80 ? '#58CC02' : entry.accuracy >= 65 ? '#1CB0F6' : '#FF4B4B'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. TEACHER ACTION CARDS & COMMON MISCONCEPTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recommended Concepts for Targeted Reteaching */}
        <div className="card-tactile p-6 bg-white space-y-4">
          <div className="flex items-center space-x-2 text-[#FF4B4B]">
            <AlertTriangle className="w-5 h-5" />
            <h3 className="text-lg font-black text-[#17345C]">
              Concepts for Targeted Reteaching
            </h3>
          </div>
          <p className="text-xs text-[#777777] font-semibold">
            Surfaced automatically where class accuracy is below 65%:
          </p>

          {analytics.conceptsToReteach.length === 0 ? (
            <div className="p-4 bg-[#DDF8E8] rounded-2xl text-xs font-bold text-[#14532D]">
              ✅ All assessed concepts are meeting target mastery!
            </div>
          ) : (
            <div className="space-y-3">
              {analytics.conceptsToReteach.map((item: any, i: number) => (
                <div key={i} className="p-4 bg-[#FFE5E5] border border-[#FF4B4B]/30 rounded-2xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-[#991B1B]">{item.concept_name}</span>
                    <span className="text-[10px] font-black uppercase text-[#FF4B4B] bg-white px-2 py-0.5 rounded-full border border-[#FF4B4B]/30">
                      {item.accuracy}% Accuracy
                    </span>
                  </div>
                  <p className="text-xs text-[#7F1D1D] font-semibold leading-relaxed">
                    💡 <strong>Suggested Teacher Action: </strong>{item.recommended_action}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Common Misconception Patterns */}
        <div className="card-tactile p-6 bg-white space-y-4">
          <div className="flex items-center space-x-2 text-[#FFC800]">
            <Sparkles className="w-5 h-5 text-[#FFC800]" />
            <h3 className="text-lg font-black text-[#17345C]">
              Frequent Class Misconceptions
            </h3>
          </div>
          <p className="text-xs text-[#777777] font-semibold">
            Specific incorrect reasoning observed across student attempts:
          </p>

          {analytics.commonMisconceptions.length === 0 ? (
            <p className="text-xs text-[#777777] italic py-4">No repeated error patterns logged yet.</p>
          ) : (
            <div className="space-y-3">
              {analytics.commonMisconceptions.map((m: any, idx: number) => (
                <div key={idx} className="p-3.5 bg-[#FFF7D6] border border-[#FFC800]/30 rounded-2xl text-xs font-semibold space-y-1">
                  <div className="flex items-center justify-between text-[#78350F] font-black">
                    <span className="capitalize">{m.concept.replace('_', ' ')}</span>
                    <span className="text-[10px] bg-white text-[#B45309] px-2 py-0.5 rounded-full border border-[#FFC800]/40 font-black">
                      {m.count} occurrences
                    </span>
                  </div>
                  <p className="text-[#92400E] leading-relaxed">
                    {m.misconception}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* 5. STUDENT ROSTER */}
      <div className="card-tactile p-6 bg-white space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-[#17345C]">
              Learner Progress Roster
            </h2>
            <p className="text-xs text-[#777777] font-semibold">
              Track individual learner attempts and inspect student diagnostics
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#777777] absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by student name..."
              className="w-full pl-9 pr-3 py-2 text-xs font-bold border-2 border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#1CB0F6]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-semibold">
            <thead>
              <tr className="border-b-2 border-[#E5E7EB] text-[#777777] font-black uppercase text-[10px]">
                <th className="pb-3">Student Name</th>
                <th className="pb-3">Lang</th>
                <th className="pb-3">Attempts</th>
                <th className="pb-3">Accuracy</th>
                <th className="pb-3">Missions</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y border-[#E5E7EB]">
              {filteredStudents.map((s: any) => (
                <tr key={s.profile.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 font-black text-[#17345C] flex items-center space-x-2.5">
                    <div
                      className="w-7 h-7 rounded-xl flex items-center justify-center text-white text-xs font-black shadow-xs"
                      style={{ backgroundColor: s.profile.avatar_color || '#58CC02' }}
                    >
                      {s.profile.display_name.charAt(0)}
                    </div>
                    <span>{s.profile.display_name}</span>
                  </td>
                  <td className="py-3.5 text-[#777777] uppercase font-mono text-[10px]">
                    {s.profile.preferred_language}
                  </td>
                  <td className="py-3.5 text-[#17345C] font-bold">
                    {s.totalAttempts} items
                  </td>
                  <td className="py-3.5">
                    <span className={`font-black ${
                      s.accuracy >= 80 ? 'text-[#58CC02]' : s.accuracy >= 65 ? 'text-[#1CB0F6]' : 'text-[#FF4B4B]'
                    }`}>
                      {s.accuracy}%
                    </span>
                  </td>
                  <td className="py-3.5 text-[#777777]">
                    {s.masteredMissionsCount} of 3
                  </td>
                  <td className="py-3.5">
                    {s.needsSupport ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#FFE5E5] text-[#FF4B4B]">
                        Needs Support
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#DDF8E8] text-[#46A302]">
                        On Track
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={() => setSelectedStudentDetail(s)}
                      className="btn-3d-white px-3 py-1 text-[11px] font-black cursor-pointer inline-flex items-center space-x-1"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Details</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. STUDENT DETAIL MODAL */}
      {selectedStudentDetail && (
        <div className="fixed inset-0 z-50 bg-[#17345C]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="card-tactile bg-white max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#E5E7EB] pb-4">
              <div className="flex items-center space-x-3">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center text-white text-base font-black shadow-xs"
                  style={{ backgroundColor: selectedStudentDetail.profile.avatar_color || '#58CC02' }}
                >
                  {selectedStudentDetail.profile.display_name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-black text-[#17345C]">
                    {selectedStudentDetail.profile.display_name}
                  </h3>
                  <p className="text-xs text-[#777777] font-semibold">
                    Language: {selectedStudentDetail.profile.preferred_language.toUpperCase()} • Total Items: {selectedStudentDetail.totalAttempts}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudentDetail(null)}
                className="p-1.5 text-[#777777] hover:text-[#17345C] rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-6 h-6 stroke-[3]" />
              </button>
            </div>

            {/* Student Concept Breakdown */}
            <h4 className="text-xs font-black uppercase tracking-wider text-[#777777]">
              Concept Breakdown
            </h4>
            <div className="space-y-2">
              {Object.values(selectedStudentDetail.conceptBreakdown).map((cb: any) => (
                <div key={cb.concept} className="p-3 bg-slate-50 border border-[#E5E7EB] rounded-2xl flex items-center justify-between text-xs font-semibold">
                  <div>
                    <span className="font-black text-[#17345C]">{cb.concept_name}</span>
                    <p className="text-[11px] text-[#777777]">
                      {cb.questions_correct} of {cb.questions_attempted} correct
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`font-black text-sm ${
                      cb.accuracy >= 80 ? 'text-[#58CC02]' : cb.accuracy >= 65 ? 'text-[#1CB0F6]' : 'text-[#FF4B4B]'
                    }`}>
                      {cb.accuracy}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-4 border-t border-[#E5E7EB]">
              <button
                onClick={() => setSelectedStudentDetail(null)}
                className="btn-3d-white px-6 py-2.5 text-xs font-black cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
