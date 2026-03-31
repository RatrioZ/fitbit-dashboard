export interface RawHeartRateEntry {
  dateTime: string;
  value: {
    bpm: number;
    confidence: number;
  };
}

export interface ParsedHeartRateEntry {
  time: string;
  timestamp: number;
  bpm: number;
  confidence: number;
}

export interface HeartRateStats {
  recordCount: number;
  minBpm: number;
  maxBpm: number;
  avgBpm: number;
}

export interface UploadedHeartRateFile {
  id: string;
  originalFileName: string;
  fileDate: string;
  uploadTime: number;
  records: ParsedHeartRateEntry[];
  stats: HeartRateStats;
}