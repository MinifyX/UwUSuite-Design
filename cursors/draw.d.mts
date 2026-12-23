export declare const GRID: number;
/** Pictures of one round of the logo. */
export declare const TURN: number;
export declare const RAINBOW: string[];
export declare const CURSORS: Record<string, { label: string; spot: [number, number] }>;
export declare function isAnimated(name: string): boolean;
/** Where a pointer points at in an image of `size` pixels. */
export declare function hotspot(name: string, size: number): [number, number];
/** `size` × `size` pixels RGBA, not premultiplied. */
export declare function drawCursor(name: string, size: number, step?: number): Uint8ClampedArray<ArrayBuffer>;
