export enum TestType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  AUDIO = 'AUDIO',
  VIDEO = 'VIDEO',
  MULTIMODAL = 'MULTIMODAL'
}

export interface LogEntry {
  timestamp: string;
  type: 'info' | 'success' | 'error';
  message: string;
}

export interface TestState {
  isLoading: boolean;
  result: any | null;
  logs: LogEntry[];
  error: string | null;
}