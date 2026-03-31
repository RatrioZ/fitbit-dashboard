import { RawHeartRateEntry, ParsedHeartRateEntry, HeartRateStats } from '../types';

export function extractDateFromFilename(filename: string): string {
  const match = filename.match(/\d{4}-\d{2}-\d{2}/);
  if (match) return match[0];
  
  const usMatch = filename.match(/\d{2}-\d{2}-\d{4}/);
  if (usMatch) return usMatch[0];
  
  return 'Onbekende datum';
}

export function parseFitbitData(rawData: any[]): { records: ParsedHeartRateEntry[], stats: HeartRateStats } {
  if (!Array.isArray(rawData) || rawData.length === 0) {
    throw new Error('Ongeldige JSON: Array verwacht.');
  }

  const records: ParsedHeartRateEntry[] = [];
  let minBpm = Infinity;
  let maxBpm = -Infinity;
  let sumBpm = 0;
  let validCount = 0;

  for (const item of rawData as RawHeartRateEntry[]) {
    if (!item.dateTime || !item.value || typeof item.value.bpm !== 'number') {
      continue; // Skip invalid entries
    }

    const tString = item.dateTime;
    let tStamp = new Date().getTime();
    try {
      tStamp = new Date(tString).getTime();
    } catch (e) { /* ignore */ }

    const bpm = item.value.bpm;
    if (bpm < minBpm) minBpm = bpm;
    if (bpm > maxBpm) maxBpm = bpm;
    sumBpm += bpm;
    validCount++;

    records.push({
      time: tString,
      timestamp: tStamp,
      bpm,
      confidence: item.value.confidence || 0
    });
  }

  if (validCount === 0) {
    throw new Error('Geen geldige hartslagmetingen gevonden in dit bestand.');
  }

  return {
    records: records.sort((a, b) => a.timestamp - b.timestamp),
    stats: {
      recordCount: validCount,
      minBpm: minBpm === Infinity ? 0 : minBpm,
      maxBpm: maxBpm === -Infinity ? 0 : maxBpm,
      avgBpm: sumBpm / validCount
    }
  };
}