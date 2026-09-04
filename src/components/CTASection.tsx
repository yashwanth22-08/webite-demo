import React from 'react';
import { ArrowRight, Phone, MessageSquare, Sparkles, ShieldCheck, Zap } from 'lucide-react';
import { COMPANY_INFO } from '../data/agencyData';
import GradientText from './GradientText';

interface CTASectionProps {
  onOpenEnquiry: () => void;
}

export const CTASection: React.FC<CTASectionProps> = ({ onOpenEnquiry }) => {
  return (
    <section className="relative py-20 sm:py-28 bg-[#050505]/75 backdrop-blur-[1px] overflow-hidden border-t border-white/5">
      {/* Dynamic background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-indigo-600/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        {/* Glowing border card container */}
        <div className="relative rounded-3xl glass-panel p-8 sm:p-14 shadow-2xl overflow-hidden border border-white/15">
          <div className="relative z-10">
            {/* Small badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-pill text-[10px] uppercase tracking-[0.3em] font-semibold text-indigo-300 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Let’s Collaborate</span>
            </div>

            {/* Powerful Headline */}
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white font-['Space_Grotesk'] tracking-tight mb-6 max-w-2xl mx-auto leading-tight">
              Have an idea? <br />
              <GradientText
                colors={['#ffffff', '#a5b4fc', '#6366f1', '#c084fc', '#ffffff']}
                animationSpeed={3.5}
                className="inline-flex font-bold tracking-tight"
              >
                Let’s build it.
              </GradientText>
            </h2>

            <p className="text-base sm:text-lg text-zinc-300 max-w-xl mx-auto mb-10 leading-relaxed font-light">
              Whether you need a world-class website that converts at scale or viral video edits that dominate feeds, 
              WEBCRAFT delivers the unfair creative advantage your brand needs.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
              <button
                onClick={onOpenEnquiry}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold uppercase tracking-widest transition-all duration-300 shadow-xl shadow-indigo-500/25 flex items-center justify-center gap-2 group cursor-pointer border border-white/20"
                id="cta-enquiry-btn"
              >
                <span>Send Project Enquiry</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <a
                href={COMPANY_INFO.contact.whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full glass-pill hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2"
                id="cta-whatsapp-btn"
              >
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>Chat on WhatsApp</span>
              </a>

              <a
                href={`tel:${COMPANY_INFO.contact.phone}`}
                className="w-full sm:w-auto px-6 py-3.5 rounded-full glass-pill hover:bg-white/20 text-zinc-300 hover:text-white text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2"
                id="cta-phone-btn"
              >
                <Phone className="w-4 h-4 text-indigo-400" />
                <span>Call {COMPANY_INFO.contact.phone}</span>
              </a>
            </div>

            {/* Guarantees */}
            <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-300 font-light pt-8 border-t border-white/10">
              <div className="flex items-center gap-1.5 glass-badge px-3 py-1 rounded-full">
                <Zap className="w-4 h-4 text-indigo-400" />
                <span>2-Hour Response Guaranteed</span>
              </div>
              <div className="flex items-center gap-1.5 glass-badge px-3 py-1 rounded-full">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                <span>NDA & IP Ownership Protected</span>
              </div>
              <div className="flex items-center gap-1.5 glass-badge px-3 py-1 rounded-full">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>100% Satisfaction Warranty</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
