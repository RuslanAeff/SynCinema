import React, { useRef } from 'react';
import { ArrowUpRight, Upload, Link, Monitor, Headphones, Captions } from 'lucide-react';
import { Logo } from './Logo';
import { useWorkspaceCopy } from '../i18n/workspace';
import { useI18n } from '../context/I18nContext';

export function EmptyStage({ onVideoUpload, onUrlLoaderOpen }: {
  onVideoUpload: (file: File) => void;
  onUrlLoaderOpen: () => void;
}) {
  const copy = useWorkspaceCopy();
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="empty-stage">
      <div className="cinema-emblem" aria-hidden="true"><Logo size={80} /></div>
      <p className="stage-eyebrow">{copy.eyebrow}</p>
      <h2>{copy.title}<br /><span>{copy.titleAccent}</span></h2>
      <p className="stage-intro">{copy.intro}</p>
      <div className="stage-actions">
        <button className="studio-button studio-button-primary" onClick={() => inputRef.current?.click()}><Upload size={17} />{copy.openVideo}<ArrowUpRight size={16} /></button>
        <button className="studio-button stage-link-button" onClick={onUrlLoaderOpen}><Link size={16} />{t.sidebar.loadUrl}</button>
      </div>
      <input ref={inputRef} type="file" accept="video/*,.mkv" className="hidden" onChange={event => { const file = event.target.files?.[0]; if (file) onVideoUpload(file); event.target.value = ''; }} />
      <p className="stage-drop-hint">{copy.drop}</p>
      <div className="stage-capabilities" aria-hidden="true">
        <span><Monitor size={15} />{copy.media}</span><span><Headphones size={15} />{t.welcome.features.multiOutput}</span><span><Captions size={15} />{copy.subtitles}</span>
      </div>
    </div>
  );
}
