import { useState, type FormEvent } from 'react';
import { Arrow } from './Graphics';
import { PageIntro } from './Layout';
import { Modal } from './RecordDialog';
import { site } from '../data';

const interests = [
  { name: 'Materials & equipment', description: 'Useful workshop materials, shared tools, and equipment give our student projects room to grow.' },
  { name: 'Mentorship', description: 'Share your experience in design, documentation, software, or working as an engineering team.' },
  { name: 'Partnership', description: 'Help support a season of student-led work. We welcome conversations with education and industry partners.' },
  { name: 'General enquiry', description: 'Ask about joining, visiting a workshop, an upcoming event, or something else entirely.' },
];

export function SupportPage() {
  const [interest,setInterest] = useState('General enquiry');
  const [name,setName] = useState('');
  const [email,setEmail] = useState('');
  const [message,setMessage] = useState('');
  const [showDraft,setShowDraft] = useState(false);
  const [copied,setCopied] = useState(false);
  const [copyError,setCopyError] = useState(false);
  const subject = `${interest} — ${name.trim()}`;
  const body = `Hello Untitled Rocketry,\n\n${message.trim()}\n\n${name.trim()}\n${email.trim()}`;
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (!name.trim() || !message.trim()) { const field = event.currentTarget.elements.namedItem(!name.trim() ? 'name' : 'message') as HTMLInputElement | HTMLTextAreaElement; field.setCustomValidity('Please enter more than whitespace.'); field.reportValidity(); return; } setCopied(false); setCopyError(false); setShowDraft(true); }
  async function copyDraft() { try { await navigator.clipboard.writeText(`To: ${site.email}\nSubject: ${subject}\n\n${body}`); setCopied(true); setCopyError(false); } catch { setCopyError(true); } }
  return <div className="wrap collection-page support-page"><PageIntro number="05" title="Support the team" description={`Independent work takes a community. Untitled Rocketry is a student team of ${site.parentOrganization.name} — a few practical ways to help keep us building.`} />
    <div className="support-layout"><div className="support-options"><h2 className="eyebrow"><span className="section-dash" />Ways to contribute</h2><div className="support-option-list" role="group" aria-label="Choose an enquiry topic">{interests.map((item,i) => <button type="button" key={item.name} className={`support-option ${interest === item.name ? 'chosen' : ''}`} aria-pressed={interest === item.name} onClick={() => setInterest(item.name)}><span className="option-number">0{i+1}</span><span><strong>{item.name}</strong><span>{item.description}</span></span><span className="selection-indicator" aria-hidden="true" /></button>)}</div><p className="direct-email">Or write to us directly:<br /><a href={`mailto:${site.email}`}>{site.email} <Arrow diagonal /></a></p><p className="support-parent">Untitled Rocketry is a student team of <a href={site.parentOrganization.url} target="_blank" rel="noopener noreferrer">{site.parentOrganization.name} <Arrow diagonal /></a>.</p></div>
    <form className="contact-form" onSubmit={submit}><div className="eyebrow"><span className="solid-square" />Contact / UR</div><h2>Start a conversation.</h2><label className="form-field">Enquiry topic<select aria-label="Enquiry topic" name="topic" value={interest} onChange={e => setInterest(e.target.value)}>{interests.map(i => <option key={i.name}>{i.name}</option>)}</select></label><div className="form-pair"><label className="form-field">Your name<input name="name" autoComplete="name" required maxLength={90} value={name} onChange={e => { e.target.setCustomValidity(''); setName(e.target.value); }} placeholder="Name" /></label><label className="form-field">Email address<input type="email" name="email" required maxLength={200} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label></div><label className="form-field">Message<textarea name="message" required rows={5} maxLength={1800} value={message} onChange={e => { e.target.setCustomValidity(''); setMessage(e.target.value); }} placeholder="What do you have in mind?" /></label><button type="submit" className="button button-dark">Prepare email draft <Arrow /></button><p className="form-note">Review your draft, then send it from your email app. Nothing is sent automatically.</p></form></div>
    {showDraft && <Modal onClose={() => setShowDraft(false)} labelledBy="draft-title"><div className="dialog-content"><p className="eyebrow">Correspondence / Draft</p><h2 id="draft-title">Ready to send.</h2><p className="record-subtitle">Review your message below. It hasn’t been sent yet.</p><dl className="draft-headers"><div><dt>To</dt><dd>{site.email}</dd></div><div><dt>Subject</dt><dd>{subject}</dd></div></dl><pre className="draft-body" tabIndex={0}>{body}</pre><div className="draft-actions"><a className="button button-dark" href={mailto}>Open email app <Arrow diagonal /></a><button type="button" className="text-link" onClick={copyDraft}>{copied ? 'Draft copied ✓' : 'Copy draft'}</button></div><p className="form-note" role="status">{copyError ? 'Clipboard access is unavailable. Select and copy the message above.' : copied ? 'The recipient, subject, and message have been copied.' : 'No email app configured? Copy the draft into your preferred email service.'}</p><button type="button" className="plain-link" onClick={() => setShowDraft(false)}>← Edit message</button></div></Modal>}
  </div>;
}
