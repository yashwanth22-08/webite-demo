import React from 'react';
import { ArrowRight, Play, Sparkles, Code2, Film, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import { HeroCanvas } from './HeroCanvas';
import { COMPANY_INFO } from '../data/agencyData';
import GradientText from './GradientText';

interface HeroProps {
  onStartProject: () => void;
  onViewWork: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onStartProject, onViewWork }) => {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center pt-28 pb-16 lg:pt-36 lg:pb-24 overflow-hidden"
    >
      {/* Dynamic 3D/Digital Mesh Canvas Background */}
      <HeroCanvas />

      {/* Atmospheric Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-gradient-to-tr from-indigo-600/20 via-purple-600/15 to-indigo-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-purple-600/15 rounded-full blur-[120px] pointer-events-none" />

      {/* Subtle radial overlay for contrast */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.12),rgba(5,5,5,0))] pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        {/* Availability Badge */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8 shadow-sm hover:border-indigo-500/40 transition-all duration-300">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-semibold text-zinc-300 tracking-wide">
            Accepting Q1/Q2 Projects
          </span>
          <span className="text-zinc-600">|</span>
          <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            48h Rapid Turnaround
          </span>
        </div>

        {/* Official Studio Emblem */}
        <div className="relative mb-6 group cursor-pointer" onClick={onViewWork}>
          <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500/30 via-purple-500/30 to-cyan-500/30 rounded-full blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 glass-panel border border-white/20 shadow-2xl shadow-indigo-500/20 flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:scale-105">
            <img
              src="/webcraft-logo.png"
              alt="WEBCRAFT Official Emblem"
              className="w-full h-full object-cover rounded-full"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Brand Name Tag */}
        <div className="text-[10px] uppercase tracking-[0.3em] font-semibold text-indigo-300 px-4 py-1.5 glass-pill inline-flex items-center gap-2 mb-6">
          <Sparkles className="w-3 h-3 text-indigo-400" />
          <span>Webcraft Digital Studio</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tighter text-white font-['Space_Grotesk'] leading-[0.98] sm:leading-[0.95] max-w-5xl mb-6">
          WE BUILD <br />
          <GradientText
            colors={['#ffffff', '#818cf8', '#6366f1', '#c084fc', '#ffffff']}
            animationSpeed={4}
            className="my-1 font-bold tracking-tighter"
          >
            DIGITAL EXPERIENCES
          </GradientText>
          THAT STAND OUT.
        </h1>

        {/* Supporting Text */}
        <p className="text-base sm:text-lg lg:text-xl text-zinc-400 max-w-2xl font-light leading-relaxed mb-10 text-balance">
          We craft <span className="text-white font-normal">premium websites</span> and{' '}
          <span className="text-white font-normal">professional cinematic video content</span> for the next generation of
          startups, brands, and creators.
        </p>

        {/* Dual Core Pillars Pill Indicator */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-pill text-xs font-semibold text-zinc-300">
            <Code2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Website Development</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-pill text-xs font-semibold text-zinc-300">
            <Film className="w-3.5 h-3.5 text-purple-400" />
            <span>Professional Video Editing</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-pill text-xs font-semibold text-zinc-300">
            <Zap className="w-3.5 h-3.5 text-indigo-300" />
            <span>UI/UX Product Design</span>
          </div>
        </div>

        {/* Primary Call-to-Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto mb-16">
          <button
            onClick={onStartProject}
            className="w-full sm:w-auto group relative inline-flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs sm:text-sm font-bold uppercase tracking-widest transition-all rounded-full shadow-lg shadow-indigo-500/30 active:scale-98 cursor-pointer border border-white/20"
            id="hero-start-project-btn"
          >
            <span>Start a Project</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            onClick={onViewWork}
            className="w-full sm:w-auto group inline-flex items-center justify-center gap-2.5 px-8 py-4 glass-pill hover:bg-white/10 text-white text-xs sm:text-sm font-bold uppercase tracking-widest transition-all rounded-full active:scale-98 cursor-pointer"
            id="hero-view-work-btn"
          >
            <Play className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400/30" />
            <span>View Our Work</span>
          </button>
        </div>

        {/* Interactive Showcase Preview Mockup Banner */}
        <div className="w-full max-w-4xl relative rounded-3xl p-1 bg-gradient-to-b from-indigo-500/30 via-white/10 to-transparent shadow-2xl shadow-black/90">
          <div className="relative rounded-2xl glass-panel p-4 sm:p-6 overflow-hidden">
            {/* Top window bar */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500/80 shadow-sm shadow-rose-500/50" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80 shadow-sm shadow-amber-500/50" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80 shadow-sm shadow-emerald-500/50" />
                <span className="ml-2 text-xs font-mono text-zinc-400 hidden sm:inline">
                  webcraft-studio.dev // client-ready
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-indigo-300 glass-badge px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                <span>Production Ready</span>
              </div>
            </div>

            {/* Split Preview Grid (Web + Video) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              {/* Web Development Card */}
              <div className="relative group rounded-2xl glass-card p-5 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                      <Code2 className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider text-white">
                      Website Development
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-full">99 Lighthouse</span>
                </div>
                <div className="text-sm font-semibold text-zinc-100 mb-1">
                  Sub-Second Speed & Modern Aesthetic
                </div>
                <p className="text-xs text-zinc-400 mb-3">
                  E-commerce, SaaS, and landing pages engineered with conversion-driven layout.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[10px] px-2 py-0.5 rounded-full glass-pill text-zinc-300 font-mono">React 19</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full glass-pill text-zinc-300 font-mono">Next-Gen</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full glass-pill text-zinc-300 font-mono">SEO Ready</span>
                </div>
              </div>

              {/* Video Production Card */}
              <div className="relative group rounded-2xl glass-card p-5 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
                      <Film className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider text-white">
                      Professional Video Editing
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-purple-300 bg-purple-950/40 border border-purple-800/40 px-2 py-0.5 rounded-full">4K HDR Masters</span>
                </div>
                <div className="text-sm font-semibold text-zinc-100 mb-1">
                  Kinetic Storytelling & Short-Form Hooks
                </div>
                <p className="text-xs text-zinc-400 mb-3">
                  Color grading, sound design, and rapid retention pacing that stops the scroll.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[10px] px-2 py-0.5 rounded-full glass-pill text-zinc-300 font-mono">Reels & Shorts</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full glass-pill text-zinc-300 font-mono">Promos</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full glass-pill text-zinc-300 font-mono">Sound Design</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Agency Trust Stats Bar */}
        <div className="w-full max-w-4xl grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12 pt-8 border-t border-white/10">
          {COMPANY_INFO.stats.map((stat, i) => (
            <div key={i} className="text-center p-4 rounded-2xl glass-card">
              <div className="text-2xl sm:text-3xl font-bold text-white font-['Space_Grotesk'] tracking-tight">
                {stat.value}
              </div>
              <div className="text-xs font-semibold text-zinc-300 mt-1">
                {stat.label}
              </div>
              <div className="text-[10px] uppercase tracking-widest text-zinc-500 hidden sm:block mt-0.5">
                {stat.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
