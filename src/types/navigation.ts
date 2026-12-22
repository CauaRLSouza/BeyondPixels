export type InterfaceMode = "normal" | "exploration" | "immersive";

export type NavigationDirection = -1 | 1;

export interface PageDefinition {
    id: number;
    title: string;
    module: string;
    description: string;
    mode: InterfaceMode;
}