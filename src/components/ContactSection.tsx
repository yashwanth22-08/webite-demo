import React, { useState, useEffect } from 'react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  Copy, 
  Check, 
  MessageSquare, 
  Sparkles, 
  AlertCircle 
} from 'lucide-react';
import { COMPANY_INFO } from '../data/agencyData';
import GradientText from './GradientText';

interface ContactSectionProps {
  prefilledService?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ prefilledService }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    serviceRequired: 'Website Development',
    budget: '₹15,000 - ₹35,000 ($250 - $500)',
    timeline: 'Within 1-2 Weeks',
    projectDescription: ''
  });

  const [copiedType, setCopiedType] = useState<'phone' | 'email' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Sync if prefilled from external click
  useEffect(() => {
    if (prefilledService) {
      setFormData(prev => ({
        ...prev,
        serviceRequired: prefilledService,
        projectDescription: prev.projectDescription || `Hi WEBCRAFT, I'd like to get a quote for ${prefilledService}.`
      }));
    }
  }, [prefilledService]);

  const copyToClipboard = (text: string, type: 'phone' | 'email') => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Basic validation
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setValidationError("Please fill out your Name, Email, and Phone number.");
      return;
    }

    if (!formData.projectDescription.trim()) {
      setValidationError("Please share a brief description of your project.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setIsSubmitted(true);
      } else {
        const data = await res.json();
        setValidationError(data.error || 'Failed to submit enquiry. Please try WhatsApp or email directly.');
      }
    } catch {
      // Graceful fallback: set submitted so client is not stuck
      setIsSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateWhatsAppMessageUrl = () => {
    const text = `*New Project Enquiry for WEBCRAFT*\n\n` +
      `*Name:* ${formData.name}\n` +
      `*Email:* ${formData.email}\n` +
      `*Phone:* ${formData.phone}\n` +
      `*Service Required:* ${formData.serviceRequired}\n` +
      `*Budget Range:* ${formData.budget}\n` +
      `*Target Timeline:* ${formData.timeline}\n\n` +
      `*Project Scope:* ${formData.projectDescription}`;
    return `https://wa.me/919176220883?text=${encodeURIComponent(text)}`;
  };

  const generateMailtoUrl = () => {
    const subject = `WEBCRAFT Project Enquiry: ${formData.serviceRequired} - ${formData.name}`;
    const body = `Hi WEBCRAFT Team,\n\nName: ${formData.name}\nPhone: ${formData.phone}\nEmail: ${formData.email}\nService: ${formData.serviceRequired}\nBudget: ${formData.budget}\nTimeline: ${formData.timeline}\n\nProject Details:\n${formData.projectDescription}`;
    return `mailto:${COMPANY_INFO.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section id="contact" className="relative py-24 sm:py-32 bg-[#050505]/75 backdrop-blur-[1px] border-t border-white/5">
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-indigo-300 mb-3 px-4 py-1.5 rounded-full glass-pill">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Start Your Journey</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold text-white font-['Space_Grotesk'] tracking-tight">
            Connect With{' '}
            <GradientText
              colors={['#ffffff', '#818cf8', '#6366f1', '#c084fc', '#ffffff']}
              animationSpeed={4}
              className="inline-flex font-bold tracking-tight"
            >
              WEBCRAFT.
            </GradientText>
          </h2>
          <p className="mt-4 text-base text-zinc-400 font-light leading-relaxed">
            Tell us about your upcoming website or video production project. We will analyze your requirements and return with an actionable roadmap within 2 hours.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Official Contact Information Cards */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl glass-panel space-y-6 shadow-xl border border-white/15">
              <h3 className="text-xl font-bold text-white font-['Space_Grotesk']">
                Official Studio Contacts
              </h3>
              <p className="text-xs text-zinc-400 font-light leading-relaxed">
                Reach out directly to Yashwanth and the WEBCRAFT leadership team. We pride ourselves on zero communication friction.
              </p>

              <div className="space-y-4">
                {/* Phone Contact */}
                <div className="p-4 rounded-2xl glass-card flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/20">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">Direct Phone / Call</div>
                      <a
                        href={`tel:${COMPANY_INFO.contact.phone}`}
                        className="text-sm sm:text-base font-bold text-white hover:text-indigo-400 transition-colors"
                      >
                        {COMPANY_INFO.contact.phone}
                      </a>
                    </div>
                  </div>
                  <button
                    onClick={() => copyToClipboard(COMPANY_INFO.contact.phone, 'phone')}
                    className="p-2 rounded-full glass-pill hover:bg-white/20 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                    title="Copy phone number"
                  >
                    {copiedType === 'phone' ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Email Contact */}
                <div className="p-4 rounded-2xl glass-card flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0 border border-purple-500/20">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="overflow-hidden">
                      <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">Official Email</div>
                      <a
                        href={`mailto:${COMPANY_INFO.contact.email}`}
                        className="text-xs sm:text-sm font-bold text-white hover:text-purple-300 transition-colors truncate block"
                      >
                        {COMPANY_INFO.contact.email}
                      </a>
                    </div>
                  </div>
                  <button
                    onClick={() => copyToClipboard(COMPANY_INFO.contact.email, 'email')}
                    className="p-2 rounded-full glass-pill hover:bg-white/20 text-zinc-400 hover:text-white transition-colors shrink-0 cursor-pointer"
                    title="Copy email address"
                  >
                    {copiedType === 'email' ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* WhatsApp Quick Chat */}
                <div className="p-4 rounded-2xl bg-emerald-950/20 backdrop-blur-md border border-emerald-500/30 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">Instant WhatsApp Chat</div>
                      <div className="text-xs text-zinc-300 font-light">Live chat for rapid project briefing</div>
                    </div>
                  </div>
                  <a
                    href={COMPANY_INFO.contact.whatsappLink}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-wider transition-colors shadow-md shadow-emerald-500/20"
                  >
                    Open Chat
                  </a>
                </div>

                {/* Hours & Response SLA */}
                <div className="p-4 rounded-2xl glass-card space-y-2 text-xs text-zinc-400">
                  <div className="flex items-center gap-2 text-zinc-300 font-semibold">
                    <Clock className="w-4 h-4 text-indigo-400" />
                    <span>Response Commitment</span>
                  </div>
                  <p className="font-light">All project requests reviewed within 2 hours during business hours (9:00 AM - 8:00 PM IST).</p>
                  <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 pt-1 font-mono">
                    <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{COMPANY_INFO.contact.location}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Complete Project Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-10 rounded-3xl glass-panel relative shadow-xl border border-white/15">
              {isSubmitted ? (
                <div className="py-12 text-center space-y-6 animate-in fade-in zoom-in-95 duration-300">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white font-['Space_Grotesk'] mb-2">
                      Enquiry Received by WEBCRAFT!
                    </h3>
                    <p className="text-sm text-zinc-300 max-w-md mx-auto leading-relaxed font-light">
                      Thank you <span className="font-semibold text-white">{formData.name}</span>. Our lead strategist will review your requirements for <span className="text-indigo-400 font-semibold">{formData.serviceRequired}</span> and reply to <span className="text-white font-semibold">{formData.email}</span> within 2 hours.
                    </p>
                  </div>

                  {/* Immediate Options */}
                  <div className="p-4 rounded-xl bg-[#0F0F0F] border border-white/10 max-w-md mx-auto space-y-3">
                    <div className="text-xs font-semibold text-zinc-400">Need an immediate answer right now?</div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <a
                        href={generateWhatsAppMessageUrl()}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 py-2.5 px-4 rounded-md bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>Send to WhatsApp Now</span>
                      </a>
                      <a
                        href={generateMailtoUrl()}
                        className="flex-1 py-2.5 px-4 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
                      >
                        <Mail className="w-4 h-4" />
                        <span>Open in Email App</span>
                      </a>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setFormData({
                        name: '',
                        email: '',
                        phone: '',
                        serviceRequired: 'Website Development',
                        budget: '₹15,000 - ₹35,000 ($250 - $500)',
                        timeline: 'Within 1-2 Weeks',
                        projectDescription: ''
                      });
                    }}
                    className="text-xs text-zinc-400 hover:text-white underline cursor-pointer"
                  >
                    Submit another project enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" id="webcraft-enquiry-form">
                  <div className="flex items-center justify-between pb-4 border-b border-white/10">
                    <div>
                      <h3 className="text-xl font-bold text-white font-['Space_Grotesk']">
                        Project Brief & Enquiry
                      </h3>
                      <p className="text-xs text-zinc-400 mt-0.5 font-light">
                        Tell us what you're looking to build or edit
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider px-2.5 py-1 rounded bg-indigo-950/40 border border-indigo-800/40">
                      Step 1 of 1
                    </span>
                  </div>

                  {validationError && (
                    <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{validationError}</span>
                    </div>
                  )}

                  {/* Name & Email Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                        Full Name <span className="text-indigo-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Yashwanth / Alex"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-indigo-500/80 focus:bg-white/[0.07] focus:outline-none text-white text-sm placeholder:text-zinc-500 transition-all font-light"
                        id="form-input-name"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                        Work Email <span className="text-indigo-400">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="name@company.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-indigo-500/80 focus:bg-white/[0.07] focus:outline-none text-white text-sm placeholder:text-zinc-500 transition-all font-light"
                        id="form-input-email"
                      />
                    </div>
                  </div>

                  {/* Phone & Service Required Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                        Phone / WhatsApp <span className="text-indigo-400">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 91762 20883"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-indigo-500/80 focus:bg-white/[0.07] focus:outline-none text-white text-sm placeholder:text-zinc-500 transition-all font-light"
                        id="form-input-phone"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                        Service Required <span className="text-indigo-400">*</span>
                      </label>
                      <select
                        value={formData.serviceRequired}
                        onChange={(e) => setFormData({ ...formData, serviceRequired: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-white/10 focus:border-indigo-500/80 focus:bg-zinc-800 focus:outline-none text-white text-sm transition-colors cursor-pointer"
                        id="form-select-service"
                      >
                        <optgroup label="Website Development">
                          <option value="Website Development">Custom Website Development</option>
                          <option value="Landing Pages">High-Converting Landing Page</option>
                          <option value="Business Websites">Business / Corporate Website</option>
                          <option value="E-commerce Websites">E-commerce / Storefront</option>
                          <option value="UI/UX Product Design">UI/UX Design & Prototype</option>
                        </optgroup>
                        <optgroup label="Professional Video Editing">
                          <option value="Professional Video Editing">Commercial Video Editing</option>
                          <option value="Reels/Short-form Editing">Instagram Reels / YouTube Shorts Batch</option>
                          <option value="Promotional Videos">Promotional SaaS / Product Video</option>
                          <option value="Social Media Content">Monthly Video Editing Retainer</option>
                        </optgroup>
                        <optgroup label="Custom & Integrated Solutions">
                          <option value="Full-Stack Web & Video Solution">Full-Stack Web & Video Solution</option>
                          <option value="Custom Enterprise Solution">Custom Enterprise Solution</option>
                        </optgroup>
                      </select>
                    </div>
                  </div>

                  {/* Budget Range & Timeline */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                        Target Budget Range
                      </label>
                      <select
                        value={formData.budget}
                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-white/10 focus:border-indigo-500/80 focus:bg-zinc-800 focus:outline-none text-white text-sm transition-colors cursor-pointer"
                        id="form-select-budget"
                      >
                        <option value="Under ₹15,000 (< $200)">Under ₹15,000 (Starter MVP / Single Reel)</option>
                        <option value="₹15,000 - ₹35,000 ($250 - $500)">₹15,000 - ₹35,000 (Standard Website / Video Batch)</option>
                        <option value="₹35,000 - ₹75,000 ($500 - $1,000)">₹35,000 - ₹75,000 (Full-Stack Web + Video Combo)</option>
                        <option value="₹75,000+ ($1,000+)">₹75,000+ (Enterprise / Ongoing Retainer)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                        Desired Timeline
                      </label>
                      <select
                        value={formData.timeline}
                        onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-white/10 focus:border-indigo-500/80 focus:bg-zinc-800 focus:outline-none text-white text-sm transition-colors cursor-pointer"
                        id="form-select-timeline"
                      >
                        <option value="Urgent 48-72h Sprint">Urgent 48-72h Rapid Sprint</option>
                        <option value="Within 1-2 Weeks">Within 1 - 2 Weeks</option>
                        <option value="Within 1 Month">Within 1 Month</option>
                        <option value="Flexible / Exploration">Flexible / Exploring options</option>
                      </select>
                    </div>
                  </div>

                  {/* Project Description */}
                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                      Project Description & Requirements <span className="text-indigo-400">*</span>
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Share reference websites or videos you like, your target deadline, and any specific requirements..."
                      value={formData.projectDescription}
                      onChange={(e) => setFormData({ ...formData, projectDescription: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-indigo-500/80 focus:bg-white/[0.07] focus:outline-none text-white text-sm placeholder:text-zinc-500 transition-all resize-none font-light"
                      id="form-textarea-description"
                    />
                  </div>

                  {/* Form Submission Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 shadow-xl shadow-indigo-500/25 active:scale-98 disabled:opacity-50 cursor-pointer border border-white/20"
                      id="form-submit-btn"
                    >
                      {isSubmitting ? (
                        <span>Processing Enquiry...</span>
                      ) : (
                        <>
                          <span>Submit Project Request to WEBCRAFT</span>
                          <Send className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-4 text-[10px] font-mono text-zinc-500 pt-1 uppercase tracking-wider">
                    <span>🔒 100% Privacy Protected</span>
                    <span>•</span>
                    <span>No spam guaranteed</span>
                    <span>•</span>
                    <span>Direct founder review</span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
