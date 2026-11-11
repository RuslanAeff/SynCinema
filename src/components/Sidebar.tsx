/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  SynCinema - Sidebar Component
 *  @author Ruslan Aliyev
 *  Control panel for audio tracks, project management, and settings
 * ═══════════════════════════════════════════════════════════════════════════
 */

import React, { useRef, useCallback, useState } from 'react';
import { Film, Headphones, Captions, ArrowUpRight } from 'lucide-react';
import { useWorkspaceCopy } from '../i18n/workspace';
import { SidebarHeader } from './sidebar/SidebarHeader';
import { VideoSettings } from './sidebar/VideoSettings';
import { SubtitleSettings } from './sidebar/SubtitleSettings';
import { MarkerSection } from './sidebar/MarkerSection';
import { AudioSection } from './sidebar/AudioSection';
import { MasterVolume } from './sidebar/MasterVolume';
import { LanguageSelector } from './LanguageSelector';
import { AudioTrack, AudioDevice, SubtitleStyle } from '../types';
import { useI18n } from '../context/I18nContext';

interface SidebarProps {
    videoFile: File | null;
    audioTracks: AudioTrack[];
    audioDevices: AudioDevice[];
    permissionsGranted: boolean;
    videoCurrentTime: number;
    isVideoPlaying: boolean;
    onRefreshDevices: () => Promise<void>;
    onVideoUpload: (file: File) => void;
    onAudioUpload: (files: FileList | null) => void;
    onTrackUpdate: (id: string, updates: Partial<AudioTrack>) => void;
    onTrackDelete: (id: string) => void;
    onSaveProject: () => void;
    onLoadProject: (file: File) => void;
    onSubtitleUpload: (file: File) => void;
    subtitleOffset: number;
    onSubtitleOffsetChange: (offset: number) => void;
    subtitleStyle: SubtitleStyle;
    onSubtitleStyleChange: (style: SubtitleStyle) => void;
    hasSubtitles: boolean;
    masterVolume: number;
    onMasterVolumeChange: (volume: number) => void;
    theme: 'dark' | 'light';
    accentTheme: 'green' | 'purple';
    onThemeToggle: () => void;
    onAccentThemeToggle: () => void;
    videoVolume: number;
    videoMuted: boolean;
    onVideoVolumeChange: (volume: number) => void;
    onVideoMutedChange: (muted: boolean) => void;
    markers: { id: string; time: number; label: string }[];
    onAddMarker: () => void;
    onDeleteMarker: (id: string) => void;
    onSeekToMarker: (time: number) => void;
    videoDeviceId: string;
    onVideoDeviceChange: (deviceId: string) => void;
    isHelpOpen: boolean;
    onHelpOpen: () => void;
    onHelpClose: () => void;
    onUrlLoaderOpen: () => void;
    onAudioUrlLoad: (url: string, filename: string) => void;
    onStatisticsOpen: () => void;
    /** Opens the Subtitle Studio from the subtitle section. */
    onSubtitleStudioOpen?: () => void;
    onTrackEvent?: (event: string) => void;
    onShareSync?: (trackId: string, offset: number) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
    videoFile,
    audioTracks,
    audioDevices,
    permissionsGranted,
    videoCurrentTime,
    isVideoPlaying,
    onRefreshDevices,
    onVideoUpload,
    onAudioUpload,
    onTrackUpdate,
    onTrackDelete,
    onSaveProject,
    onLoadProject,
    onSubtitleUpload,
    subtitleOffset,
    onSubtitleOffsetChange,
    subtitleStyle,
    onSubtitleStyleChange,
    hasSubtitles,
    masterVolume,
    onMasterVolumeChange,
    videoVolume,
    videoMuted,
    onVideoVolumeChange,
    onVideoMutedChange,
    markers,
    onAddMarker,
    onDeleteMarker,
    onSeekToMarker,
    videoDeviceId,
    onVideoDeviceChange,
    onUrlLoaderOpen,
    onAudioUrlLoad,
    onSubtitleStudioOpen,
    onTrackEvent,
    onShareSync,
}) => {
    const { t } = useI18n();
    const copy = useWorkspaceCopy();
    const [activeTab, setActiveTab] = useState<'media' | 'audio' | 'subtitles'>('media');
    const tabs = [
        { id: 'media' as const, label: copy.media, icon: Film },
        { id: 'audio' as const, label: copy.audio, icon: Headphones },
        { id: 'subtitles' as const, label: copy.subtitles, icon: Captions },
    ];
    const fileInputRef = useRef<HTMLInputElement>(null);
    const audioInputRef = useRef<HTMLInputElement>(null);
    const projectInputRef = useRef<HTMLInputElement>(null);
    const subtitleInputRef = useRef<HTMLInputElement>(null);
    const videoDeviceDropdownRef = useRef<HTMLDivElement>(null);

    // Kept referentially stable so the memoized sections below actually skip
    // re-rendering on playback ticks.
    const handleVideoChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) onVideoUpload(file);
    }, [onVideoUpload]);

    const handleAudioChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        onAudioUpload(e.target.files);
        if (audioInputRef.current) audioInputRef.current.value = '';
    }, [onAudioUpload]);

    const handleSubtitleLoad = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) onSubtitleUpload(file);
        if (subtitleInputRef.current) subtitleInputRef.current.value = '';
    }, [onSubtitleUpload]);

    return (
        <div data-tour="sidebar" className="studio-sidebar">
            <SidebarHeader
                onSaveProject={onSaveProject}
                onLoadProject={onLoadProject}
                permissionsGranted={permissionsGranted}
                onRefreshDevices={onRefreshDevices}
                projectInputRef={projectInputRef}
            />

            <div className="sidebar-tabs" role="tablist" aria-label={copy.workspace}>
                {tabs.map(({ id, label, icon: Icon }, index) => (
                    <button key={id} id={`tab-${id}`} role="tab" aria-selected={activeTab === id} aria-controls={`panel-${id}`} tabIndex={activeTab === id ? 0 : -1}
                        onClick={() => setActiveTab(id)}
                        onKeyDown={event => {
                            const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
                            if (next >= 0) { event.preventDefault(); setActiveTab(tabs[next].id); document.getElementById(`tab-${tabs[next].id}`)?.focus(); }
                        }}><Icon size={16} />{label}{id === 'audio' && audioTracks.length > 0 && <span>{audioTracks.length}</span>}</button>
                ))}
            </div>
            <div className="sidebar-content">
                <section role="tabpanel" id="panel-media" aria-labelledby="tab-media" hidden={activeTab !== 'media'}>
                    <p className="panel-description">{copy.mediaHint}</p>
                    <VideoSettings
                        videoFile={videoFile}
                        audioDevices={audioDevices}
                        videoVolume={videoVolume}
                        videoMuted={videoMuted}
                        onVideoVolumeChange={onVideoVolumeChange}
                        onVideoMutedChange={onVideoMutedChange}
                        videoDeviceId={videoDeviceId}
                        onVideoDeviceChange={onVideoDeviceChange}
                        onUrlLoaderOpen={onUrlLoaderOpen}
                        fileInputRef={fileInputRef}
                        videoDeviceDropdownRef={videoDeviceDropdownRef}
                        handleVideoChange={handleVideoChange}
                    />

                <MarkerSection
                    videoFile={videoFile}
                    markers={markers}
                    onAddMarker={onAddMarker}
                    onDeleteMarker={onDeleteMarker}
                    onSeekToMarker={onSeekToMarker}
                />

                    <button className="routing-card" onClick={() => setActiveTab('audio')}>
                        <span className="routing-icon"><Headphones size={20} /></span>
                        <strong>{t.sidebar.audioTracks}<ArrowUpRight size={16} /></strong>
                        <span>{copy.routeHint}</span>
                        <span className="routing-count">{audioTracks.length.toString().padStart(2, '0')}</span>
                    </button>
                </section>
                <section role="tabpanel" id="panel-subtitles" aria-labelledby="tab-subtitles" hidden={activeTab !== 'subtitles'}>
                    <p className="panel-description">{copy.subtitleHint}</p>
                    <div className="subtitle-panel">
                    <SubtitleSettings
                        hasSubtitles={hasSubtitles}
                        subtitleOffset={subtitleOffset}
                        onSubtitleOffsetChange={onSubtitleOffsetChange}
                        subtitleStyle={subtitleStyle}
                        onSubtitleStyleChange={onSubtitleStyleChange}
                        subtitleInputRef={subtitleInputRef}
                        handleSubtitleLoad={handleSubtitleLoad}
                        onGenerateSubtitles={onSubtitleStudioOpen}
                    />
                    {!hasSubtitles && <div className="panel-empty"><Captions size={32} /><p>{copy.subtitleEmpty}</p></div>}
                    </div>
                </section>
                <section role="tabpanel" id="panel-audio" aria-labelledby="tab-audio" hidden={activeTab !== 'audio'}>
                    <p className="panel-description">{copy.audioHint}</p>

                <AudioSection
                    audioTracks={audioTracks}
                    audioDevices={audioDevices}
                    videoCurrentTime={videoCurrentTime}
                    isVideoPlaying={isVideoPlaying}
                    masterVolume={masterVolume}
                    onTrackUpdate={onTrackUpdate}
                    onTrackDelete={onTrackDelete}
                    onAudioUrlLoad={onAudioUrlLoad}
                    audioInputRef={audioInputRef}
                    handleAudioChange={handleAudioChange}
                    onTrackEvent={onTrackEvent}
                    onShareSync={onShareSync}
                >
                    <MasterVolume
                        masterVolume={masterVolume}
                        onMasterVolumeChange={onMasterVolumeChange}
                    />
                </AudioSection>
                </section>
            </div>

            <footer className="sidebar-footer">
                <LanguageSelector />
                <span>© 2026 <strong>Ruslan Aliyev</strong></span>
            </footer>
        </div>
    );
};
