import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';
import { tools } from '@/lib/tools';
export default function PdfToolsPage() {
  const pdfTools = tools.filter(t => t.category.includes('PDF') || t.name.includes('PDF'));
  return <main className="directory-page"><header className="site-header"><div className="header-inner"><Link href="/" className="brand"><span className="brand-mark"><FileText size={23}/></span><span>Docu<span className="brand-accent">Nest</span></span></Link><Link href="/" className="login-link">Home</Link></div></header><div className="directory-content"><Link href="/" className="back-link"><ArrowLeft size={16}/> Home</Link><div className="eyebrow muted">DOCUMENT WORKSPACE</div><h1>All PDF tools</h1><p>Explore our growing collection of PDF utilities.</p><div className="directory-grid">{pdfTools.map(t=><Link key={t.slug} href={`/tools/${t.slug}`} className="directory-item"><strong>{t.name}</strong><span>{t.description}</span></Link>)}</div></div></main>;
}
