// 추출된 원본 데이터
export interface ExtractedData {
  url: string;
  html: string;
  css: string;
  timestamp: string;
}

// 최적화된 데이터
export interface OptimizedData {
  url: string;
  html: string;
  css: string;
  timestamp: string;
}

// CSS 토큰
export interface CSSToken {
  name: string;
  value: string;
  type: 'color' | 'spacing' | 'typography' | 'other';
}

// XML 빌드에 필요한 데이터
export interface XMLData {
  url: string;
  timestamp: string;
  html: string;
  css: string;
  tokens: CSSToken[];
}
