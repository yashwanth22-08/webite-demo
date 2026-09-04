import React, { useState, useRef } from 'react';
import { 
  ExternalLink, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  X, 
  Monitor, 
  Smartphone, 
  Tablet, 
  Sparkles, 
  ArrowUpRight, 
  Check, 
  Layers 
} from 'lucide-react';
import { PORTFOLIO_PROJECTS } from '../data/agencyData';
import { ProjectItem } from '../types';
import GradientText from './GradientText';

interface PortfolioSectionProps {
  onStartProjectWithRef: (projectName: string) => void;
}

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({ onStartProjectWithRef }) => {
  const [filter, setFilter] = useState<'all' | 'web' | 'video'>('all');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  
  // Video player modal state
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [deviceView, setDeviceView] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const filteredProjects = PORTFOLIO_PROJECTS.filter(project => {
    if (filter === 'all') return true;
    return project.category === filter;
  });

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <section id="work" className="relative py-24 sm:py-32 bg-[#050505]/75 backdrop-blur-[1px] border-t border-white/5">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header & Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-indigo-400 mb-3 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Selected Case Studies</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold text-white font-['Space_Grotesk'] tracking-tight">
              Crafted Work That <br />
              <GradientText
                colors={['#ffffff', '#a5b4fc', '#6366f1', '#e879f9', '#ffffff']}
                animationSpeed={5}
                className="!mx-0 inline-flex font-bold tracking-tight"
              >
                Commands Attention.
              </GradientText>
            </h2>
            <p className="mt-4 text-base text-zinc-400 font-light leading-relaxed">
              Explore recent production deployments and high-retention video edits delivered for venture-backed startups, creators, and brands.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1.5 rounded-full glass-pill self-start md:self-auto">
            <button
              onClick={() => setFilter('all')}
              className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer ${
                filter === 'all'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-white/20'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              All Projects ({PORTFOLIO_PROJECTS.length})
            </button>
            <button
              onClick={() => setFilter('web')}
              className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer ${
                filter === 'web'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-white/20'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Websites & Apps
            </button>
            <button
              onClick={() => setFilter('video')}
              className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer ${
                filter === 'video'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-white/20'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Video Editing & Reels
            </button>
          </div>
        </div>

        {/* Portfolio Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => {
            const isWeb = project.category === 'web';
            return (
              <div
                key={project.id}
                onClick={() => setActiveProject(project)}
                className="group relative rounded-3xl glass-card overflow-hidden hover:border-indigo-500/40 transition-all duration-500 flex flex-col cursor-pointer hover:-translate-y-1 hover:shadow-2xl shadow-xl"
              >
                {/* Media Thumbnail Container */}
                <div className="relative aspect-[16/10] overflow-hidden bg-zinc-950">
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/20 to-transparent" />

                  {/* Impact Metric Badge */}
                  <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-badge text-xs font-bold text-white shadow-lg">
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                    <span>{project.impactMetric}</span>
                  </div>

                  {/* Category Pill */}
                  <div className="absolute top-4 right-4 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full glass-pill text-zinc-200">
                    {isWeb ? 'Website' : 'Video Edit'}
                  </div>

                  {/* Hover Play / View Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-sm">
                    <div className="px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-xl scale-90 group-hover:scale-100 transition-transform border border-white/20">
                      {isWeb ? <ArrowUpRight className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                      <span>{isWeb ? 'View Case Study' : 'Watch Video Demo'}</span>
                    </div>
                  </div>
                </div>

                {/* Project Info Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-mono text-indigo-400 mb-1 uppercase tracking-wider">
                      {project.client}
                    </div>
                    <h3 className="text-xl font-bold text-white font-['Space_Grotesk'] group-hover:text-indigo-300 transition-colors mb-2">
                      {project.title}
                    </h3>
                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed mb-4 font-light">
                      {project.summary}
                    </p>
                  </div>

                  {/* Tags & Action Link */}
                  <div>
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {project.tags.slice(0, 3).map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-mono px-2.5 py-0.5 rounded-full glass-pill text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs font-semibold text-zinc-400 group-hover:text-white transition-colors">
                      <span>Explore Deliverables</span>
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform text-indigo-400" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Project Preview Modal */}
      {activeProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xl">
          <div className="relative w-full max-w-4xl max-h-[90vh] glass-panel rounded-3xl flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-white/15">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-indigo-400 uppercase tracking-wider">
                  {activeProject.client}
                </span>
                <span className="text-zinc-600">|</span>
                <span className="text-sm font-bold text-white font-['Space_Grotesk']">
                  {activeProject.title}
                </span>
              </div>
              <button
                onClick={() => setActiveProject(null)}
                className="p-1.5 rounded-full glass-pill hover:bg-white/20 text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Media Player or Responsive Simulation */}
              {activeProject.category === 'video' ? (
                <div className="relative rounded-xl overflow-hidden bg-black border border-white/10 flex flex-col items-center">
                  <div className={`w-full ${activeProject.videoAspect === 'vertical' ? 'max-w-sm aspect-[9/16]' : 'aspect-video'} relative bg-zinc-950 flex items-center justify-center`}>
                    <video
                      ref={videoRef}
                      src={activeProject.videoPreviewUrl}
                      poster={activeProject.imageUrl}
                      autoPlay
                      loop
                      playsInline
                      muted={isMuted}
                      className="w-full h-full object-contain"
                    />

                    {/* Video Player Floating Controls */}
                    <div className="absolute bottom-4 left-4 right-4 p-2 rounded-xl bg-black/70 backdrop-blur-md border border-white/15 flex items-center justify-between text-white">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={togglePlay}
                          className="p-1.5 rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
                        >
                          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                        </button>
                        <button
                          onClick={toggleMute}
                          className="p-1.5 rounded-lg hover:bg-white/20 transition-colors cursor-pointer"
                        >
                          {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
                        </button>
                        <span className="text-xs font-mono text-zinc-400">4K Master Reel</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                          {activeProject.impactMetric}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  {/* Device Switcher for Web Previews */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span>Simulated Viewport:</span>
                      <div className="inline-flex rounded-lg bg-white/5 border border-white/10 p-0.5">
                        <button
                          onClick={() => setDeviceView('desktop')}
                          className={`p-1.5 rounded ${deviceView === 'desktop' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'}`}
                          title="Desktop View"
                        >
                          <Monitor className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeviceView('tablet')}
                          className={`p-1.5 rounded ${deviceView === 'tablet' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'}`}
                          title="Tablet View"
                        >
                          <Tablet className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeviceView('mobile')}
                          className={`p-1.5 rounded ${deviceView === 'mobile' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'}`}
                          title="Mobile View"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-xs font-mono text-indigo-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-400" />
                      <span>Speed Tested: 99/100</span>
                    </div>
                  </div>

                  {/* Browser Window Mockup */}
                  <div className="rounded-xl border border-white/10 overflow-hidden bg-black/60 shadow-xl transition-all mx-auto"
                    style={{
                      maxWidth: deviceView === 'desktop' ? '100%' : deviceView === 'tablet' ? '640px' : '380px'
                    }}
                  >
                    <div className="flex items-center justify-between px-4 py-2.5 bg-white/[0.04] border-b border-white/10 text-xs font-mono text-zinc-400">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                      </div>
                      <span className="text-[11px] truncate">{activeProject.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.webcraft.dev</span>
                      <div className="w-4" />
                    </div>
                    <div className="relative aspect-video max-h-[420px] overflow-hidden">
                      <img
                        src={activeProject.imageUrl}
                        alt={activeProject.title}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Project Deep Dive Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                <div className="md:col-span-2">
                  <h4 className="text-base font-bold text-white mb-2 font-['Space_Grotesk']">
                    Case Study Overview
                  </h4>
                  <p className="text-sm text-zinc-300 leading-relaxed mb-4 font-light">
                    {activeProject.summary}
                  </p>
                  <div className="space-y-2">
                    <div className="text-xs uppercase font-bold text-zinc-400">Scope of Work Delivered:</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeProject.deliverables.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-zinc-300 bg-white/5 p-2 rounded-lg border border-white/5">
                          <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 p-5 rounded-2xl glass-card self-start">
                  <div>
                    <div className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Key Outcome</div>
                    <div className="text-xl font-bold text-indigo-300 font-['Space_Grotesk'] mt-0.5">
                      {activeProject.impactMetric}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Technologies Used</div>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {activeProject.tags.map((t, i) => (
                        <span key={i} className="text-[11px] font-mono px-2.5 py-0.5 rounded-full glass-pill text-zinc-200">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const title = activeProject.title;
                      setActiveProject(null);
                      onStartProjectWithRef(title);
                    }}
                    className="w-full py-3 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold uppercase tracking-widest transition-all cursor-pointer shadow-md shadow-indigo-500/25 border border-white/20"
                  >
                    Build Something Similar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
