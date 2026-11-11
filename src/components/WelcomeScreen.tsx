import React, { useEffect, useRef } from 'react';
import { ArrowRight, Headphones, SlidersHorizontal, Monitor, AudioLines } from 'lucide-react';
import { Logo } from './Logo';
import { useI18n } from '../context/I18nContext';
import { useWorkspaceCopy } from '../i18n/workspace';

export const WelcomeScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
    const { t } = useI18n();
    const copy = useWorkspaceCopy();
    const startRef = useRef<HTMLButtonElement>(null);
    useEffect(() => { startRef.current?.focus(); }, []);
    const features = [
        { Icon: Monitor, title: t.welcome.features.multiTrackVideo, desc: t.welcome.features.multiTrackVideoDesc },
        { Icon: Headphones, title: t.welcome.features.multiOutput, desc: t.welcome.features.multiOutputDesc },
        { Icon: SlidersHorizontal, title: t.welcome.features.eq3Band, desc: t.welcome.features.eq3BandDesc },
        { Icon: AudioLines, title: t.welcome.features.realTimeSync, desc: t.welcome.features.realTimeSyncDesc },
    ];
    return (
        <div className="welcome-backdrop">
            <section className="welcome-dialog glass-panel" role="dialog" aria-modal="true" aria-labelledby="welcome-title" onKeyDown={event => { if (event.key === 'Tab') { event.preventDefault(); startRef.current?.focus(); } }}>
                <div className="welcome-brand"><Logo size={48} /><span>SynCinema</span></div>
                <p className="welcome-eyebrow">{t.app.subtitle}</p>
                <h2 id="welcome-title">{copy.welcome}</h2>
                <p className="welcome-intro">{copy.intro}</p>
                <div className="welcome-features">
                    {features.map(({ Icon, title, desc }) => <div key={title}><Icon size={20} /><h3>{title}</h3><p>{desc}</p></div>)}
                </div>
                <button ref={startRef} className="studio-button studio-button-primary" onClick={onComplete}>{t.welcome.getStarted}<ArrowRight size={17} /></button>
                <p className="welcome-credit">v3.0.0 <span>·</span> Ruslan Aliyev</p>
            </section>
        </div>
    );
};
