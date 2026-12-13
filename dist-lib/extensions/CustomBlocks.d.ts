import { Extension, Node } from '@tiptap/core';
import type { CalloutVariant } from '../types';
declare module '@tiptap/core' {
    interface Commands<ReturnType> {
        callout: {
            setCallout: (variant?: CalloutVariant) => ReturnType;
            toggleCallout: (variant?: CalloutVariant) => ReturnType;
        };
        toggleBlock: {
            insertToggleBlock: (title?: string) => ReturnType;
        };
        videoEmbed: {
            insertVideoEmbed: (url: string) => ReturnType;
        };
        pageBreak: {
            insertPageBreak: () => ReturnType;
        };
        indent: {
            indent: () => ReturnType;
            outdent: () => ReturnType;
        };
        searchAndReplace: {
            setSearchTerm: (searchTerm: string) => ReturnType;
            setReplaceTerm: (replaceTerm: string) => ReturnType;
            setCaseSensitive: (caseSensitive: boolean) => ReturnType;
            nextSearchResult: () => ReturnType;
            prevSearchResult: () => ReturnType;
            replaceCurrent: () => ReturnType;
            replaceAll: () => ReturnType;
            clearSearch: () => ReturnType;
        };
    }
}
export declare const CalloutNode: Node<any, any>;
export declare const ToggleBlockNode: Node<any, any>;
export declare const VideoEmbedNode: Node<any, any>;
export declare const PageBreakNode: Node<any, any>;
export declare const IndentExtension: Extension<any, any>;
export declare const TableCellExtended: Node<import("@tiptap/extension-table").TableCellOptions, any>;
export declare const TableHeaderExtended: Node<import("@tiptap/extension-table").TableHeaderOptions, any>;
export interface SearchResultRange {
    from: number;
    to: number;
}
export interface SearchStorage {
    searchTerm: string;
    replaceTerm: string;
    caseSensitive: boolean;
    results: SearchResultRange[];
    currentIndex: number;
}
export declare const SearchAndReplaceExtension: Extension<Record<string, never>, SearchStorage>;
