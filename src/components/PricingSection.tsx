import React, { useState } from 'react';
import { Check, Sparkles, Zap, Shield, ArrowRight, HelpCircle } from 'lucide-react';
import { PRICING_PLANS } from '../data/agencyData';
import { PricingPlan } from '../types';
import GradientText from './GradientText';

interface PricingSectionProps {
  onSelectPlan: (planName: string) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onSelectPlan }) => {
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');

  return (
    <section id="pricing" className="relative py-24 sm:py-32 bg-[#050505]/75 backdrop-blur-[1px] border-t border-white/5">
      {/* Ambient background glows */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-indigo-600/10 rounded-full blur-[180px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-indigo-400 mb-3 px-3 py-1 rounded-full bg-white/5 border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Transparent Investment</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold text-white font-['Space_Grotesk'] tracking-tight">
            Startup-Friendly Packages. <br />
            <GradientText
              colors={['#ffffff', '#818cf8', '#6366f1', '#a855f7', '#ffffff']}
              animationSpeed={5}
              className="inline-flex font-bold tracking-tight"
            >
              No Hidden Agency Markups.
            </GradientText>
          </h2>
          <p className="mt-4 text-base text-zinc-400 font-light leading-relaxed">
            Predictable flat-rate pricing structured to give early-stage founders and creators maximum creative horsepower without burning runway.
          </p>

          {/* Currency Toggle */}
          <div className="mt-8 inline-flex items-center gap-2 p-1.5 rounded-full glass-pill">
            <button
              onClick={() => setCurrency('INR')}
              className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer ${
                currency === 'INR'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-white/20'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              INR (₹ Indian Rupee)
            </button>
            <button
              onClick={() => setCurrency('USD')}
              className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer ${
                currency === 'USD'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-white/20'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              USD ($ International)
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {PRICING_PLANS.map((plan) => {
            const isPopular = plan.popular;
            const price = currency === 'INR' ? plan.priceINR : plan.priceUSD;

            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl flex flex-col justify-between transition-all duration-300 ${
                  isPopular
                    ? 'glass-panel border-indigo-500/70 shadow-2xl shadow-indigo-500/20 lg:-translate-y-2'
                    : 'glass-card'
                }`}
              >
                {/* Popular Pill */}
                {isPopular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-indigo-500/30 border border-white/20">
                    Most Popular Growth Choice
                  </div>
                )}

                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full glass-pill text-zinc-300">
                        {plan.idealFor}
                      </span>
                      <span className="text-xs text-zinc-400 font-mono">
                        {plan.turnaround}
                      </span>
                    </div>

                    <h3 className="text-2xl font-bold text-white font-['Space_Grotesk'] mb-2">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-zinc-400 mb-6 min-h-[32px] leading-relaxed font-light">
                      {plan.tagline}
                    </p>

                    {/* Price Block */}
                    <div className="mb-6 pb-6 border-b border-white/10">
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-extrabold text-white font-['Space_Grotesk']">
                          {price}
                        </span>
                        <span className="text-xs text-zinc-400 font-medium">
                          / {plan.billingType}
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-1 font-mono">
                        Fixed rate milestone payments. 0% surprise fees.
                      </div>
                    </div>

                    {/* Features List */}
                    <div className="space-y-3 mb-8">
                      <div className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">
                        What’s Included:
                      </div>
                      {plan.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300 font-light">
                          <Check className={`w-4 h-4 shrink-0 mt-0.5 ${isPopular ? 'text-indigo-400' : 'text-zinc-400'}`} />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Plan CTA Button */}
                  <button
                    onClick={() => onSelectPlan(plan.name)}
                    className={`w-full py-3.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                      isPopular
                        ? 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-500/25 border border-white/20'
                        : 'glass-pill hover:bg-white/20 text-white'
                    }`}
                  >
                    <span>Select {plan.name}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom enterprise note */}
        <div className="mt-14 text-center p-6 sm:p-8 rounded-3xl glass-panel max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="text-left">
            <div className="text-sm font-bold text-white">Need an Enterprise or Custom Multi-Month Scope?</div>
            <div className="text-xs text-zinc-400 font-light mt-1">We construct tailored retainers for high-velocity software agencies, series-A ventures, and YouTube channels.</div>
          </div>
          <button
            onClick={() => onSelectPlan('Custom Scope / Enterprise')}
            className="shrink-0 px-6 py-3 rounded-full glass-pill text-xs font-bold uppercase tracking-wider text-white hover:bg-indigo-600 hover:border-indigo-600 transition-colors cursor-pointer"
          >
            Request Custom Quote
          </button>
        </div>
      </div>
    </section>
  );
};
