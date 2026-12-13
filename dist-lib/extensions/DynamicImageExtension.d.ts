import { Node } from '@tiptap/core';
import type { DynamicImageAttributes } from '../types';
export interface DynamicImageOptions {
    onImageUpload?: (file: File) => Promise<string>;
    onNotify?: (message: string, tone?: 'info' | 'success' | 'error') => void;
}
declare module '@tiptap/core' {
    interface Commands<ReturnType> {
        dynamicImage: {
            insertDynamicImage: (attrs: Partial<DynamicImageAttributes> & {
                src: string;
            }) => ReturnType;
        };
    }
}
export declare const DynamicImageExtension: Node<DynamicImageOptions, any>;
