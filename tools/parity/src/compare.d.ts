import { PNG } from "pngjs";
export type FrameMetrics = {
    iou: number;
    colorDelta: number;
    centroidPx: number;
};
export type Thresholds = {
    status: string;
    iouMin: number;
    colorDeltaMax: number;
    centroidMaxPx: number;
};
export declare const thresholds: Thresholds;
export declare function compareFrames(a: PNG, b: PNG, bg: string): FrameMetrics;
/** Failure reasons for one frame; empty means pass. */
export declare function judge(m: FrameMetrics, t?: Thresholds): string[];
export declare const DEFAULT_BG = "#101014";
/** Rendered frames in a dir (`frame_NN.png`, by number); sheet.png, anim.gif and other files are not frames. */
export declare function frameFiles(dir: string): string[];
export declare function compareDirs(webDir: string, unityDir: string, bg?: string): {
    frames: FrameMetrics[];
    pass: boolean;
    failures: string[];
};
