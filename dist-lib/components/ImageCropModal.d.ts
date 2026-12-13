import React from 'react';
interface ImageCropModalProps {
    src: string;
    onClose: () => void;
    onApply: (file: File) => Promise<void> | void;
}
export declare const ImageCropModal: React.FC<ImageCropModalProps>;
export {};
