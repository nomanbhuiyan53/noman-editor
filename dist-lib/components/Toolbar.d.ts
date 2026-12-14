import React from 'react';
import type { Editor } from '@tiptap/react';
import type { EnabledToolsConfig, ToolbarMode } from '../types';
interface ToolbarProps {
    editor: Editor;
    mode: ToolbarMode;
    tools: EnabledToolsConfig;
    isFullscreen: boolean;
    showFindReplace: boolean;
    stickyToolbar?: boolean;
    stickyTopOffset?: string;
    onToggleFullscreen: () => void;
    onToggleFindReplace: () => void;
    onOpenImageModal: () => void;
    onNotify?: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}
export declare const Toolbar: React.FC<ToolbarProps>;
export {};
