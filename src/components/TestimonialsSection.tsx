import React from 'react';
import { Star, Quote, Info, CheckCircle, Sparkles } from 'lucide-react';
import { TESTIMONIALS } from '../data/agencyData';
import GradientText from './GradientText';

export const TestimonialsSection: React.FC = () => {
  return (
    <section id="about" className="relative py-24 sm:py-32 bg-[#050505]/75 backdrop-blur-[1px] border-t border-white/5">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-indigo-400 mb-3 px-3 py-1 rounded-full bg-white/5 border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Client Experiences</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold text-white font-['Space_Grotesk'] tracking-tight">
            Trusted By{' '}
            <GradientText
              colors={['#ffffff', '#818cf8', '#6366f1', '#c084fc', '#ffffff']}
              animationSpeed={4.5}
              className="inline-flex font-bold tracking-tight"
            >
              Startups & Digital Creators.
            </GradientText>
          </h2>
          <p className="mt-4 text-base text-zinc-400 font-light leading-relaxed">
            See how our integrated approach to web architecture and video production helps founders scale visibility and revenue.
          </p>

          {/* Sample Testimonial Disclaimer Badge as instructed */}
          <div className="mt-6 inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-pill text-zinc-300 text-xs font-light">
            <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span>Sample client testimonials representative of typical startup sprint deliverables</span>
          </div>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TESTIMONIALS.map((test) => (
            <div
              key={test.id}
              className="relative p-6 sm:p-8 rounded-3xl glass-card hover:border-indigo-500/50 transition-all duration-300 flex flex-col justify-between group shadow-xl"
            >
              <div>
                {/* Header Row: Stars & Project Type */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(test.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider px-3 py-1 rounded-full glass-pill text-zinc-300">
                    {test.projectType}
                  </span>
                </div>

                {/* Quote Text */}
                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed mb-6 italic font-light">
                  "{test.feedback}"
                </p>
              </div>

              {/* Bottom: Client Profile & Impact Metric */}
              <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={test.avatar}
                    alt={test.name}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover border border-white/15"
                  />
                  <div>
                    <div className="text-sm font-bold text-white font-['Space_Grotesk']">
                      {test.name}
                    </div>
                    <div className="text-xs text-zinc-400 font-light">
                      {test.role} • <span className="text-zinc-300">{test.company}</span>
                    </div>
                  </div>
                </div>

                {test.metric && (
                  <div className="hidden sm:block text-right">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">Outcome</div>
                    <div className="text-xs font-bold text-indigo-400 font-mono glass-badge px-2.5 py-0.5 rounded-full mt-0.5">
                      {test.metric}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
