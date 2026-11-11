import React, { useState, useRef, useEffect } from 'react';
import { Upload, Type, Palette, ChevronDown, MoveVertical, Square, Sparkles, Captions, RefreshCw, Baseline, CaseSensitive, RectangleHorizontal, Layers, Check } from 'lucide-react';
import { StudioSelect, StudioSwitch } from '../StudioControls';
import { useWorkspaceCopy } from '../../i18n/workspace';
import { useI18n } from '../../context/I18nContext';
import { SubtitleStyle } from '../../types';

interface SubtitleSettingsProps {
    hasSubtitles: boolean;
    subtitleOffset: number;
    onSubtitleOffsetChange: (offset: number) => void;
    subtitleStyle: SubtitleStyle;
    onSubtitleStyleChange: (style: SubtitleStyle) => void;
    subtitleInputRef: React.RefObject<HTMLInputElement | null>;
    handleSubtitleLoad: (e: React.ChangeEvent<HTMLInputElement>) => void;
    /** Opens the Subtitle Studio; absent when the feature is not wired up. */
    onGenerateSubtitles?: () => void;
}

const SubtitleSettingsComponent: React.FC<SubtitleSettingsProps> = ({
    hasSubtitles,
    subtitleOffset,
    onSubtitleOffsetChange,
    subtitleStyle,
    onSubtitleStyleChange,
    subtitleInputRef,
    handleSubtitleLoad,
    onGenerateSubtitles,
}) => {
    const { t } = useI18n();
    const s = useWorkspaceCopy().style;
    const [isSettingsCollapsed, setIsSettingsCollapsed] = useState(false);
    const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
    const colorPickerRef = useRef<HTMLDivElement>(null);

    const safeStyle = subtitleStyle || {
        color: '#ffffff',
        backgroundColor: 'rgba(0, 0, 0, 0)',
        fontSize: 'medium',
        textShadow: true,
    };

    // Pixel size each preset maps to — picking a preset jumps the precise slider here
    const PRESET_PX: Record<string, number> = { small: 20, medium: 28, large: 38, xlarge: 52 };
    const currentPx = safeStyle.fontSizePx ?? PRESET_PX[safeStyle.fontSize] ?? 28;

    const [localColor, setLocalColor] = useState(safeStyle.color);

    useEffect(() => {
        setLocalColor(safeStyle.color);
    }, [safeStyle.color]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (colorPickerRef.current && !colorPickerRef.current.contains(event.target as Node)) {
                setIsColorPickerOpen(false);
            }
        };
        if (isColorPickerOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isColorPickerOpen]);

    const PRESET_COLORS = [
        '#ffffff', '#cccccc', '#ffeb3b', '#ff9800',
        '#00e676', '#00e5ff', '#2979ff', '#d500f9',
        '#ff1744', '#000000'
    ];

    return (
        <div className="subtitle-settings">
            <div className="subtitle-settings-head">
                <button
                    type="button"
                    onClick={() => { if (hasSubtitles) setIsSettingsCollapsed(!isSettingsCollapsed); }}
                    aria-expanded={hasSubtitles ? !isSettingsCollapsed : undefined}
                    disabled={!hasSubtitles}
                    className="subtitle-settings-toggle"
                >
                    <Captions size={15} aria-hidden="true" />
                    <span>{t.sidebar.subtitles}</span>
                    <span className="audio-count">.srt</span>
                    {hasSubtitles && <ChevronDown size={14} className={isSettingsCollapsed ? '-rotate-90' : ''} aria-hidden="true" />}
                </button>
                {!hasSubtitles ? (
                    <div className="subtitle-settings-actions">
                        {onGenerateSubtitles && (
                            <button type="button" onClick={onGenerateSubtitles} className="text-action" title={t.subtitleStudio?.title ?? 'Subtitle Studio'}>
                                <Sparkles size={14} /> {t.subtitleStudio?.generate ?? 'Generate'}
                            </button>
                        )}
                        <button type="button" onClick={() => subtitleInputRef.current?.click()} className="text-action">
                            <Upload size={14} /> {t.sidebar.load}
                        </button>
                    </div>
                ) : (
                    <div className="subtitle-settings-actions">
                        <label className="offset-field">
                            <span>{s.offset}</span>
                            <input
                                type="number"
                                step="0.1"
                                value={subtitleOffset}
                                onChange={(e) => onSubtitleOffsetChange(parseFloat(e.target.value) || 0)}
                                aria-label={t.sidebar.offset}
                            />
                            <em>s</em>
                        </label>
                        <button type="button" onClick={() => subtitleInputRef.current?.click()} className="text-action" title={s.replace}>
                            <RefreshCw size={14} /><span className="sr-only">{s.replace}</span>
                        </button>
                    </div>
                )}
            </div>

            {hasSubtitles && (
                <div className={`subtitle-style-wrap ${isSettingsCollapsed ? 'is-collapsed' : ''}`}>
                    <div className="style-list">
                        <div className="style-row">
                            <span className="style-label"><Type size={14} /> {s.size}</span>
                            <StudioSelect
                                value={safeStyle.fontSize}
                                aria-label={s.size}
                                onChange={(e) => {
                                    const preset = e.target.value as SubtitleStyle['fontSize'];
                                    // Jump the precise slider to the preset's pixel size
                                    onSubtitleStyleChange({ ...safeStyle, fontSize: preset, fontSizePx: PRESET_PX[preset] });
                                }}
                            >
                                <option value="small">{s.sizes.small}</option>
                                <option value="medium">{s.sizes.medium}</option>
                                <option value="large">{s.sizes.large}</option>
                                <option value="xlarge">{s.sizes.xlarge}</option>
                            </StudioSelect>
                        </div>

                        {/* Precise Font Size (px) — fine-tunes beyond the preset above */}
                        <div className="style-row style-row-range">
                            <span className="style-label"><Baseline size={14} /> {s.fontSize}</span>
                            <input
                                type="range"
                                min={14}
                                max={80}
                                step={1}
                                value={currentPx}
                                onChange={(e) => onSubtitleStyleChange({ ...safeStyle, fontSizePx: parseInt(e.target.value) })}
                                aria-label={s.fontSize}
                            />
                            <span className="style-value">{currentPx}px</span>
                        </div>

                        <div className="style-row">
                            <span className="style-label"><CaseSensitive size={14} /> {s.font}</span>
                            <StudioSelect
                                value={safeStyle.fontFamily ?? 'system-ui, sans-serif'}
                                aria-label={s.font}
                                onChange={(e) => onSubtitleStyleChange({ ...safeStyle, fontFamily: e.target.value })}
                            >
                                <option value="system-ui, sans-serif">{s.fontDefault}</option>
                                <option value="'Arial', Helvetica, sans-serif">Arial</option>
                                <option value="'Georgia', serif">Georgia</option>
                                <option value="'Verdana', sans-serif">Verdana</option>
                                <option value="'Trebuchet MS', sans-serif">Trebuchet</option>
                                <option value="'Courier New', monospace">Monospace</option>
                            </StudioSelect>
                        </div>

                        <div className="style-row">
                            <span className="style-label"><Palette size={14} /> {s.text}</span>
                            <div className="relative" ref={colorPickerRef}>
                                <button
                                    type="button"
                                    onClick={() => setIsColorPickerOpen(!isColorPickerOpen)}
                                    aria-label={s.text}
                                    aria-expanded={isColorPickerOpen}
                                    className="color-trigger"
                                >
                                    <span style={{ backgroundColor: safeStyle.color }} />
                                    <code>{safeStyle.color.toUpperCase()}</code>
                                    <ChevronDown size={14} aria-hidden="true" />
                                </button>
                                {isColorPickerOpen && (
                                    <div className="color-popover">
                                        <div className="color-popover-title">{t.sidebar.presetColors}</div>
                                        <div className="grid grid-cols-5 gap-2">
                                            {PRESET_COLORS.map(c => (
                                                <button
                                                    key={c}
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        setLocalColor(c);
                                                        onSubtitleStyleChange({ ...safeStyle, color: c });
                                                        setIsColorPickerOpen(false);
                                                    }}
                                                    className="color-swatch"
                                                    aria-pressed={safeStyle.color === c}
                                                    style={{ backgroundColor: c }}
                                                    title={c}
                                                    aria-label={c}
                                                >
                                                    {safeStyle.color === c && <Check size={13} strokeWidth={3} aria-hidden="true" />}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="color-popover-custom">
                                            <label className="hex-field">
                                                <span>{t.sidebar.hexCode}</span>
                                                <input
                                                    type="text"
                                                    value={localColor}
                                                    onChange={(e) => setLocalColor(e.target.value)}
                                                    placeholder="#ffffff"
                                                />
                                            </label>
                                            <label className="native-color">
                                                <span className="native-color-chip" style={{ backgroundColor: localColor.length === 7 ? localColor : '#ffffff' }} />
                                                <span>{s.moreColors}</span>
                                                <input
                                                    type="color"
                                                    value={localColor.length === 7 ? localColor : '#ffffff'}
                                                    onChange={(e) => setLocalColor(e.target.value)}
                                                    onInput={(e) => setLocalColor((e.target as HTMLInputElement).value)}
                                                />
                                            </label>

                                            {/* Apply Button */}
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    let finalColor = localColor.trim();
                                                    if (!finalColor.startsWith('#')) {
                                                        finalColor = '#' + finalColor;
                                                    }
                                                    if (/^#[0-9A-Fa-f]{3,6}$/i.test(finalColor)) {
                                                        if (finalColor.length === 4) {
                                                            finalColor = '#' + finalColor[1] + finalColor[1] + finalColor[2] + finalColor[2] + finalColor[3] + finalColor[3];
                                                        }
                                                        onSubtitleStyleChange({ ...safeStyle, color: finalColor });
                                                        setIsColorPickerOpen(false);
                                                    } else {
                                                        setLocalColor(safeStyle.color); // Revert on invalid
                                                    }
                                                }}
                                                className="studio-button studio-button-primary w-full"
                                            >
                                                {t.sidebar.applyColors}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="style-row">
                            <span className="style-label"><RectangleHorizontal size={14} /> {s.backdrop}</span>
                            <StudioSelect
                                value={safeStyle.backgroundColor}
                                aria-label={s.backdrop}
                                onChange={(e) => onSubtitleStyleChange({ ...safeStyle, backgroundColor: e.target.value })}
                            >
                                <option value="rgba(0, 0, 0, 0)">{s.backdrops.none}</option>
                                <option value="rgba(0, 0, 0, 0.5)">{s.backdrops.dark}</option>
                                <option value="rgba(0, 0, 0, 0.8)">{s.backdrops.darker}</option>
                            </StudioSelect>
                        </div>

                        <div className="style-row style-row-pair">
                            <div>
                                <span className="style-label"><Layers size={14} /> {s.shadow}</span>
                                <StudioSwitch checked={safeStyle.textShadow} label={s.shadow} onChange={(next) => onSubtitleStyleChange({ ...safeStyle, textShadow: next })} />
                            </div>
                            <div>
                                <span className="style-label"><Square size={14} /> {s.outline}</span>
                                <StudioSwitch checked={safeStyle.outline ?? false} label={s.outline} onChange={(next) => onSubtitleStyleChange({ ...safeStyle, outline: next })} />
                            </div>
                        </div>

                        {/* Vertical Position */}
                        <div className="style-row style-row-range">
                            <span className="style-label"><MoveVertical size={14} /> {s.height}</span>
                            <input
                                type="range"
                                min={0}
                                max={45}
                                step={1}
                                value={safeStyle.position ?? 8}
                                onChange={(e) => onSubtitleStyleChange({ ...safeStyle, position: parseInt(e.target.value) })}
                                aria-label={s.height}
                            />
                            <span className="style-value">{safeStyle.position ?? 8}%</span>
                        </div>
                    </div>
                </div>
            )}

            <input type="file" accept=".srt" className="hidden" ref={subtitleInputRef} onChange={handleSubtitleLoad} />
        </div>
    );
};

// Memoized: all props from Sidebar are referentially stable, so this section
// skips re-rendering on playback ticks that only move `currentTime`.
export const SubtitleSettings = React.memo(SubtitleSettingsComponent);
