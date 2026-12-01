'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Calculator, CalendarDays, Check, ChevronDown, FileArchive, FileImage, FilePenLine, FilePlus2, FileText, Files, Fingerprint, Image as ImageIcon, LockKeyhole, Menu, ScanText, Search, ShieldCheck, Sparkles, Stamp, X, Zap, Scissors, RotateCw, Layers, FileSpreadsheet, Presentation, Type, Crop, GitCompareArrows, Hash, FileOutput, WandSparkles } from 'lucide-react';
import { categories, tools, type Tool } from '@/lib/tools';

const iconMap: Record<string, React.ElementType> = {
  merge: FilePlus2, split: Scissors, compress: FileArchive, word: FileText, excel: FileSpreadsheet,
  slides: Presentation, edit: FilePenLine, image: FileImage, sign: Fingerprint, stamp: Stamp,
  rotate: RotateCw, unlock: LockKeyhole, lock: ShieldCheck, organize: Layers, scan: ScanText,
  numbers: Hash, compare: GitCompareArrows, redact: ShieldCheck, crop: Crop, markdown: FileOutput,
  ai: Sparkles, calculator: Calculator, calendar: CalendarDays, text: Type
};

function ToolCard({ tool }: { tool: Tool }) {
  const Icon = iconMap[tool.icon] || FileText;
  return <Link href={`/tools/${tool.slug}`} className="tool-card">
    <div className={`tool-icon ${tool.category === 'PDF Intelligence' ? 'violet' : tool.category === 'PDF Security' ? 'blue' : tool.category === 'Convert PDF' ? 'green' : tool.category === 'Calculators' ? 'amber' : ''}`}><Icon size={24} strokeWidth={1.9}/></div>
    <div className="tool-card-title">{tool.name}</div>
    <p>{tool.description}</p>
    <div className="card-tags">{tool.popular && <span className="tag popular">★ Popular</span>}{tool.status === 'planned' ? <span className="tag planned">Coming soon</span> : <span className="tag free">Free</span>}</div>
    <ArrowUpRight className="card-arrow" size={17}/>
  </Link>;
}

export default function Home() {
  const [active, setActive] = useState('All Tools');
  const [query, setQuery] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const filtered = useMemo(() => tools.filter(t => {
    const categoryMatch = active === 'All Tools' || active === 'Workflows' || t.category === active;
    const searchMatch = `${t.name} ${t.description} ${t.category}`.toLowerCase().includes(query.toLowerCase());
    return categoryMatch && searchMatch;
  }), [active, query]);
  const featured = tools.filter(t => t.popular).slice(0, 4);

  return <main>
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand"><span className="brand-mark"><Files size={23}/></span><span>Docu<span className="brand-accent">Nest</span></span></Link>
        <nav className={mobileMenu ? 'main-nav open' : 'main-nav'}>
          <Link href="/pdf-tools">PDF TOOLS</Link><a href="#tools">CONVERT PDF <ChevronDown size={14}/></a><a href="#categories">IMAGE TOOLS</a><a href="#categories">CALCULATORS</a><a href="#categories">PRODUCTIVITY</a>
        </nav>
        <div className="header-actions"><Link href="#premium" className="login-link">Pricing</Link><Link href="#premium" className="signup-button">Explore Premium</Link><button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu ? <X/> : <Menu/>}</button></div>
      </div>
    </header>

    <section className="hero">
      <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
      <div className="hero-content">
        <div className="eyebrow"><span className="eyebrow-dot"/> YOUR EVERYDAY DOCUMENT WORKSPACE</div>
        <h1>Every tool you need.<br/><span>All in one place.</span></h1>
        <p className="hero-subtitle">Work smarter with simple, secure tools for PDFs, documents, images and more. Free to use, right in your browser.</p>
        <div className="hero-search"><Search size={21}/><input value={query} onChange={e => { setQuery(e.target.value); document.getElementById('tools')?.scrollIntoView({behavior:'smooth'}); }} placeholder="Search for a tool... e.g. merge PDF, compress, EMI calculator"/><kbd>⌘ K</kbd></div>
        <div className="hero-trust"><span><Check size={15}/> No registration required</span><span><ShieldCheck size={15}/> Privacy-conscious tools</span><span><Zap size={15}/> Fast and simple</span></div>
      </div>
      <div className="hero-art" aria-hidden="true"><div className="floating-sheet sheet-back"><div className="sheet-line short"/><div className="sheet-line"/><div className="sheet-line"/><div className="sheet-line medium"/><div className="sheet-block"/></div><div className="floating-sheet sheet-front"><div className="pdf-symbol">PDF</div><div className="sheet-title">Your documents,<br/>made simple.</div><div className="sheet-line short"/><div className="sheet-line"/><div className="sheet-line medium"/><div className="sheet-bottom"><span/><span/><span/></div></div><div className="float-badge badge-merge"><Files size={19}/><span>Merge PDF</span></div><div className="float-badge badge-check"><Check size={19}/><span>Ready to go</span></div></div>
    </section>

    <section className="quick-strip" id="categories"><div className="quick-inner"><span className="quick-label">POPULAR RIGHT NOW</span>{featured.map(t => <Link key={t.slug} href={`/tools/${t.slug}`} className="quick-link">{t.name}<ArrowUpRight size={14}/></Link>)}</div></section>

    <section className="tools-section" id="tools">
      <div className="section-heading"><div><div className="eyebrow muted">THE TOOLBOX</div><h2>What would you like to do?</h2><p>Choose a tool and get things done in a few clicks.</p></div><Link href="/pdf-tools" className="text-link">Explore all PDF tools <ArrowRight size={17}/></Link></div>
      <div className="filter-row"><div className="category-tabs">{categories.map(c => <button key={c} className={active === c ? 'category-tab active' : 'category-tab'} onClick={() => setActive(c)}>{c === 'All Tools' ? <Files size={15}/> : c === 'Workflows' ? <Zap size={15}/> : null}{c}</button>)}</div></div>
      {query && <div className="results-note">Showing results for <strong>“{query}”</strong> <button onClick={() => setQuery('')}>Clear search</button></div>}
      <div className="tools-grid">{filtered.map(t => <ToolCard key={t.slug} tool={t}/> )}</div>
      {filtered.length === 0 && <div className="empty-state"><Search size={30}/><h3>No tools found</h3><p>Try another search or choose a different category.</p><button onClick={() => {setQuery('');setActive('All Tools')}}>Show all tools</button></div>}
      <div className="section-bottom"><span>Showing {filtered.length} tools</span><Link href="/pdf-tools" className="text-link">View complete PDF library <ArrowRight size={16}/></Link></div>
    </section>

    <section className="workflow-section"><div className="workflow-copy"><div className="eyebrow muted">LESS REPETITION. MORE FLOW.</div><h2>Make your documents<br/>work for you.</h2><p>Bring everyday document tasks together. Start with one tool, then build a simple workflow that saves you time.</p><Link href="/pdf-tools" className="dark-button">Explore PDF tools <ArrowRight size={17}/></Link></div><div className="workflow-visual"><div className="workflow-step"><span className="step-icon coral"><FileText/></span><div><strong>Choose a PDF</strong><small>Upload your document</small></div><Check className="step-check"/></div><div className="workflow-connector"/><div className="workflow-step"><span className="step-icon green"><FileArchive/></span><div><strong>Compress file</strong><small>Optimise file size</small></div><Check className="step-check"/></div><div className="workflow-connector"/><div className="workflow-step"><span className="step-icon violet"><FileOutput/></span><div><strong>Download result</strong><small>Ready to share</small></div><Check className="step-check"/></div></div></section>

    <section className="value-section"><div className="section-heading centered"><div><div className="eyebrow muted">BUILT FOR EVERYDAY WORK</div><h2>Simple tools. Thoughtful details.</h2><p>A useful workspace should feel easy from the very first click.</p></div></div><div className="value-grid"><article><div className="value-icon coral"><Zap/></div><h3>Fast by design</h3><p>Clear interfaces and focused tools help you finish everyday tasks without unnecessary steps.</p></article><article><div className="value-icon green"><ShieldCheck/></div><h3>Privacy-minded</h3><p>We aim to process files locally in your browser whenever practical, reducing unnecessary uploads.</p></article><article><div className="value-icon violet"><Sparkles/></div><h3>One useful place</h3><p>PDF workflows, image utilities, calculators and productivity tools in one growing platform.</p></article></div></section>

    <section className="premium-section" id="premium"><div><div className="eyebrow">MORE ROOM TO GET THINGS DONE</div><h2>Useful tools for your<br/>everyday work.</h2><p>Start free. We plan to introduce optional premium features for larger files, batch processing and advanced workflows as the platform grows.</p><Link href="/pdf-tools" className="premium-button">Explore the tools <ArrowRight size={17}/></Link></div><div className="premium-illustration"><div className="premium-card"><div className="premium-card-top"><span>DOCUNEST WORKSPACE</span><Sparkles size={17}/></div><div className="premium-card-title">Everything<br/>in its place.</div><div className="premium-mini-row"><span><FileText/></span><span><FileImage/></span><span><Calculator/></span><span><Type/></span></div><div className="premium-progress"><i/></div></div><div className="premium-spark spark-a">✳</div><div className="premium-spark spark-b">✦</div></div></section>

    <footer className="footer"><div className="footer-main"><div className="footer-brand-col"><Link href="/" className="brand footer-brand"><span className="brand-mark"><Files size={23}/></span><span>Docu<span className="brand-accent">Nest</span></span></Link><p>Everyday document and productivity tools, brought together in one simple workspace.</p></div><div className="footer-col"><strong>PDF TOOLS</strong><Link href="/tools/merge-pdf">Merge PDF</Link><Link href="/tools/split-pdf">Split PDF</Link><Link href="/tools/compress-pdf">Compress PDF</Link><Link href="/pdf-tools">All PDF tools</Link></div><div className="footer-col"><strong>MORE TOOLS</strong><a href="#categories">Image tools</a><a href="#categories">Calculators</a><a href="#categories">Productivity</a><a href="#tools">All tools</a></div><div className="footer-col"><strong>COMPANY</strong><a href="#about">About us</a><a href="mailto:hello@example.com">Contact</a><a href="#privacy">Privacy</a><a href="#terms">Terms</a></div></div><div className="footer-bottom"><span>© 2026 DocuNest. All rights reserved.</span><span>Made to make everyday work simpler.</span></div></footer>
  </main>;
}
