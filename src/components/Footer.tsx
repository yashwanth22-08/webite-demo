import React, { useState } from 'react';
import { 
  Layers, 
  ArrowUp, 
  Phone, 
  Mail, 
  MapPin, 
  Github, 
  Twitter, 
  Linkedin, 
  Instagram, 
  Youtube, 
  X, 
  Heart,
  Check
} from 'lucide-react';
import { COMPANY_INFO } from '../data/agencyData';

export const Footer: React.FC = () => {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Services', href: '#services' },
    { name: 'Selected Work', href: '#work' },
    { name: 'Our Process', href: '#process' },
    { name: 'Why WEBCRAFT', href: '#why-us' },
    { name: 'Contact Us', href: '#contact' },
  ];

  const servicesList = [
    'Website Development',
    'High-Converting Landing Pages',
    'Corporate & Business Websites',
    'E-commerce Storefronts',
    'UI/UX Product Design',
    'Professional Video Editing',
    'Reels & Shorts Content',
    'Promotional Video Commercials',
    'Monthly Content Retainers',
  ];

  return (
    <footer className="relative bg-[#050505]/85 backdrop-blur-[1px] border-t border-white/5 pt-16 pb-12 overflow-hidden">
      {/* Subtle bottom glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[250px] bg-indigo-600/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/5">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/webcraft-logo.png"
                alt="WEBCRAFT Official Logo"
                className="w-10 h-10 rounded-xl object-cover border border-white/20 shadow-lg shadow-indigo-500/20"
                referrerPolicy="no-referrer"
              />
              <div>
                <span className="font-extrabold text-2xl tracking-wider text-white font-['Space_Grotesk'] block leading-none">
                  WEBCRAFT
                </span>
                <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-indigo-400 block mt-1 font-semibold">
                  Digital Studio
                </span>
              </div>
            </div>

            <p className="text-sm text-zinc-400 max-w-sm leading-relaxed font-light">
              We engineer high-performance web applications and cinematic video productions that empower ambitious startups, creators, and brands to lead their category.
            </p>

            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2.5 text-xs text-zinc-300">
                <Phone className="w-4 h-4 text-indigo-400 shrink-0" />
                <a href={`tel:${COMPANY_INFO.contact.phone}`} className="hover:text-white transition-colors font-mono">
                  {COMPANY_INFO.contact.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-zinc-300">
                <Mail className="w-4 h-4 text-purple-400 shrink-0" />
                <a href={`mailto:${COMPANY_INFO.contact.email}`} className="hover:text-white transition-colors">
                  {COMPANY_INFO.contact.email}
                </a>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-zinc-400 font-light">
                <MapPin className="w-4 h-4 text-zinc-500 shrink-0" />
                <span>{COMPANY_INFO.contact.location}</span>
              </div>
            </div>

            {/* Social Links (Placeholders clearly designated without inventing false accounts) */}
            <div className="pt-2">
              <div className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 mb-2">
                Official Channels
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-full glass-pill hover:bg-indigo-500/20 text-zinc-400 hover:text-indigo-300 transition-colors"
                  title="LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-full glass-pill hover:bg-indigo-500/20 text-zinc-400 hover:text-indigo-300 transition-colors"
                  title="X (Twitter)"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-full glass-pill hover:bg-purple-500/20 text-zinc-400 hover:text-purple-300 transition-colors"
                  title="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-full glass-pill hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 transition-colors"
                  title="YouTube"
                >
                  <Youtube className="w-4 h-4" />
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-full glass-pill hover:bg-white/20 text-zinc-400 hover:text-white transition-colors"
                  title="GitHub"
                >
                  <Github className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-[10px] uppercase font-bold tracking-[0.2em] text-white">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs text-zinc-400 font-light">
              {navLinks.map((link, idx) => (
                <li key={idx}>
                  <a
                    href={link.href}
                    className="hover:text-indigo-400 transition-colors inline-block"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Directory */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-[10px] uppercase font-bold tracking-[0.2em] text-white">
              Creative Capabilities
            </h4>
            <ul className="space-y-2 text-xs text-zinc-400 font-light">
              {servicesList.map((service, idx) => (
                <li key={idx}>
                  <a
                    href="#services"
                    className="hover:text-indigo-400 transition-colors inline-block"
                  >
                    {service}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Contact Box */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[10px] uppercase font-bold tracking-[0.2em] text-white">
              Direct Access
            </h4>
            <div className="p-4 rounded-2xl glass-card space-y-3 shadow-xl">
              <div className="text-xs text-zinc-300 font-light">
                Ready to initiate a project sprint?
              </div>
              <a
                href="#contact"
                className="w-full py-2.5 px-3 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold uppercase tracking-wider block text-center transition-colors shadow-lg shadow-indigo-500/20"
              >
                Inquire Now
              </a>
              <button
                onClick={scrollToTop}
                className="w-full py-2 px-3 rounded-full glass-pill hover:bg-white/20 text-zinc-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Back to Top</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Legal */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-1 font-light">
            <span>© {new Date().getFullYear()} WEBCRAFT Digital Studio. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={() => setLegalModal('privacy')}
              className="hover:text-zinc-300 transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => setLegalModal('terms')}
              className="hover:text-zinc-300 transition-colors cursor-pointer"
            >
              Terms of Engagement
            </button>
            <span className="text-zinc-500 font-mono text-[11px]">Built with Precision in India</span>
          </div>
        </div>
      </div>

      {/* Legal Information Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg glass-panel border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl">
            <button
              onClick={() => setLegalModal(null)}
              className="absolute top-5 right-5 p-2 rounded-full glass-pill text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-xl font-bold text-white mb-4 font-['Space_Grotesk']">
              {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Engagement'}
            </h3>

            <div className="text-xs text-zinc-300 space-y-3 leading-relaxed max-h-[60vh] overflow-y-auto pr-2 font-light">
              {legalModal === 'privacy' ? (
                <>
                  <p>WEBCRAFT is committed to protecting the confidentiality and intellectual property of every client.</p>
                  <p><strong>1. Information Collection:</strong> Information submitted via the project enquiry form (name, email, phone, project scope) is used solely for project consultation, cost estimation, and technical delivery.</p>
                  <p><strong>2. Non-Disclosure:</strong> All project descriptions, proprietary codebase concepts, and unpublished video footage shared with WEBCRAFT are held in strict confidence under mutual non-disclosure principles.</p>
                  <p><strong>3. Third-Party Sharing:</strong> We do not sell, rent, or distribute client contact details to any third-party marketing companies.</p>
                </>
              ) : (
                <>
                  <p><strong>1. Intellectual Property:</strong> Upon final milestone settlement, 100% of final codebases, designs, and high-resolution video masters become the exclusive property of the client.</p>
                  <p><strong>2. Milestone Payments:</strong> Work begins following written scope signoff and initial milestone deposit. Final deployment or master export release follows balance clearance.</p>
                  <p><strong>3. Revisions:</strong> Revisions outlined in the selected package are performed expeditiously within the specified sprint window.</p>
                </>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
              <button
                onClick={() => setLegalModal(null)}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
