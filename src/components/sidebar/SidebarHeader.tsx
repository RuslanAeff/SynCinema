import React from 'react';
import { Save, FolderOpen, AudioLines, Plus } from 'lucide-react';
import { useWorkspaceCopy } from '../../i18n/workspace';
import { Button } from '../Button';
import { useI18n } from '../../context/I18nContext';

interface SidebarHeaderProps {
    onSaveProject: () => void;
    onLoadProject: (file: File) => void;
    permissionsGranted: boolean;
    onRefreshDevices: () => Promise<void>;
    projectInputRef: React.RefObject<HTMLInputElement | null>;
}

export const SidebarHeader: React.FC<SidebarHeaderProps> = ({
    onSaveProject,
    onLoadProject,
    permissionsGranted,
    onRefreshDevices,
    projectInputRef,
}) => {
    const { t } = useI18n();
    const copy = useWorkspaceCopy();

    const handleProjectLoad = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) onLoadProject(file);
        if (projectInputRef.current) projectInputRef.current.value = '';
    };

    return (
        <div className="sidebar-project">
            <div className="sidebar-title"><span>{copy.workspace}</span><span className="version-label">v2.0.1</span></div>
            <div className="project-actions">
                <Button size="sm" variant="secondary" icon={<FolderOpen size={15} />} onClick={() => projectInputRef.current?.click()}>{t.sidebar.loadProject}</Button>
                <Button size="sm" variant="secondary" icon={<Save size={15} />} onClick={onSaveProject}>{t.sidebar.saveProject}</Button>
                <input type="file" accept=".sync,.json" className="hidden" ref={projectInputRef} onChange={handleProjectLoad} />
            </div>
            {!permissionsGranted && (
                <button className="device-permission" onClick={onRefreshDevices} title={t.sidebar.micPermission}>
                    <AudioLines size={16} /><span>{t.sidebar.grantPermission}</span><Plus size={14} className="ml-auto" aria-hidden="true" />
                </button>
            )}
        </div>
    );
};
