'use client';

import { useState, useEffect } from 'react';
import { UploadedHeartRateFile } from '../types';
import { getFilesFromStorage, deleteFileFromStorage, migrateLocalStorage } from '../lib/storage';
import Link from 'next/link';
import UploadZone from './UploadZone';
import { format } from 'date-fns';
import { nl } from 'date-fns/locale';

export default function Dashboard() {
  const [files, setFiles] = useState<UploadedHeartRateFile[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFiles = async () => {
    setLoading(true);
    try {
      const storedUrls = await getFilesFromStorage();
      setFiles(storedUrls.sort((a, b) => b.uploadTime - a.uploadTime));
    } catch (error) {
      console.error('Files konden niet worden ingeladen:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      await migrateLocalStorage();
      await loadFiles();
    };
    init();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Verwijderen?')) {
      await deleteFileFromStorage(id);
      await loadFiles();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-emerald-600">
          Hartslag Dashboard
        </h1>
        <p className="text-gray-500 mt-2">Beheer je Fitbit activiteiten</p>
      </div>

      <UploadZone onUploadComplete={loadFiles} />

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold mb-6 text-gray-800">Geüploade bestanden</h2>
        {loading ? (
          <div className="text-center py-10 text-gray-400">Bestanden laden...</div>
        ) : files.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-lg border border-dashed text-gray-500">
            Nog geen bestanden geüpload. Upload er één in het formulier hierboven.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {files.map((file) => (
              <div key={file.id} className="border border-gray-200 p-4 rounded-xl flex flex-col justify-between bg-white hover:shadow-md transition">
                <div>
                  <h3 className="font-semibold text-lg text-gray-800 flex items-center gap-2">
                    {file.fileDate}
                  </h3>
                  <div className="text-xs text-gray-400 mt-1 truncate" title={file.originalFileName}>
                    {file.originalFileName}
                  </div>
                  
                  <div className="mt-4 space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between border-b pb-1">
                      <span>Metingen</span>
                      <span className="font-medium">{file.stats.recordCount.toLocaleString('nl-NL')}</span>
                    </div>
                    <div className="flex justify-between border-b pb-1">
                      <span>Gem. BPM</span>
                      <span className="font-medium">{Math.round(file.stats.avgBpm)}</span>
                    </div>
                    <div className="text-xs text-gray-400 pt-2">
                      Geüpload: {format(new Date(file.uploadTime), 'd MMM yyyy, HH:mm', { locale: nl })}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3">
                  <Link 
                    href={`/file/${file.id}`}
                    className="flex-1 text-center bg-teal-50 text-teal-700 font-medium py-2 rounded-lg hover:bg-teal-100 transition text-sm"
                  >
                    Bekijken
                  </Link>
                  <button 
                    onClick={() => handleDelete(file.id)}
                    className="flex-none px-3 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition text-sm font-medium"
                  >
                    X
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}