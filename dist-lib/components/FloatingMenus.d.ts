import React from 'react';
import type { Editor } from '@tiptap/react';
interface SelectionBubbleMenuProps {
    editor: Editor;
    containerRef: React.RefObject<HTMLDivElement | null>;
}
export declare const SelectionBubbleMenu: React.FC<SelectionBubbleMenuProps>;
export declare const TableContextBar: React.FC<{
    editor: Editor;
}>;
interface SlashCommandMenuProps {
    editor: Editor;
    containerRef: React.RefObject<HTMLDivElement | null>;
    enabled: boolean;
    onOpenImageModal: () => void;
}
export declare const SlashCommandMenu: React.FC<SlashCommandMenuProps>;
export {};
