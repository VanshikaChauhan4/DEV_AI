import { ArrowDown, ArrowRight, ArrowUpRight, BrainCircuit, Bug, ClipboardCheck, Code2, Eye, Menu, Network, Radar, ShieldCheck, Sparkles, Workflow, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { features } from '../lib/features';

const agents = [
  ['codebase', 'Codebase Agent', 'Map the architecture and dependencies.', Code2],
  ['planner', 'Planner Agent', 'Turn requirements into a reviewable plan.', BrainCircuit],
  ['developer', 'Developer Agent', 'Draft focused implementation approaches.', Sparkles],
  ['test', 'Test Agent', 'Design reproducible verification steps.', ClipboardCheck],
  ['debugger', 'Debugger Agent', 'Trace errors and identify likely causes.', Bug],
  ['reviewer', 'Reviewer Agent', 'Find issues before a change is shipped.', Eye],
] as const;

export function SiteHeader() {
  const { pathname, hash } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    setOpen(false);
    if (hash) {
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
    } else window.scrollTo(0, 0);
  }, [pathname, hash]);
  const navItems = pathname === '/' ? [
    { to: '/#platform', label: 'Platform' }, { to: '/#specialists', label: 'Agents' },
    { to: '/#workflow', label: 'Workflow' }, { to: '/#tools', label: 'Tools' },
  ] : [
    { to: '/dashboard', label: 'Dashboard' }, { to: '/#specialists', label: 'Agents' },
    { to: '/tools/secrets', label: 'Secret Shield' }, { to: '/tools/risk', label: 'Impact Radar' },
  ];
  return <header className={'site-header' + (scrolled ? ' is-scrolled' : '')}>
    <nav className="nav-inner" aria-label="Main navigation">
      <Link to="/" className="brand"><span className="brand-mark"><BrainCircuit size={22} strokeWidth={1.7}/></span>DevMind<span className="brand-ai">AI</span></Link>
      <div id="primary-nav" className={'nav-links' + (open ? ' is-open' : '')}>
        {navItems.map(item => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} aria-current={pathname === item.to ? 'page' : undefined}>{item.label}</Link>)}
        <Link to="/dashboard" className="nav-mobile-cta" onClick={() => setOpen(false)}>Open workspace <ArrowUpRight size={15}/></Link>
      </div>
      <Link to="/dashboard" className="nav-cta">Open workspace <ArrowUpRight size={15}/></Link>
      <button className="menu-toggle" type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="primary-nav" aria-label={open ? 'Close navigation' : 'Open navigation'}>{open ? <X/> : <Menu/>}</button>
    </nav>
  </header>;
}

export default function Landing() {
  return <main className="landing">
    <section className="hero" aria-labelledby="hero-title">
      <img className="hero-art" src="/assets/images/devmind-horizon.webp" alt="" fetchPriority="high"/>
      <div className="hero-shade"/>
      <div className="hero-content content-width">
        <span className="eyebrow hero-eyebrow"><span className="live-dot"/> INTELLIGENT ENGINEERING WORKSPACE</span>
        <h1 id="hero-title">See beyond<br/>the <em>code.</em></h1>
        <p>Turn complex changes into clear decisions. Six specialist agents, explainable risk analysis and security insights — built for a more thoughtful development workflow.</p>
        <div className="hero-actions">
          <Link className="button-primary" to="/dashboard">Explore workspace <ArrowRight size={19}/></Link>
          <a className="button-outline" href="#platform">Discover the platform <ArrowDown size={16}/></a>
        </div>
        <div className="hero-foot"><ShieldCheck size={16}/> Human-reviewed guidance. No autonomous repository changes.</div>
      </div>
      <div className="hero-caption"><span/> FROM SIGNAL TO UNDERSTANDING</div>
    </section>
    <div className="metrics-strip content-width">
      <div><BrainCircuit/><strong>06</strong><span>Specialist agents</span></div>
      <div><ShieldCheck/><strong>02</strong><span>Engineering tools</span></div>
      <div><Workflow/><strong>04</strong><span>Workflow stages</span></div>
      <div className="metrics-note"><span>One workspace.</span><strong>Better-informed decisions.</strong></div>
    </div>
    <section className="section content-width" id="platform">
      <div className="section-heading"><div><span className="eyebrow">THE PLATFORM</span><h2>Clarity in every<br/><em>line of code.</em></h2></div><p>Find context, understand the implications of a change and prepare the next step with confidence.</p></div>
      <div className="visual-grid">
        {[
          { title: 'Understand the big picture.', desc: 'Work through architecture, requirements and dependencies before making a change.', img: 'polaris-landscape', to: '/agents/codebase', icon: Network, label: 'Explore codebase' },
          { title: 'Find risk before it spreads.', desc: 'Identify risky signals and get transparent recommendations before merging.', img: 'dreamscape-tree', to: '/tools/risk', icon: Radar, label: 'Open Impact Radar' },
          { title: 'Protect what matters.', desc: 'Screen code and configuration for exposed credential patterns using backend rules.', img: 'luminous-valley', to: '/tools/secrets', icon: ShieldCheck, label: 'Open Secret Shield' },
        ].map(card => <Link className="visual-card" key={card.to} to={card.to}>
          <div className="visual-card-image"><img src={'/assets/images/' + card.img + '.png'} alt="" loading="lazy"/><span className="visual-icon"><card.icon size={23}/></span></div>
          <div className="visual-card-copy"><h3>{card.title}</h3><p>{card.desc}</p><span>{card.label} <ArrowUpRight size={16}/></span></div>
        </Link>)}
      </div>
    </section>
    <section className="section agent-section" id="specialists"><div className="content-width">
      <div className="section-heading"><div><span className="eyebrow">SPECIALIST AGENTS</span><h2>A team for every<br/><em>engineering challenge.</em></h2></div><p>Choose a specialist, share relevant context and get actionable guidance. AI availability depends on your backend configuration.</p></div>
      <div className="agent-card-grid">{agents.map(([slug, name, desc, Icon]) => <Link className="specialist-card" to={'/agents/' + slug} key={slug}><span className="specialist-icon"><Icon size={23}/></span><div><h3>{name}</h3><p>{desc}</p></div><ArrowUpRight size={18} className="card-arrow"/></Link>)}</div>
    </div></section>
    <section className="section content-width" id="workflow">
      <div className="section-heading"><div><span className="eyebrow">THE WORKFLOW</span><h2>From question<br/><em>to confidence.</em></h2></div><p>A connected demonstration of a deliberate, reviewable development process.</p></div>
      <div className="workflow-grid">{[
        ['Understand','Capture repository and issue context.', Network],
        ['Predict','Identify risk signals and implications.', Radar],
        ['Repair','Draft a scoped implementation plan.', Sparkles],
        ['Verify','Prepare checks and review evidence.', ShieldCheck],
      ].map(([title, desc, Icon], i) => { const StepIcon = Icon as typeof Network; return <article className="workflow-step" key={String(title)}><span className="step-number">0{i+1}</span><StepIcon size={25}/><h3>{String(title)}</h3><p>{String(desc)}</p></article>})}</div>
      <Link className="inline-link" to="/dashboard">Try the workflow demo <ArrowRight size={17}/></Link>
    </section>
    <section className="section tools-section" id="tools"><div className="content-width">
      <div className="section-heading"><div><span className="eyebrow">ENGINEERING TOOLKIT</span><h2>Built for <em>the details.</em></h2></div><p>Two focused tools, with additional workflow concepts available in the connected demo.</p></div>
      <div className="tool-grid"><Link to="/tools/secrets" className="tool-card"><ShieldCheck size={30}/><h3>Secret Shield</h3><p>Rule-based credential pattern detection.</p><span>Scan input <ArrowRight size={16}/></span></Link><Link to="/tools/risk" className="tool-card"><Radar size={30}/><h3>Change Impact Radar</h3><p>Explainable heuristic change-risk scoring.</p><span>Analyze a change <ArrowRight size={16}/></span></Link></div>
      <details className="concepts"><summary>Explore workflow concepts</summary><div className="concept-grid">{features.map(f => <Link key={f.path} to={f.path}><f.icon size={17}/>{f.title}<ArrowUpRight size={15}/></Link>)}</div></details>
    </div></section>
    <section className="final-cta content-width"><div><span className="eyebrow">YOUR NEXT STEP</span><h2>Make every change<br/><em>more intentional.</em></h2><Link to="/dashboard" className="button-primary">Open workspace <ArrowRight size={18}/></Link></div></section>
    <footer className="landing-footer content-width"><Link to="/" className="brand"><span className="brand-mark"><BrainCircuit size={20}/></span>DevMind<span className="brand-ai">AI</span></Link><p>Engineering intelligence, with evidence.</p><nav aria-label="Footer navigation"><a href="#specialists">Agents</a><a href="#tools">Tools</a><Link to="/dashboard">Workspace</Link></nav><small>© 2026 DevMind AI</small></footer>
  </main>;
}
