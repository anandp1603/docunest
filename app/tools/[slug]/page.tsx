import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, FileText, ShieldCheck, UploadCloud } from 'lucide-react';
import { tools } from '@/lib/tools';

export function generateStaticParams() { return tools.map(tool => ({ slug: tool.slug })); }

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = tools.find(t => t.slug === slug);
  if (!tool) notFound();
  const isPlanned = tool.status === 'planned';
  return <main className="tool-page"><header className="site-header"><div className="header-inner"><Link href="/" className="brand"><span className="brand-mark"><FileText size={23}/></span><span>Docu<span className="brand-accent">Nest</span></span></Link><Link href="/" className="login-link">Back to home</Link></div></header><div className="tool-page-content"><Link href="/" className="back-link"><ArrowLeft size={16}/> All tools</Link><div className="tool-page-kicker">{tool.category.toUpperCase()}</div><h1>{tool.name}</h1><p className="tool-page-description">{tool.description}</p><div className="upload-panel"><div className="upload-icon"><UploadCloud size={34}/></div><h2>{isPlanned ? 'This tool is on our roadmap' : 'Your tool workspace'}</h2><p>{isPlanned ? 'We are planning this feature. The homepage and tool directory are ready, and this tool will be activated in a future development stage.' : 'This page is the starting point for the tool interface. File processing will be connected in the next implementation stage.'}</p><button className="upload-button" disabled><UploadCloud size={17}/> {isPlanned ? 'Coming soon' : 'File processing not connected yet'}</button><small><ShieldCheck size={14}/> Privacy-conscious processing is part of our design goal.</small></div><div className="tool-note"><strong>Development note</strong><p>This is a navigable prototype page, not yet a production file-processing service. Do not upload sensitive documents to this prototype.</p></div></div></main>;
}
