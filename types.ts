
export interface User {
  id: string;
  name: string;
  role: 'student' | 'admin';
  token: string;
}

export interface GraphNode {
  id: string;
  group: number;
  label: string;
  status: 'locked' | 'available' | 'completed';
}

export interface GraphLink {
  source: string;
  target: string;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  sources?: { title: string; url: string }[];
}

export interface TelemetryEvent {
  timestamp: number;
  type: 'paste' | 'keystroke_batch' | 'focus';
  data?: any;
}

export interface DraftSnapshot {
  timestamp: number;
  content: string;
  telemetryEvents: TelemetryEvent[];
}

export interface StudentAnalytics {
  id: string;
  name: string;
  progress: number; // 0-100
  effortLevel: 'Alto' | 'Medio' | 'Bajo';
  lastActive: string;
  riskScore: number; // 0-100, calculated by AI based on interactions
}

export interface ContextUploadPayload {
  topic: string;
  content: string;
  sourceType: 'text' | 'url';
}
