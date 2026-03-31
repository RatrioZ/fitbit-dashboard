'use client';

import { useState, useCallback } from 'react';
import { extractDateFromFilename, parseFitbitData } from '../lib/parser';
import { saveFileToStorage } from '../lib/storage';
import { UploadedHeartRateFile } from '../types';

export default function UploadZone({ onUploadComplete }: { onUploadComplete: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      setError('Upload alleen een .json bestand a.u.b.');
      return;
    }

    setLoading(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        const dateFromFilename = extractDateFromFilename(file.name);
        const parsed = parseFitbitData(json);

        const newFile: UploadedHeartRateFile = {
          id: Date.now().toString() + '-' + Math.random().toString(36).substr(2, 9),
          originalFileName: file.name,
          fileDate: dateFromFilename,
          uploadTime: Date.now(),
          records: parsed.records,
          stats: parsed.stats
        };

        await saveFileToStorage(newFile);
        onUploadComplete();
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Kon bestand niet verwerken.');
      } finally {
        setLoading(false);
      }
    };
    reader.onerror = () => {
      setError('Fout bij lezen bestand.');
      setLoading(false);
    };
    reader.readAsText(file);
  }, [onUploadComplete]);

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Hartslagbestand Uploaden</h2>
      <div className="border-2 border-dashed border-gray-300 rounded-md p-10 text-center hover:bg-gray-50 transition cursor-pointer relative">
        <input 
          type="file" 
          accept=".json" 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={handleFileUpload}
        />
        <div className="text-gray-500">
          {loading ? (
            <p>Bezig met verwerken...</p>
          ) : (
            <p>Sleep hier een Fitbit `.json` bestand of klik om te bladeren</p>
          )}
        </div>
      </div>
      {error && (
        <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-md text-sm">
          {error}
        </div>
      )}
    </div>
  );
}