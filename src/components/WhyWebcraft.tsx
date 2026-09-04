import React, { useState } from 'react';
import { 
  Layout, 
  Zap, 
  MonitorPlay, 
  Clock, 
  DollarSign, 
  Users, 
  CheckCircle2, 
  XCircle,
  Sparkles,
  Award,
  ShieldCheck
} from 'lucide-react';
import { WHY_WEBCRAFT, COMPARISON_DATA } from '../data/agencyData';
import GradientText from './GradientText';

export const WhyWebcraft: React.FC = () => {
  const [showComparison, setShowComparison] = useState(true);

  const getWhyIcon = (name: string) => {
    switch (name) {
      case 'Layout': return <Layout className="w-5 h-5 text-cyan-400" />;
      case 'Zap': return <Zap className="w-5 h-5 text-amber-400" />;
      case 'MonitorPlay': return <MonitorPlay className="w-5 h-5 text-purple-400" />;
      case 'Clock': return <Clock className="w-5 h-5 text-emerald-400" />;
      case 'DollarSign': return <DollarSign className="w-5 h-5 text-blue-400" />;
      case 'Users': return <Users className="w-5 h-5 text-pink-400" />;
      default: return <Sparkles className="w-5 h-5 text-cyan-400" />;
    }
  };

  return (
    <section id="why-us" className="relative py-24 sm:py-32 bg-[#050505]/75 backdrop-blur-[1px] border-t border-white/5">
      {/* Background ambient light */}
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-indigo-400 mb-3 px-3 py-1 rounded-full bg-white/5 border border-white/10">
            <Award className="w-3.5 h-3.5 text-indigo-400" />
            <span>The WEBCRAFT Difference</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold text-white font-['Space_Grotesk'] tracking-tight">
            Why High-Growth Startups & Creators Choose{' '}
            <GradientText
              colors={['#ffffff', '#818cf8', '#6366f1', '#c084fc', '#ffffff']}
              animationSpeed={4}
              className="inline-flex font-bold tracking-tight"
            >
              WEBCRAFT.
            </GradientText>
          </h2>
          <p className="mt-4 text-base text-zinc-400 font-light leading-relaxed">
            We reject bureaucratic agency bloat and generic Fiverr templates. 
            We build high-octane web products and cinematic video edits that establish market authority from day one.
          </p>
        </div>

        {/* 6 Value Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {WHY_WEBCRAFT.map((item, index) => (
            <div
              key={index}
              className="relative p-6 sm:p-8 rounded-3xl glass-card transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl glass-pill flex items-center justify-center mb-5 group-hover:scale-105 transition-all text-indigo-400">
                  {getWhyIcon(item.icon)}
                </div>
                <h3 className="text-lg font-bold text-white mb-2.5 font-['Space_Grotesk'] group-hover:text-indigo-300 transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed font-light">
                  {item.description}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-white/5 flex items-center gap-2 text-[10px] uppercase tracking-wider font-mono text-zinc-400">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                <span>Verified Quality Standard</span>
              </div>
            </div>
          ))}
        </div>

        {/* Agency Comparison Matrix */}
        <div className="rounded-3xl glass-panel p-6 sm:p-10 shadow-2xl overflow-hidden relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-white/10">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-400">Head-to-Head</div>
              <h3 className="text-2xl font-bold text-white font-['Space_Grotesk']">
                Traditional Agencies vs. WEBCRAFT
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 font-mono glass-badge px-3 py-1 rounded-full">Verified Studio Metric</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[550px]">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-zinc-400">
                  <th className="py-3 px-4 w-1/3">Benchmark Criteria</th>
                  <th className="py-3 px-4 text-zinc-500">Traditional Agencies / Freelancers</th>
                  <th className="py-3 px-4 text-indigo-300 bg-indigo-950/40 rounded-t-xl border-t border-indigo-500/20">WEBCRAFT Studio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {COMPARISON_DATA.map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-4 font-semibold text-zinc-300">
                      {row.feature}
                    </td>
                    <td className="py-4 px-4 text-zinc-400">
                      <div className="flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-rose-500/80 shrink-0" />
                        <span className="font-light">{row.others}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-white font-medium bg-indigo-950/25">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                        <span className="text-indigo-100">{row.webcraft}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
