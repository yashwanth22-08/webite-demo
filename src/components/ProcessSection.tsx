import React, { useState } from 'react';
import { 
  Compass, 
  PenTool, 
  Code2, 
  Eye, 
  Rocket, 
  ArrowRight, 
  Clock, 
  FileCheck2, 
  CheckCircle2, 
  Sparkles 
} from 'lucide-react';
import { PROCESS_STEPS } from '../data/agencyData';
import GradientText from './GradientText';

export const ProcessSection: React.FC = () => {
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const getStepIcon = (index: number) => {
    switch (index) {
      case 0: return <Compass className="w-5 h-5 text-cyan-400" />;
      case 1: return <PenTool className="w-5 h-5 text-indigo-400" />;
      case 2: return <Code2 className="w-5 h-5 text-purple-400" />;
      case 3: return <Eye className="w-5 h-5 text-amber-400" />;
      case 4: return <Rocket className="w-5 h-5 text-emerald-400" />;
      default: return <Sparkles className="w-5 h-5 text-white" />;
    }
  };

  const currentStep = PROCESS_STEPS[activeStepIndex];

  return (
    <section id="process" className="relative py-24 sm:py-32 bg-[#050505]/75 backdrop-blur-[1px] border-t border-white/5">
      {/* Subtle ambient light */}
      <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-indigo-400 mb-3 px-3 py-1 rounded-full bg-white/5 border border-white/10">
            <Rocket className="w-3.5 h-3.5 text-indigo-400" />
            <span>Methodology</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold text-white font-['Space_Grotesk'] tracking-tight">
            From Blank Canvas to{' '}
            <GradientText
              colors={['#ffffff', '#818cf8', '#6366f1', '#c084fc', '#ffffff']}
              animationSpeed={4}
              className="inline-flex font-bold tracking-tight"
            >
              High-Impact Launch.
            </GradientText>
          </h2>
          <p className="mt-4 text-base text-zinc-400 font-light leading-relaxed">
            Our 5-stage sprint methodology guarantees rapid progress, transparent communication, and zero surprises from concept to deployment.
          </p>
        </div>

        {/* 5-Step Process Bar / Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-12">
          {PROCESS_STEPS.map((step, idx) => {
            const isActive = activeStepIndex === idx;
            return (
              <button
                key={step.stepNumber}
                onClick={() => setActiveStepIndex(idx)}
                className={`p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'glass-panel border-indigo-500/70 shadow-lg shadow-indigo-500/20'
                    : 'glass-card hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${isActive ? 'text-indigo-400' : 'text-zinc-400'}`}>
                    STEP {step.stepNumber}
                  </span>
                  <span className="p-1.5 rounded-lg glass-pill">
                    {getStepIcon(idx)}
                  </span>
                </div>
                <div className={`text-sm font-bold font-['Space_Grotesk'] leading-tight ${isActive ? 'text-white' : 'text-zinc-300'}`}>
                  {step.title.split(' ')[0]}
                </div>
                <div className="text-[11px] text-zinc-500 mt-1 font-mono">
                  {step.duration}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Detailed Showcase Card */}
        <div className="relative rounded-3xl glass-panel p-6 sm:p-10 shadow-2xl overflow-hidden">
          {/* Subtle glow accent */}
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-indigo-600/15 rounded-full blur-[90px] pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Stage description & key activities */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3">
                <span className="text-3xl font-extrabold font-mono text-indigo-400">
                  {currentStep.stepNumber}
                </span>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white font-['Space_Grotesk']">
                    {currentStep.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-400 font-light">
                    {currentStep.subtitle}
                  </p>
                </div>
              </div>

              <p className="text-base text-zinc-300 leading-relaxed font-light">
                {currentStep.description}
              </p>

              <div className="space-y-3">
                <div className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                  Sprint Actions:
                </div>
                <div className="space-y-2">
                  {currentStep.activities.map((act, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm text-zinc-200">
                      <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      <span className="font-light">{act}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Key deliverable box */}
            <div className="lg:col-span-5 p-6 rounded-2xl glass-card flex flex-col justify-between h-full space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-zinc-400">
                    Phase Output
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-mono glass-badge px-2.5 py-0.5 rounded-full">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{currentStep.duration}</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl glass-pill">
                  <div className="flex items-center gap-2 text-white font-bold text-sm mb-1 font-['Space_Grotesk']">
                    <FileCheck2 className="w-4 h-4 text-indigo-400" />
                    <span>Tangible Deliverable:</span>
                  </div>
                  <div className="text-xs text-zinc-300 font-light">
                    {currentStep.deliverable}
                  </div>
                </div>

                <div className="text-xs text-zinc-400 leading-relaxed font-light">
                  Every step is backed by strict quality criteria. You have full visibility via shared workspace boards, staging links, and direct chat.
                </div>
              </div>

              {/* Step Navigation Controls */}
              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <button
                  disabled={activeStepIndex === 0}
                  onClick={() => setActiveStepIndex(prev => Math.max(0, prev - 1))}
                  className="text-xs font-semibold text-zinc-400 hover:text-white disabled:opacity-30 disabled:hover:text-zinc-400 cursor-pointer"
                >
                  ← Previous Phase
                </button>
                <div className="text-xs font-mono text-zinc-400 glass-badge px-3 py-1 rounded-full">
                  {activeStepIndex + 1} of {PROCESS_STEPS.length}
                </div>
                <button
                  disabled={activeStepIndex === PROCESS_STEPS.length - 1}
                  onClick={() => setActiveStepIndex(prev => Math.min(PROCESS_STEPS.length - 1, prev + 1))}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 disabled:opacity-30 disabled:hover:text-indigo-400 cursor-pointer"
                >
                  <span>Next Phase</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
