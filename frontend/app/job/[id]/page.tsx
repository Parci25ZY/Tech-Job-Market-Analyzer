'use client';
// 1. Importamos el nuevo hook 'use' de React
import { useEffect, useState, use } from 'react'; 
import Link from 'next/link';

// 2. Indicamos que params ahora es una Promesa
export default function JobDetail({ params }: { params: Promise<{ id: string }> }) {
  // 3. Desenvolvemos la Promesa mágicamente con use()
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 4. Usamos la variable 'id' que ya está lista, adiós undefined!
    fetch(`http://127.0.0.1:8000/api/list/${id}/`)
      .then((res) => res.json())
      .then((data) => {
        setJob(data);
        setLoading(false);
      })
      .catch((error) => console.error("Error:", error));
  }, [id]);

  if (loading) {
    return <div className="min-h-screen bg-gray-900 text-white p-10 flex justify-center items-center">
             <div className="animate-pulse text-emerald-500 font-bold text-xl">Cargando detalles de la base de datos...</div>
           </div>;
  }

  if (!job) {
    return <div className="min-h-screen bg-gray-900 text-white p-10">Trabajo no encontrado.</div>;
  }

  return (
    <main className="min-h-screen bg-gray-900 text-gray-100 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        <Link href="/" className="text-emerald-500 hover:text-emerald-400 font-medium flex items-center gap-2 transition-colors w-fit px-4 py-2 rounded-lg hover:bg-emerald-900/20">
          ← Volver al Dashboard
        </Link>

        <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 shadow-lg">
          <h1 className="text-3xl font-black text-white mb-2">{job.title}</h1>
          <p className="text-xl text-emerald-400 font-bold mb-6">{job.company}</p>

          <div className="flex flex-wrap gap-4 mb-8 border-b border-gray-700 pb-8">
            <span className="bg-gray-900 px-4 py-2 rounded-lg border border-gray-700 font-medium">
              📍 {job.location || 'No especificada'}
            </span>
            <span className="bg-gray-900 px-4 py-2 rounded-lg border border-gray-700 font-medium text-green-400">
              💰 {job.salary_avg ? `$${Number(job.salary_avg).toLocaleString()}` : 'A convenir'}
            </span>
            {job.remote && (
              <span className="bg-blue-900/30 text-blue-400 px-4 py-2 rounded-lg border border-blue-800/50 font-medium">
                🌎 Trabajo Remoto
              </span>
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4">Descripción del Empleo</h2>
            <div className="prose prose-invert max-w-none text-gray-300 leading-relaxed whitespace-pre-wrap">
              {job.description ? job.description : 'La empresa no proporcionó una descripción detallada.'}
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}