import React, { useState, useEffect } from 'react';
import Lightfall from './components/ReactBits/Lightfall';
import CursorGrid from './components/ReactBits/CursorGrid';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { WhyWebcraft } from './components/WhyWebcraft';
import { PortfolioSection } from './components/PortfolioSection';
import { ProcessSection } from './components/ProcessSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { FAQSection } from './components/FAQSection';
import { CTASection } from './components/CTASection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { MessageSquare } from 'lucide-react';
import { COMPANY_INFO } from './data/agencyData';

// Auth Pages
import { useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { UserDashboard } from './pages/UserDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

export default function App() {
  const { user, loading } = useAuth();

  const [currentPage, setCurrentPage] = useState<string>('home');
  const [navParams, setNavParams] = useState<Record<string, string>>({});
  const [prefilledService, setPrefilledService] = useState<string | undefined>();

  // Synchronize hash with current page and query params
  useEffect(() => {
    const parseHash = () => {
      const rawHash = window.location.hash.replace(/^#\/?/, '');
      if (!rawHash) {
        setCurrentPage('home');
        setNavParams({});
        return;
      }

      const [pagePart, queryPart] = rawHash.split('?');
      const params: Record<string, string> = {};
      if (queryPart) {
        const searchParams = new URLSearchParams(queryPart);
        searchParams.forEach((val, key) => {
          params[key] = val;
        });
      }

      const validPages = [
        'home',
        'login',
        'signup',
        'forgot-password',
        'reset-password',
        'verify-email',
        'dashboard',
        'admin',
      ];

      if (validPages.includes(pagePart)) {
        setCurrentPage(pagePart);
        setNavParams(params);
      } else {
        setCurrentPage('home');
        setNavParams({});
      }
    };

    parseHash();
    window.addEventListener('hashchange', parseHash);
    return () => window.removeEventListener('hashchange', parseHash);
  }, []);

  const navigate = (page: string, params: Record<string, string> = {}) => {
    setCurrentPage(page);
    setNavParams(params);
    let hash = `#${page}`;
    const query = new URLSearchParams(params).toString();
    if (query) {
      hash += `?${query}`;
    }
    window.location.hash = hash;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToContact = (service?: string) => {
    if (currentPage !== 'home') {
      navigate('home');
      setTimeout(() => {
        executeScroll(service);
      }, 100);
      return;
    }
    executeScroll(service);
  };

  const executeScroll = (service?: string) => {
    if (service) {
      setPrefilledService(service);
    }
    const contactElement = document.getElementById('contact');
    if (contactElement) {
      contactElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToWork = () => {
    if (currentPage !== 'home') {
      navigate('home');
      setTimeout(() => {
        const workElement = document.getElementById('work');
        if (workElement) workElement.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    const workElement = document.getElementById('work');
    if (workElement) {
      workElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen bg-[#030308] text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Dimmed & Tuned Background: Lightfall for Home, CursorGrid for Rest */}
      {currentPage === 'home' ? (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <Lightfall
            colors={['#80a8f0', '#5035cc', '#c060d0']}
            backgroundColor="#030308"
            speed={0.5}
            streakCount={6}
            streakWidth={0.9}
            streakLength={0.8}
            glow={0.4}
            density={0.7}
            twinkle={0.8}
            zoom={2}
            backgroundGlow={0.25}
            opacity={0.7}
            mouseInteraction={true}
            mouseStrength={0.5}
            mouseRadius={0.6}
          />
        </div>
      ) : (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <CursorGrid
            cellSize={70}
            color="#6446ef"
            radius={140}
            falloff="smooth"
            holdTime={400}
            fadeDuration={800}
            lineWidth={1.2}
            maxOpacity={0.8}
            fillOpacity={0}
            gridOpacity={0.12}
            cellRadius={0}
            clickPulse={true}
            pulseSpeed={600}
          />
        </div>
      )}

      {/* Main Content Container */}
      <div className="relative z-10 flex flex-col flex-1">
        {/* Sticky Navigation Bar */}
        <Navbar
          currentPage={currentPage}
          onNavigate={navigate}
          onOpenContact={() => scrollToContact()}
        />

        <main className="flex-1 pt-20">
          {/* VIEW ROUTER */}
          {currentPage === 'login' && <LoginPage onNavigate={navigate} />}

          {currentPage === 'signup' && <SignupPage onNavigate={navigate} />}

          {currentPage === 'forgot-password' && <ForgotPasswordPage onNavigate={navigate} />}

          {currentPage === 'reset-password' && (
            <ResetPasswordPage
              initialToken={navParams.token}
              onNavigate={navigate}
            />
          )}

          {currentPage === 'verify-email' && (
            <VerifyEmailPage
              initialToken={navParams.token}
              onNavigate={navigate}
            />
          )}

          {currentPage === 'dashboard' && (
            !loading && !user ? (
              <LoginPage onNavigate={navigate} />
            ) : (
              <UserDashboard onNavigate={navigate} />
            )
          )}

          {currentPage === 'admin' && (
            !loading && (!user || user.role !== 'admin') ? (
              <LoginPage onNavigate={navigate} />
            ) : (
              <AdminDashboard onNavigate={navigate} />
            )
          )}

          {currentPage === 'home' && (
            <>
              {/* Hero Section */}
              <Hero
                onStartProject={() => scrollToContact()}
                onViewWork={scrollToWork}
              />

              {/* Services Section with Web & Video capabilities */}
              <ServicesSection
                onSelectServiceForEnquiry={(service) => scrollToContact(service)}
              />

              {/* Why WEBCRAFT Section & Head-to-Head Comparison */}
              <WhyWebcraft />

              {/* Portfolio / Selected Work Showcase with Interactive Preview Modals */}
              <PortfolioSection
                onStartProjectWithRef={(projectName) =>
                  scrollToContact(`Similar to ${projectName}`)
                }
              />

              {/* 5-Step Roadmap & Sprints */}
              <ProcessSection />

              {/* Client Testimonials */}
              <TestimonialsSection />

              {/* FAQ Section */}
              <FAQSection />

              {/* High-Impact CTA Section */}
              <CTASection onOpenEnquiry={() => scrollToContact()} />

              {/* Official Contact & Project Brief Form */}
              <ContactSection
                prefilledService={prefilledService}
              />
            </>
          )}
        </main>

        {/* Production Footer */}
        <Footer />
      </div>

      {/* Floating Quick Action Contacts */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
        <a
          href={COMPANY_INFO.contact.whatsappLink}
          target="_blank"
          rel="noreferrer"
          aria-label="Direct WhatsApp Chat"
          className="group flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-500/90 hover:bg-emerald-400 text-black font-bold text-xs shadow-2xl shadow-emerald-500/20 backdrop-blur-md border border-white/30 transition-all duration-300 hover:scale-105 active:scale-95"
          id="floating-whatsapp-btn"
        >
          <MessageSquare className="w-4 h-4 fill-black" />
          <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300">
            WhatsApp WEBCRAFT
          </span>
        </a>
      </div>
    </div>
  );
}
