
export enum AppState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  VISUALIZING = 'VISUALIZING',
}

export interface WhiteboardStep {
  id?: string;
  type: 'draw' | 'write' | 'pan' | 'zoom' | 'color' | 'erase' | 'camera';
  description: string;
  svgPath?: string;
  text?: string;
  position?: { x: number; y: number };
  fontSize?: number;
  targetPosition?: { x: number; y: number };
  zoomLevel?: number;
  targetId?: string;
  color?: string;
  duration?: number;
}
