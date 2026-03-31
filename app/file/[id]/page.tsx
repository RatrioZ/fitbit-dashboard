'use client';

import { useEffect, useState } from 'react';
import { UploadedHeartRateFile } from '@/types';
import { getFileById } from '@/lib/storage';
import { useRouter } from 'next/navigation';
import ChartArea from '@/components/ChartArea';
import Link from 'next/link';
import { format } from 'date-fns';
import { nl } from 'date-fns/locale';

export default function FileDetail({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [file, setFile] = useState<UploadedHeartRateFile | null>(null);

  useEffect(() => {
    const load = async () => {
      const f = await getFileById(params.id);
      if (!f) {
        router.push('/');
      } else {
        setFile(f);
      }
    };
    load();
  }, [params.id, router]);

  if (!file) {
    return <div className="p-10 text-center">Bezig met laden...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link 
          href="/"
          className="bg-white px-4 py-2 text-sm font-medium text-gray-700 rounded-lg shadow-sm border hover:bg-gray-50 flex-none"
        >
          &larr; Terug
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{file.fileDate}</h1>
          <p className="text-sm text-gray-500">{file.originalFileName}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Metingen" value={file.stats.recordCount.toLocaleString('nl-NL')} />
        <StatCard title="Gemiddeld (BPM)" value={Math.round(file.stats.avgBpm).toString()} />
        <StatCard title="Minimaal (BPM)" value={file.stats.minBpm.toString()} />
        <StatCard title="Maximaal (BPM)" value={file.stats.maxBpm.toString()} />
      </div>

      <div className="text-sm text-gray-400">
        Geüpload op: {format(new Date(file.uploadTime), 'd MMMM yyyy, HH:mm', { locale: nl })}
      </div>

      <ChartArea records={file.records} />
    </div>
  );
}

function StatCard({ title, value }: { title: string, value: string }) {
  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{title}</span>
      <span className="text-3xl font-extrabold text-teal-600 mt-2">{value}</span>
    </div>
  );
}