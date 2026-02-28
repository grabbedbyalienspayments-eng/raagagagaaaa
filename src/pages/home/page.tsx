import { useState, useEffect, useRef } from 'react';

// ─── Intersection Observer Hook ───────────────────────────────────────────────
function useReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

// ─── Parallax Hook ────────────────────────────────────────────────────────────
function useParallax(speed = 0.3) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const offset = (window.innerHeight / 2 - rect.top - rect.height / 2) * speed;
      el.style.transform = `translateY(${offset}px)`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [speed]);
  return ref;
}

// ─── Animated Counter ─────────────────────────────────────────────────────────
function AnimatedNumber({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const { ref, visible } = useReveal(0.3);
  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const duration = 1800;
    const step = (timestamp: number, startTime: number) => {
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame((t) => step(t, startTime));
    };
    requestAnimationFrame((t) => step(t, t));
  }, [visible, target]);
  return <span ref={ref}>{count}{suffix}</span>;
}

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showModal, setShowModal] = useState<string | null>(null);
  const [formData, setFormData] = useState({ nume: '', varsta: '', email: '', mesaj: '', gdpr: false });
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
  const [cursorActive, setCursorActive] = useState(false);

  const heroParallax = useParallax(0.18);
  const heroTextParallax = useParallax(-0.08);

  // ── Scroll header
  useEffect(() => {
    const onScroll = () => setIsHeaderScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // ── Custom cursor
  useEffect(() => {
    const move = (e: MouseEvent) => setCursorPos({ x: e.clientX, y: e.clientY });
    const down = () => setCursorActive(true);
    const up = () => setCursorActive(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mousedown', down);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mousedown', down);
      window.removeEventListener('mouseup', up);
    };
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth' });
    }
    setMenuOpen(false);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.gdpr) return;
    if (parseInt(formData.varsta) < 18) return;
    setFormStatus('submitting');
    try {
      const body = new URLSearchParams({
        nume: formData.nume,
        varsta: formData.varsta,
        email: formData.email,
        mesaj: formData.mesaj,
        gdpr: 'Da'
      }).toString();
      const res = await fetch('https://readdy.ai/api/form/d6h4oohtp4hj31tchvig', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body
      });
      if (res.ok) {
        setFormStatus('success');
        setFormData({ nume: '', varsta: '', email: '', mesaj: '', gdpr: false });
        setTimeout(() => setFormStatus('idle'), 6000);
      } else {
        setFormStatus('error');
        setTimeout(() => setFormStatus('idle'), 5000);
      }
    } catch {
      setFormStatus('error');
      setTimeout(() => setFormStatus('idle'), 5000);
    }
  };

  const faqs = [
    { q: 'Este nevoie de experiență?', a: 'Nu. Majoritatea modelelor încep de la zero.' },
    { q: 'Pot lucra remote?', a: 'Da, activitatea poate începe online.' },
    { q: 'Există program fix?', a: 'Program flexibil, adaptat stilului tău.' },
    { q: 'Este activitatea discretă?', a: 'Confidențialitatea este respectată permanent.' },
    { q: 'Trebuie să aplic imediat?', a: 'Nu. Poți cere informații înainte.' }
  ];

  const navLinks = [
    { label: 'Acasă', id: 'acasa' },
    { label: 'Despre', id: 'despre' },
    { label: 'Servicii', id: 'servicii' },
    { label: 'Cum Funcționează', id: 'cum-functioneaza' },
    { label: 'FAQ', id: 'faq' },
    { label: 'Contact', id: 'contact' },
  ];

  // ── Reveal refs
  const r1 = useReveal(); const r2 = useReveal(); const r3 = useReveal();
  const r4 = useReveal(); const r5 = useReveal(); const r6 = useReveal();
  const r7 = useReveal(); const r8 = useReveal(); const r9 = useReveal();

  return (
    <div className="min-h-screen bg-[#0a0a0a] overflow-x-hidden" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Custom Cursor ── */}
      <div
        className="fixed z-[9999] pointer-events-none mix-blend-difference"
        style={{
          left: cursorPos.x,
          top: cursorPos.y,
          transform: 'translate(-50%, -50%)',
          transition: 'width 0.2s, height 0.2s',
          width: cursorActive ? 48 : 28,
          height: cursorActive ? 48 : 28,
          borderRadius: '50%',
          background: '#fff',
          opacity: 0.85,
        }}
      />

      {/* ══════════════════════════════════════════════════════════════
          HEADER
      ══════════════════════════════════════════════════════════════ */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isHeaderScrolled
            ? 'bg-[#0a0a0a]/95 backdrop-blur-xl border-b border-white/5'
            : 'bg-transparent'
        }`}
      >
        <div className="px-8 md:px-16 py-5 flex items-center justify-between">
          <button onClick={scrollToTop} className="cursor-pointer group flex items-center gap-3">
            <span
              className="text-white tracking-[0.25em] uppercase text-sm font-medium group-hover:opacity-70 transition-opacity"
              style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.4rem', letterSpacing: '0.3em' }}
            >
              BLACK<span className="text-[#C9A96E]">.</span>STUDIO
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-10">
            {navLinks.map(({ label, id }) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className="text-white/50 hover:text-white transition-colors text-xs tracking-[0.15em] uppercase whitespace-nowrap cursor-pointer"
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <button
              onClick={() => scrollTo('contact')}
              className="hidden md:block border border-[#C9A96E] text-[#C9A96E] px-6 py-2.5 text-xs tracking-[0.2em] uppercase hover:bg-[#C9A96E] hover:text-black transition-all duration-300 whitespace-nowrap cursor-pointer"
            >
              Aplică acum
            </button>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden w-8 h-8 flex items-center justify-center cursor-pointer"
            >
              <i className={`ri-${menuOpen ? 'close' : 'menu'}-line text-white text-xl`}></i>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="lg:hidden bg-[#0a0a0a] border-t border-white/10 px-8 py-8 flex flex-col gap-6">
            {navLinks.map(({ label, id }) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className="text-white/60 hover:text-white text-sm tracking-widest uppercase text-left cursor-pointer"
              >
                {label}
              </button>
            ))}
            <button
              onClick={() => scrollTo('contact')}
              className="border border-[#C9A96E] text-[#C9A96E] px-6 py-3 text-xs tracking-[0.2em] uppercase w-fit cursor-pointer"
            >
              Aplică acum
            </button>
          </div>
        )}
      </header>

      {/* ══════════════════════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════════════════════ */}
      <section id="acasa" className="relative min-h-screen flex items-end overflow-hidden bg-[#0a0a0a]">
        {/* Background image with parallax */}
        <div ref={heroParallax} className="absolute inset-0 scale-110">
          <img
            src="/images/hero-bs-001.webp"
            alt="Black Studio"
            className="w-full h-full object-cover object-top opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/60 to-[#0a0a0a]/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/80 via-transparent to-transparent" />
        </div>

        {/* Decorative large text */}
        <div className="absolute top-1/2 right-0 -translate-y-1/2 pointer-events-none select-none overflow-hidden">
          <span
            className="text-white/[0.03] leading-none block"
            style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(120px, 18vw, 280px)', fontWeight: 700 }}
          >
            BLACK
          </span>
        </div>

        {/* Hero content */}
        <div ref={heroTextParallax} className="relative z-10 w-full px-8 md:px-16 pb-24 md:pb-32 pt-40">
          <div className="max-w-5xl">
            {/* Eyebrow */}
            <div className="flex items-center gap-4 mb-10">
              <div className="w-12 h-px bg-[#C9A96E]" />
              <span className="text-[#C9A96E] text-xs tracking-[0.35em] uppercase">Studio Boutique Premium</span>
            </div>

            {/* Main title */}
            <h1
              className="text-white leading-[0.9] mb-8"
              style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(52px, 8vw, 120px)', fontWeight: 300 }}
            >
              Un început sigur<br />
              <em style={{ fontStyle: 'italic', fontWeight: 600 }}>în lumea</em><br />
              <span className="text-[#C9A96E]">contentului</span><br />
              premium.
            </h1>

            {/* Subtitle */}
            <p className="text-white/50 text-base md:text-lg leading-relaxed max-w-xl mb-14 font-light tracking-wide">
              Lucrăm cu modele la început de drum care au nevoie de ghidare reală, răbdare și strategie clară.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="https://wa.me/40775134887"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative bg-[#C9A96E] text-black px-10 py-4 text-sm tracking-[0.2em] uppercase font-medium hover:bg-white transition-all duration-300 whitespace-nowrap cursor-pointer overflow-hidden flex items-center gap-3"
              >
                <i className="ri-whatsapp-line text-lg"></i>
                <span className="relative z-10">WhatsApp</span>
              </a>
              <a
                href="tel:+40775134887"
                className="flex items-center gap-3 border border-white/20 text-white px-10 py-4 text-sm tracking-[0.2em] uppercase hover:border-white/60 transition-all duration-300 whitespace-nowrap cursor-pointer"
              >
                <i className="ri-phone-line text-lg"></i>
                Sună acum
              </a>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 right-16 flex flex-col items-center gap-3 z-10">
          <span className="text-white/30 text-[10px] tracking-[0.3em] uppercase" style={{ writingMode: 'vertical-rl' }}>Scroll</span>
          <div className="w-px h-16 bg-gradient-to-b from-white/30 to-transparent" />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          STATS STRIP
      ══════════════════════════════════════════════════════════════ */}
      <div ref={r1.ref} className={`bg-[#C9A96E] py-8 px-8 md:px-16 transition-all duration-700 ${r1.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-8">
          {[
            { val: 100, suffix: '%', label: 'Confidențialitate garantată' },
            { val: 0, suffix: ' presiune', label: 'Mediu relaxat, fără stres' },
            { val: 4, suffix: ' servicii', label: 'Pachete complete de suport' },
            { val: 1, suffix: ':1', label: 'Ghidare personalizată' },
          ].map((stat, i) => (
            <div key={i} className="flex items-baseline gap-3">
              <span
                className="text-black leading-none"
                style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(36px, 4vw, 56px)', fontWeight: 700 }}
              >
                {r1.visible ? <AnimatedNumber target={stat.val} suffix={stat.suffix} /> : `0${stat.suffix}`}
              </span>
              <span className="text-black/60 text-xs tracking-widest uppercase max-w-[120px] leading-tight">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          DESPRE NOI
      ══════════════════════════════════════════════════════════════ */}
      <section id="despre" className="relative py-40 bg-[#0a0a0a] overflow-hidden">
        {/* Decorative vertical text */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none select-none">
          <span
            className="text-white/[0.025] leading-none block"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: 'clamp(80px, 12vw, 180px)',
              fontWeight: 700,
              writingMode: 'vertical-rl',
              transform: 'rotate(180deg)',
            }}
          >
            STUDIO
          </span>
        </div>

        <div className="max-w-7xl mx-auto px-8 md:px-16">
          {/* Section label */}
          <div ref={r2.ref} className={`flex items-center gap-4 mb-20 transition-all duration-700 ${r2.visible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'}`}>
            <span className="text-[#C9A96E] text-xs tracking-[0.35em] uppercase">01 — Despre noi</span>
            <div className="flex-1 h-px bg-white/10 max-w-xs" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
            {/* Left: big statement */}
            <div ref={r3.ref} className={`lg:col-span-5 transition-all duration-900 delay-100 ${r3.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
              <h2
                className="text-white leading-[1.05] mb-8"
                style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(36px, 4.5vw, 64px)', fontWeight: 300 }}
              >
                Suntem un studio mic,{' '}
                <em style={{ fontStyle: 'italic', color: '#C9A96E' }}>orientat pe oameni,</em>{' '}
                nu pe volum.
              </h2>
              <div className="w-16 h-px bg-[#C9A96E] mb-8" />
              <p className="text-white/40 text-sm tracking-[0.2em] uppercase">Boutique · Discret · Personal</p>
            </div>

            {/* Right: content */}
            <div ref={r4.ref} className={`lg:col-span-7 transition-all duration-900 delay-200 ${r4.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
              <p className="text-white/60 text-lg leading-relaxed mb-6 font-light">
                Credem că fiecare model are nevoie de suport real, explicații clare și un mediu relaxat în care să învețe fără presiune.
              </p>
              <p
                className="text-white leading-tight mb-14"
                style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(28px, 3vw, 42px)', fontWeight: 300, fontStyle: 'italic' }}
              >
                „Aici nu ești doar un număr."
              </p>

              {/* Values grid */}
              <div className="grid grid-cols-2 gap-px bg-white/5">
                {[
                  { icon: 'ri-chat-3-line', label: 'Comunicare deschisă' },
                  { icon: 'ri-time-line', label: 'Răbdare' },
                  { icon: 'ri-flashlight-line', label: 'Eficiență' },
                  { icon: 'ri-seedling-line', label: 'Dezvoltare pe termen lung' },
                ].map((v, i) => (
                  <div key={i} className="bg-[#0a0a0a] p-8 group hover:bg-[#111] transition-colors">
                    <div className="w-8 h-8 flex items-center justify-center mb-4">
                      <i className={`${v.icon} text-[#C9A96E] text-xl`}></i>
                    </div>
                    <span className="text-white/70 text-sm tracking-wide group-hover:text-white transition-colors">{v.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Side image */}
        <div className="absolute right-0 top-0 bottom-0 w-1/4 pointer-events-none hidden xl:block">
          <img
            src="/images/about-bs-002.webp"
            alt=""
            className="w-full h-full object-cover object-top opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] to-transparent" />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          SERVICII
      ══════════════════════════════════════════════════════════════ */}
      <section id="servicii" className="relative bg-[#f5f0e8] py-40 overflow-hidden">
        {/* Decorative */}
        <div className="absolute top-0 left-0 right-0 h-px bg-[#C9A96E]/30" />

        <div className="max-w-7xl mx-auto px-8 md:px-16">
          <div ref={r5.ref} className={`mb-24 transition-all duration-700 ${r5.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[#C9A96E] text-xs tracking-[0.35em] uppercase">02 — Servicii</span>
              <div className="flex-1 h-px bg-black/10 max-w-xs" />
            </div>
            <h2
              className="text-[#0a0a0a] leading-none"
              style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(48px, 7vw, 100px)', fontWeight: 300 }}
            >
              Ce oferim
            </h2>
          </div>

          {/* Services — editorial layout */}
          <div className="space-y-0">
            {[
              {
                num: '01',
                title: 'Training pentru modele începătoare',
                desc: 'Ghidare pas cu pas pentru început corect și sigur.',
                img: '/images/svc-bs-01.webp',
              },
              {
                num: '02',
                title: 'Strategie content premium',
                desc: 'Cum îți construiești profilul și imaginea online.',
                img: '/images/svc-bs-02.webp',
              },
              {
                num: '03',
                title: 'Suport chatting & organizare activitate',
                desc: 'Optimizare timp, structură și comunicare.',
                img: '/images/svc-bs-03.webp',
              },
              {
                num: '04',
                title: 'Management & creștere cont',
                desc: 'Direcție clară pentru evoluție constantă.',
                img: '/images/svc-bs-04.webp',
              },
            ].map((svc, i) => (
              <ServiceRow key={i} svc={svc} reverse={i % 2 !== 0} />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          CUM FUNCȚIONEAZĂ
      ══════════════════════════════════════════════════════════════ */}
      <section id="cum-functioneaza" className="relative bg-[#0a0a0a] py-40 overflow-hidden">
        <div className="max-w-7xl mx-auto px-8 md:px-16">
          <div ref={r6.ref} className={`mb-24 transition-all duration-700 ${r6.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[#C9A96E] text-xs tracking-[0.35em] uppercase">03 — Proces</span>
              <div className="flex-1 h-px bg-white/10 max-w-xs" />
            </div>
            <h2
              className="text-white leading-none"
              style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(48px, 7vw, 100px)', fontWeight: 300 }}
            >
              Cum funcționează
            </h2>
          </div>

          {/* Steps — asymmetric */}
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-[39px] top-0 bottom-0 w-px bg-white/5 hidden md:block" />

            <div className="space-y-0">
              {[
                { num: '01', title: 'Ne contactezi', sub: 'Primul pas — simplu și fără presiune.' },
                { num: '02', title: 'Discutăm obiectivele tale', sub: 'O conversație deschisă, la obiect.' },
                { num: '03', title: 'Primești plan personalizat', sub: 'Strategie adaptată nevoilor tale reale.' },
                { num: '04', title: 'Începi cu suport constant', sub: 'Nu ești singură în niciun moment.' },
              ].map((step, i) => (
                <StepRow key={i} step={step} index={i} />
              ))}
            </div>

            <div className="mt-24 pl-0 md:pl-24">
              <p
                className="text-white/30 leading-none"
                style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(28px, 4vw, 56px)', fontStyle: 'italic', fontWeight: 300 }}
              >
                Simplu. Clar. Fără presiune.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          DE CE NOI — Full bleed cinematic
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[70vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/why-bs-003.webp"
            alt=""
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-[#0a0a0a]/80" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/70 to-transparent" />
        </div>

        <div ref={r7.ref} className={`relative z-10 w-full px-8 md:px-16 py-32 transition-all duration-1000 ${r7.visible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-16'}`}>
          <div className="max-w-3xl">
            <div className="flex items-center gap-4 mb-10">
              <span className="text-[#C9A96E] text-xs tracking-[0.35em] uppercase">04 — De ce noi</span>
              <div className="w-16 h-px bg-[#C9A96E]/40" />
            </div>
            <h2
              className="text-white leading-none mb-16"
              style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(48px, 6vw, 88px)', fontWeight: 300 }}
            >
              Diferența<br />
              <em style={{ fontStyle: 'italic', color: '#C9A96E' }}>contează.</em>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { icon: 'ri-heart-line', text: 'Abordare prietenoasă' },
                { icon: 'ri-focus-3-line', text: 'Studio orientat pe eficiență' },
                { icon: 'ri-shield-check-line', text: 'Suport real pentru începătoare' },
                { icon: 'ri-message-2-line', text: 'Comunicare directă' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4 group">
                  <div className="w-10 h-10 flex items-center justify-center border border-[#C9A96E]/30 group-hover:border-[#C9A96E] group-hover:bg-[#C9A96E]/10 transition-all">
                    <i className={`${item.icon} text-[#C9A96E] text-base`}></i>
                  </div>
                  <span className="text-white/70 group-hover:text-white transition-colors text-base">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          FAQ
      ══════════════════════════════════════════════════════════════ */}
      <section id="faq" className="bg-[#f5f0e8] py-40">
        <div className="max-w-7xl mx-auto px-8 md:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            {/* Left sticky label */}
            <div ref={r8.ref} className={`lg:col-span-4 transition-all duration-700 ${r8.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <div className="lg:sticky lg:top-32">
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-[#C9A96E] text-xs tracking-[0.35em] uppercase">05 — FAQ</span>
                </div>
                <h2
                  className="text-[#0a0a0a] leading-none mb-8"
                  style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(40px, 5vw, 72px)', fontWeight: 300 }}
                >
                  Întrebări<br />
                  <em style={{ fontStyle: 'italic' }}>frecvente</em>
                </h2>
                <p className="text-[#0a0a0a]/50 text-sm leading-relaxed">
                  Răspunsuri clare la cele mai comune întrebări.
                </p>
              </div>
            </div>

            {/* Right: accordion */}
            <div className="lg:col-span-8">
              <div className="divide-y divide-[#0a0a0a]/10">
                {faqs.map((faq, idx) => (
                  <div key={idx} className="group">
                    <button
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                      className="w-full py-8 flex items-center justify-between text-left cursor-pointer"
                    >
                      <span
                        className="text-[#0a0a0a] pr-8 leading-tight group-hover:text-[#C9A96E] transition-colors"
                        style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(20px, 2.5vw, 28px)', fontWeight: 400 }}
                      >
                        {faq.q}
                      </span>
                      <div className={`w-8 h-8 flex items-center justify-center border flex-shrink-0 transition-all duration-300 ${openFaq === idx ? 'border-[#C9A96E] bg-[#C9A96E]' : 'border-[#0a0a0a]/20'}`}>
                        <i className={`ri-${openFaq === idx ? 'subtract' : 'add'}-line text-sm ${openFaq === idx ? 'text-black' : 'text-[#0a0a0a]'}`}></i>
                      </div>
                    </button>
                    <div
                      className="overflow-hidden transition-all duration-500"
                      style={{ maxHeight: openFaq === idx ? '200px' : '0px' }}
                    >
                      <p className="text-[#0a0a0a]/60 text-base leading-relaxed pb-8 font-light">{faq.a}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          CONTACT
      ══════════════════════════════════════════════════════════════ */}
      <section id="contact" className="relative bg-[#0a0a0a] py-40 overflow-hidden">
        {/* Decorative large number */}
        <div className="absolute right-0 bottom-0 pointer-events-none select-none overflow-hidden">
          <span
            className="text-white/[0.02] leading-none block"
            style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(200px, 30vw, 400px)' }}
          >
            06
          </span>
        </div>

        <div className="max-w-7xl mx-auto px-8 md:px-16 relative z-10">
          <div ref={r9.ref} className={`mb-20 transition-all duration-700 ${r9.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[#C9A96E] text-xs tracking-[0.35em] uppercase">06 — Contact</span>
              <div className="flex-1 h-px bg-white/10 max-w-xs" />
            </div>
            <h2
              className="text-white leading-none"
              style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(48px, 7vw, 100px)', fontWeight: 300 }}
            >
              Hai să vorbim.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            {/* Left: contact info */}
            <div className="lg:col-span-4 space-y-12">
              <div>
                <p className="text-white/30 text-[10px] tracking-[0.4em] uppercase mb-3">Telefon</p>
                <a
                  href="tel:+40775134887"
                  className="text-white hover:text-[#C9A96E] transition-colors cursor-pointer"
                  style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(22px, 2.5vw, 32px)', fontWeight: 300 }}
                >
                  0775 134 887
                </a>
              </div>
              <div>
                <p className="text-white/30 text-[10px] tracking-[0.4em] uppercase mb-3">Email</p>
                <a
                  href="mailto:andreibojici@gmail.com"
                  className="text-white hover:text-[#C9A96E] transition-colors break-all cursor-pointer"
                  style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(16px, 1.8vw, 24px)', fontWeight: 300 }}
                >
                  andreibojici@gmail.com
                </a>
              </div>
              <div>
                <a
                  href="https://wa.me/40775134887"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 border border-[#C9A96E] text-[#C9A96E] px-8 py-4 text-xs tracking-[0.25em] uppercase hover:bg-[#C9A96E] hover:text-black transition-all duration-300 whitespace-nowrap cursor-pointer"
                >
                  <i className="ri-whatsapp-line text-base"></i>
                  WhatsApp
                </a>
              </div>

              {/* Divider */}
              <div className="w-full h-px bg-white/5" />

              <p className="text-white/25 text-xs leading-relaxed tracking-wide">
                Răspundem în cel mai scurt timp posibil. Discuția este confidențială.
              </p>
            </div>

            {/* Right: form */}
            <div className="lg:col-span-8">
              <form
                onSubmit={handleSubmit}
                data-readdy-form
                className="space-y-0"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/5">
                  <div className="bg-[#0a0a0a] p-0">
                    <input
                      type="text"
                      name="nume"
                      placeholder="Nume"
                      value={formData.nume}
                      onChange={handleFormChange}
                      required
                      className="w-full bg-transparent border-0 border-b border-white/10 focus:border-[#C9A96E] outline-none px-0 py-5 text-white text-sm tracking-wide placeholder-white/20 transition-colors"
                    />
                  </div>
                  <div className="bg-[#0a0a0a] p-0 md:pl-8">
                    <input
                      type="number"
                      name="varsta"
                      placeholder="Vârstă (18+)"
                      value={formData.varsta}
                      onChange={handleFormChange}
                      min="18"
                      required
                      className="w-full bg-transparent border-0 border-b border-white/10 focus:border-[#C9A96E] outline-none px-0 py-5 text-white text-sm tracking-wide placeholder-white/20 transition-colors"
                    />
                  </div>
                </div>

                <div className="mt-px">
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleFormChange}
                    required
                    className="w-full bg-transparent border-0 border-b border-white/10 focus:border-[#C9A96E] outline-none px-0 py-5 text-white text-sm tracking-wide placeholder-white/20 transition-colors"
                  />
                </div>

                <div className="mt-px">
                  <textarea
                    name="mesaj"
                    placeholder="Mesaj"
                    value={formData.mesaj}
                    onChange={handleFormChange}
                    maxLength={500}
                    required
                    rows={4}
                    className="w-full bg-transparent border-0 border-b border-white/10 focus:border-[#C9A96E] outline-none px-0 py-5 text-white text-sm tracking-wide placeholder-white/20 transition-colors resize-none"
                  />
                  <p className="text-white/20 text-xs mt-1">{formData.mesaj.length}/500</p>
                </div>

                <div className="flex items-start gap-4 pt-8">
                  <div className="relative mt-0.5">
                    <input
                      type="checkbox"
                      name="gdpr"
                      id="gdpr"
                      checked={formData.gdpr}
                      onChange={handleFormChange}
                      required
                      className="sr-only"
                    />
                    <div
                      onClick={() => setFormData(prev => ({ ...prev, gdpr: !prev.gdpr }))}
                      className={`w-5 h-5 border cursor-pointer flex items-center justify-center transition-all ${formData.gdpr ? 'bg-[#C9A96E] border-[#C9A96E]' : 'border-white/20'}`}
                    >
                      {formData.gdpr && <i className="ri-check-line text-black text-xs"></i>}
                    </div>
                  </div>
                  <label htmlFor="gdpr" className="text-white/40 text-xs leading-relaxed cursor-pointer">
                    Sunt de acord cu prelucrarea datelor conform{' '}
                    <button type="button" onClick={() => setShowModal('privacy')} className="text-[#C9A96E] hover:underline cursor-pointer">
                      Politicii de Confidențialitate
                    </button>{' '}
                    (GDPR).
                  </label>
                </div>

                <div className="pt-10">
                  <button
                    type="submit"
                    disabled={formStatus === 'submitting'}
                    className="group relative bg-white text-black px-16 py-4 text-xs tracking-[0.3em] uppercase font-medium hover:bg-[#C9A96E] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer overflow-hidden"
                  >
                    {formStatus === 'submitting' ? 'Se trimite...' : 'Trimite mesajul'}
                  </button>
                </div>

                {formStatus === 'success' && (
                  <div className="mt-6 flex items-center gap-3">
                    <div className="w-5 h-5 flex items-center justify-center bg-[#C9A96E]">
                      <i className="ri-check-line text-black text-xs"></i>
                    </div>
                    <p className="text-[#C9A96E] text-sm tracking-wide">Mesajul a fost trimis cu succes.</p>
                  </div>
                )}
                {formStatus === 'error' && (
                  <p className="text-red-400/70 text-sm mt-6 tracking-wide">A apărut o eroare. Te rugăm să încerci din nou.</p>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════════════════════════ */}
      <footer className="bg-[#111] border-t border-white/5 py-16 px-8 md:px-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-10 mb-12">
            <button onClick={scrollToTop} className="cursor-pointer">
              <span
                className="text-white tracking-[0.3em] uppercase"
                style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.6rem', letterSpacing: '0.3em' }}
              >
                BLACK<span className="text-[#C9A96E]">.</span>STUDIO
              </span>
            </button>

            <div className="flex flex-wrap gap-8">
              <button onClick={() => setShowModal('privacy')} className="text-white/30 hover:text-white/70 transition-colors text-xs tracking-[0.2em] uppercase cursor-pointer whitespace-nowrap">
                Confidențialitate
              </button>
              <button onClick={() => setShowModal('cookies')} className="text-white/30 hover:text-white/70 transition-colors text-xs tracking-[0.2em] uppercase cursor-pointer whitespace-nowrap">
                Cookies
              </button>
              <button onClick={() => setShowModal('terms')} className="text-white/30 hover:text-white/70 transition-colors text-xs tracking-[0.2em] uppercase cursor-pointer whitespace-nowrap">
                Termeni
              </button>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-8 border-t border-white/5">
            <p className="text-white/20 text-xs tracking-widest">
              © Black-studio.com {new Date().getFullYear()}
            </p>
            <p className="text-white/20 text-xs">
              Website creat de{' '}
              <a href="https://websiteon.ro/" target="_blank" rel="noopener noreferrer nofollow" className="text-white/40 hover:text-white/70 transition-colors cursor-pointer">
                WebsiteON
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* ══════════════════════════════════════════════════════════════
          LEGAL MODALS
      ══════════════════════════════════════════════════════════════ */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-8"
          onClick={() => setShowModal(null)}
        >
          <div
            className="bg-[#111] border border-white/10 max-w-2xl w-full max-h-[80vh] overflow-y-auto relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-12">
              <button
                onClick={() => setShowModal(null)}
                className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center border border-white/10 hover:border-white/40 transition-colors cursor-pointer"
              >
                <i className="ri-close-line text-white text-sm"></i>
              </button>

              {showModal === 'privacy' && (
                <>
                  <h2 className="text-white mb-8" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '2rem', fontWeight: 300 }}>
                    Politică de Confidențialitate
                  </h2>
                  <div className="space-y-5 text-white/50 text-sm leading-relaxed font-light">
                    <p>Colectăm doar datele trimise voluntar prin formular sau email.</p>
                    <p>Datele sunt folosite exclusiv pentru contact și comunicare.</p>
                    <p>Nu folosim tracking, profilare sau marketing automat.</p>
                    <p>Utilizatorii pot solicita ștergerea datelor oricând.</p>
                  </div>
                </>
              )}
              {showModal === 'cookies' && (
                <>
                  <h2 className="text-white mb-8" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '2rem', fontWeight: 300 }}>
                    Politică Cookies
                  </h2>
                  <div className="space-y-5 text-white/50 text-sm leading-relaxed font-light">
                    <p>Site-ul folosește doar cookie-uri strict necesare funcționării tehnice.</p>
                    <p>Nu există analytics, pixeli sau tracking.</p>
                  </div>
                </>
              )}
              {showModal === 'terms' && (
                <>
                  <h2 className="text-white mb-8" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '2rem', fontWeight: 300 }}>
                    Termeni și Condiții
                  </h2>
                  <div className="space-y-5 text-white/50 text-sm leading-relaxed font-light">
                    <p>Site informativ destinat persoanelor 18+.</p>
                    <p>Nu reprezintă promisiuni de câștig.</p>
                    <p>Colaborările sunt stabilite individual după contact.</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Service Row Component ────────────────────────────────────────────────────
function ServiceRow({ svc, reverse }: { svc: { num: string; title: string; desc: string; img: string }; reverse: boolean }) {
  const { ref, visible } = useReveal(0.1);
  return (
    <div
      ref={ref}
      className={`grid grid-cols-1 md:grid-cols-2 border-b border-[#0a0a0a]/10 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
    >
      {/* Image */}
      <div className={`relative h-72 md:h-80 overflow-hidden ${reverse ? 'md:order-2' : ''}`}>
        <img
          src={svc.img}
          alt={svc.title}
          className="w-full h-full object-cover object-top grayscale hover:grayscale-0 transition-all duration-700 scale-105 hover:scale-100"
        />
        <div className="absolute inset-0 bg-[#f5f0e8]/20" />
      </div>

      {/* Content */}
      <div className={`flex flex-col justify-center p-12 md:p-16 ${reverse ? 'md:order-1' : ''}`}>
        <span
          className="text-[#C9A96E]/40 mb-4 block"
          style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '4rem', lineHeight: 1 }}
        >
          {svc.num}
        </span>
        <h3
          className="text-[#0a0a0a] leading-tight mb-4"
          style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(24px, 2.5vw, 36px)', fontWeight: 400 }}
        >
          {svc.title}
        </h3>
        <p className="text-[#0a0a0a]/50 text-sm leading-relaxed font-light">{svc.desc}</p>
      </div>
    </div>
  );
}

// ─── Step Row Component ───────────────────────────────────────────────────────
function StepRow({ step, index }: { step: { num: string; title: string; sub: string }; index: number }) {
  const { ref, visible } = useReveal(0.2);
  return (
    <div
      ref={ref}
      className={`flex items-start gap-8 md:gap-16 py-12 border-b border-white/5 transition-all duration-700 ${visible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'}`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      {/* Number circle */}
      <div className="flex-shrink-0 w-20 h-20 border border-white/10 flex items-center justify-center relative">
        <span
          className="text-white/20"
          style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.8rem' }}
        >
          {step.num}
        </span>
        <div className="absolute -top-px -left-px w-4 h-px bg-[#C9A96E]" />
        <div className="absolute -top-px -left-px w-px h-4 bg-[#C9A96E]" />
      </div>

      {/* Content */}
      <div className="flex-1 pt-4">
        <h3
          className="text-white leading-tight mb-2"
          style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(24px, 3vw, 40px)', fontWeight: 300 }}
        >
          {step.title}
        </h3>
        <p className="text-white/30 text-sm font-light tracking-wide">{step.sub}</p>
      </div>

      {/* Right accent */}
      <div className="hidden md:flex flex-shrink-0 items-center pt-6">
        <div className="w-8 h-px bg-white/10" />
      </div>
    </div>
  );
}
