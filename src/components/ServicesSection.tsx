import React, { useState } from 'react';
import { 
  Code2, 
  Flame, 
  Briefcase, 
  ShoppingBag, 
  Palette, 
  Film, 
  Smartphone, 
  Sparkles, 
  Share2, 
  ArrowRight, 
  Check, 
  Clock, 
  Layers,
  X
} from 'lucide-react';
import { SERVICES } from '../data/agencyData';
import { ServiceItem } from '../types';
import GradientText from './GradientText';

interface ServicesSectionProps {
  onSelectServiceForEnquiry: (serviceTitle: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onSelectServiceForEnquiry }) => {
  const [filter, setFilter] = useState<'all' | 'web' | 'video'>('all');
  const [activeModalService, setActiveModalService] = useState<ServiceItem | null>(null);

  const getIcon = (name: string) => {
    switch (name) {
      case 'Code2': return <Code2 className="w-5 h-5" />;
      case 'Flame': return <Flame className="w-5 h-5 text-amber-400" />;
      case 'Briefcase': return <Briefcase className="w-5 h-5 text-blue-400" />;
      case 'ShoppingBag': return <ShoppingBag className="w-5 h-5 text-emerald-400" />;
      case 'Palette': return <Palette className="w-5 h-5 text-pink-400" />;
      case 'Film': return <Film className="w-5 h-5 text-purple-400" />;
      case 'Smartphone': return <Smartphone className="w-5 h-5 text-cyan-400" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5 text-amber-300" />;
      case 'Share2': return <Share2 className="w-5 h-5 text-indigo-400" />;
      default: return <Layers className="w-5 h-5" />;
    }
  };

  const filteredServices = SERVICES.filter(service => {
    if (filter === 'all') return true;
    return service.category === filter;
  });

  return (
    <section id="services" className="relative py-24 sm:py-32 bg-[#050505]/75 backdrop-blur-[1px] border-t border-white/5">
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-indigo-400 mb-3 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
              <span>Full-Stack Creative Capabilities</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold text-white font-['Space_Grotesk'] tracking-tight">
              Crafted For Impact. <br />
              <GradientText
                colors={['#ffffff', '#818cf8', '#6366f1', '#c084fc', '#ffffff']}
                animationSpeed={5}
                className="!mx-0 inline-flex font-bold tracking-tight"
              >
                Websites & Video Production.
              </GradientText>
            </h2>
            <p className="mt-4 text-base text-zinc-400 font-light leading-relaxed">
              From zero-latency modern web apps to viral short-form editing and brand commercials, 
              we build every asset with precision, speed, and measurable business growth in mind.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 p-1.5 rounded-full glass-pill self-start md:self-auto">
            <button
              onClick={() => setFilter('all')}
              className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer ${
                filter === 'all'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-white/20'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              All ({SERVICES.length})
            </button>
            <button
              onClick={() => setFilter('web')}
              className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer ${
                filter === 'web'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-white/20'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Web Dev (5)
            </button>
            <button
              onClick={() => setFilter('video')}
              className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer ${
                filter === 'video'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-white/20'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Video Editing (4)
            </button>
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => {
            const isWeb = service.category === 'web';
            return (
              <div
                key={service.id}
                className="group relative rounded-3xl glass-card p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  {/* Top Row: Icon & Badge */}
                  <div className="flex items-center justify-between mb-5">
                    <div className={`p-3 rounded-2xl ${
                      isWeb ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20' : 'bg-purple-500/15 text-purple-400 border border-purple-500/20'
                    }`}>
                      {getIcon(service.iconName)}
                    </div>
                    <div className="flex items-center gap-2">
                      {service.badge && (
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full glass-badge text-indigo-300">
                          {service.badge}
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-[11px] text-zinc-400 font-mono">
                        <Clock className="w-3 h-3 text-indigo-400" />
                        {service.turnaround}
                      </span>
                    </div>
                  </div>

                  {/* Title & Short Description */}
                  <h3 className="text-xl font-bold text-white mb-2 font-['Space_Grotesk'] group-hover:text-indigo-300 transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-sm text-zinc-400 mb-6 leading-relaxed font-light">
                    {service.shortDesc}
                  </p>

                  {/* Key Deliverables */}
                  <div className="space-y-2 mb-6">
                    <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500">
                      Included Deliverables
                    </div>
                    {service.deliverables.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-zinc-300">
                        <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{item}</span>
                      </div>
                    ))}
                    {service.deliverables.length > 3 && (
                      <div className="text-[11px] text-zinc-500 pl-5">
                        + {service.deliverables.length - 3} more deliverables
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions Bottom Bar */}
                <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-3">
                  <button
                    onClick={() => setActiveModalService(service)}
                    className="text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => onSelectServiceForEnquiry(service.title)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full glass-pill hover:bg-indigo-600 text-xs font-bold uppercase tracking-wider text-white transition-all group/btn cursor-pointer"
                  >
                    <span>Inquire</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform text-indigo-400 group-hover/btn:text-white" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Highlight Banner at the bottom of services */}
        <div className="mt-16 p-8 sm:p-10 rounded-3xl glass-panel flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-badge text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Need a Custom Hybrid Package?</span>
            </div>
            <div className="text-lg sm:text-xl font-bold text-white font-['Space_Grotesk']">
              Website Development + Ongoing Video Content Retainer
            </div>
            <p className="text-sm text-zinc-400 mt-1 max-w-xl font-light">
              Bundle your web development sprint with video editing retainers for synchronized branding, unified storytelling, and startup package discounts.
            </p>
          </div>
          <button
            onClick={() => onSelectServiceForEnquiry('Website Development + Video Editing Bundle')}
            className="shrink-0 px-7 py-3.5 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold uppercase tracking-widest transition-all shadow-lg shadow-indigo-500/25 cursor-pointer border border-white/20"
          >
            Get Custom Bundle Quote
          </button>
        </div>
      </div>

      {/* Service Details Modal */}
      {activeModalService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
          <div className="relative w-full max-w-2xl glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden border border-white/15">
            {/* Close Button */}
            <button
              onClick={() => setActiveModalService(null)}
              className="absolute top-5 right-5 p-2 rounded-full glass-pill hover:bg-white/20 text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Content */}
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                {getIcon(activeModalService.iconName)}
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-zinc-400">
                  {activeModalService.category === 'web' ? 'Website Development' : 'Video Production'}
                </span>
                <h3 className="text-2xl font-bold text-white font-['Space_Grotesk']">
                  {activeModalService.title}
                </h3>
              </div>
            </div>

            <p className="text-sm text-zinc-300 leading-relaxed mb-6 font-light">
              {activeModalService.fullDesc}
            </p>

            {/* Deliverables Checklist */}
            <div className="mb-6">
              <h4 className="text-xs uppercase tracking-wider font-bold text-zinc-400 mb-3">
                Full Scope of Deliverables:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeModalService.deliverables.map((item, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-zinc-200 glass-card p-3 rounded-xl">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tech Stack & Turnaround */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl glass-card mb-6">
              <div>
                <div className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Tech & Tools</div>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {activeModalService.technologies.map((t, idx) => (
                    <span key={idx} className="text-xs font-mono px-2.5 py-0.5 rounded-full glass-pill text-indigo-200">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Turnaround</div>
                <div className="text-sm font-bold text-white flex items-center gap-1.5 mt-0.5">
                  <Clock className="w-4 h-4 text-indigo-400" />
                  {activeModalService.turnaround}
                </div>
              </div>
            </div>

            {/* Modal Bottom CTAs */}
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setActiveModalService(null)}
                className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const title = activeModalService.title;
                  setActiveModalService(null);
                  onSelectServiceForEnquiry(title);
                }}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold uppercase tracking-widest transition-all shadow-lg shadow-indigo-500/25 cursor-pointer border border-white/20"
              >
                Inquire For This Service
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
