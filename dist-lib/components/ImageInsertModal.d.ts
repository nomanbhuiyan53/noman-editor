import React from 'react';
import type { DynamicImageAttributes, SampleImageAsset } from '../types';
interface ImageInsertModalProps {
    sampleGallery?: SampleImageAsset[];
    onClose: () => void;
    onUploadFile: (file: File) => Promise<string>;
    onInsert: (attrs: Partial<DynamicImageAttributes> & {
        src: string;
    }) => boolean | void;
}
export declare const ImageInsertModal: React.FC<ImageInsertModalProps>;
export {};
