'use client';

import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import TopSkillsChart from '../components/TopSkillsChart';

interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  salary_avg: number | null;
  skills: string[];
  posted_date: string;
  remote: boolean;
}

export default function Home() {
  const [ofertas, setOfertas] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ count: 0, date: new Date().toLocaleDateString() });
  
  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [isRemote, setIsRemote] = useState(false);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  const fetchJobs = useCallback((page = 1) => {
    setLoading(true);
    let url = `http://127.0.0.1:8000/api/list/?page=${page}&`;
    if (searchTerm) url += `q=${encodeURIComponent(searchTerm)}&`;
    if (isRemote) url += `remote=true`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then((data) => {
        setOfertas(data.results || []);
        setStats(prev => ({ ...prev, count: data.count || 0 }));
        setLoading(false);
        setCurrentPage(page);
      })
      .catch((error) => {
        console.error("Error conectando a Django:", error);
        setLoading(false);
      });
  }, [searchTerm, isRemote]);

  useEffect(() => {
    fetchJobs(1);
    // Reset to page 1 when search or filters change
  }, [searchTerm, isRemote, fetchJobs]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchJobs(1);
  };

  const totalPages = Math.ceil(stats.count / pageSize);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      fetchJobs(newPage);
      window.scrollTo({ top: document.getElementById('data-feed')?.offsetTop ? document.getElementById('data-feed')!.offsetTop - 100 : 0, behavior: 'smooth' });
    }
  };

  return (
    <main className="min-h-screen bg-[#0A0A0B] text-[#E0E0E6] font-sans selection:bg-[#00FFB2] selection:text-black">
      {/* HEADER SECTION */}
      <header className="border-b border-[#1F1F22] bg-[#0A0A0B]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#00FFB2] rounded-sm flex items-center justify-center shadow-[0_0_20px_rgba(0,255,178,0.3)]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter uppercase leading-none">
                Job Market <span className="text-[#00FFB2]">Analyzer</span>
              </h1>
              <p className="font-mono text-[10px] text-[#63636E] uppercase tracking-widest mt-1">
                System Status: <span className="text-[#00FFB2] animate-pulse">Operational_v2.0</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 font-mono text-[11px] text-[#63636E]">
            <div className="flex flex-col items-end">
              <span className="uppercase">Data_Points</span>
              <span className="text-[#E0E0E6]">{stats.count} ACTIVE_OFFERS</span>
            </div>
            <div className="w-px h-8 bg-[#1F1F22]"></div>
            <div className="flex flex-col items-end">
              <span className="uppercase">Last_Sync</span>
              <span className="text-[#E0E0E6]">{stats.date}</span>
            </div>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative py-20 overflow-hidden border-b border-[#1F1F22]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,255,178,0.05),transparent)] pointer-events-none"></div>
        <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
        
        <div className="max-w-7xl mx-auto px-6 relative">
          <div className="max-w-3xl">
            <h2 className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-[0.9]">
              EL FUTURO DEL <br />
              <span className="text-[#00FFB2] italic underline decoration-2 underline-offset-8 decoration-[#00FFB2]/30">MERCADO TECH.</span>
            </h2>
            <p className="text-[#94949E] text-lg max-w-xl mb-10 leading-relaxed">
              Analítica en tiempo real del mercado laboral. Descubre las habilidades más demandadas, 
              tendencias salariales y oportunidades de crecimiento en el sector IT.
            </p>

            {/* SEARCH FORM INTEGRATED INTO HERO */}
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 items-stretch max-w-4xl p-1 bg-[#131316] border border-[#1F1F22] rounded-sm">
              <div className="flex-1 relative flex items-center px-4 py-3 bg-[#0A0A0B] border border-[#1F1F22]">
                <span className="text-[#00FFB2] font-mono text-xs mr-3 select-none">SEARCH_&gt;</span>
                <input 
                  type="text" 
                  placeholder="Python, React, Data Scientist..."
                  className="w-full bg-transparent border-none outline-none font-mono text-sm text-[#E0E0E6] placeholder-[#44444E]"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-3 px-6 py-3 bg-[#131316] hover:bg-[#1A1A1E] transition-colors cursor-pointer border-l border-[#1F1F22]">
                <input 
                  type="checkbox" 
                  id="remoteToggle"
                  className="w-4 h-4 accent-[#00FFB2] cursor-pointer"
                  checked={isRemote}
                  onChange={(e) => setIsRemote(e.target.checked)}
                />
                <label htmlFor="remoteToggle" className="font-mono text-[10px] uppercase text-[#94949E] cursor-pointer tracking-widest whitespace-nowrap">
                  Remote_Only
                </label>
              </div>

              <button 
                type="submit"
                className="px-8 py-3 bg-[#00FFB2] text-black font-black uppercase text-xs tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                EXECUTE_SEARCH
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="bg-[#080809] border-b border-[#1F1F22] py-20">
        <div className="max-w-7xl mx-auto px-6">
          <TopSkillsChart />
        </div>
      </section>

      {/* DATA FEED SECTION */}
      <section id="data-feed" className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex items-center justify-between mb-12 border-l-2 border-[#00FFB2] pl-4">
          <div className="flex flex-col">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="font-mono text-sm uppercase tracking-widest font-black">Data_Stream_Access</h3>
              <span className="text-[10px] font-mono text-[#63636E] animate-pulse">LOCKED_IN</span>
            </div>
            <p className="text-[10px] font-mono text-[#44444E] uppercase">Viewing_Live_Result_Set_Buffer (Page {currentPage})</p>
          </div>
          <div className="text-[11px] font-mono text-[#63636E] bg-[#131316] p-2 border border-[#1F1F22]">
            FOUND: <span className="text-[#E0E0E6]">{stats.count}</span>_NODES
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-48 bg-[#131316] border border-[#1F1F22] animate-pulse"></div>
            ))}
          </div>
        ) : ofertas.length === 0 ? (
          <div className="p-20 text-center border-2 border-dashed border-[#1F1F22] bg-[#080809]">
             <p className="font-mono text-sm text-[#44444E] uppercase tracking-[0.2em]">Zero_Matches_Found_In_Local_Buffer</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ofertas.map((job) => (
                <Link 
                  href={`/job/${job.id}`}
                  key={job.id} 
                  className="group relative bg-[#131316] border border-[#1F1F22] p-6 hover:border-[#303036] transition-all duration-300 cursor-pointer overflow-hidden flex flex-col"
                >
                  {/* Accent line on hover */}
                  <div className="absolute top-0 left-0 w-0 h-[2px] bg-[#00FFB2] group-hover:w-full transition-all duration-500"></div>
                  
                  <div className="flex justify-between items-start mb-6">
                    <span className="font-mono text-[9px] text-[#63636E] uppercase tracking-tighter bg-black px-2 py-0.5 border border-[#1F1F22]">
                      UUID_{job.id}
                    </span>
                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#00FFB2]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00FFB2] animate-pulse"></span>
                      NAV_READY
                    </div>
                  </div>

                  <h4 className="text-xl font-bold mb-1 group-hover:text-[#00FFB2] transition-colors line-clamp-1">
                    {job.title}
                  </h4>
                  <p className="text-[#63636E] text-xs font-medium mb-6 flex items-center gap-2">
                    <span className="text-[#E0E0E6]">{job.company}</span>
                    <span className="w-1 h-1 rounded-full bg-[#1F1F22]"></span>
                    {job.location || 'Distributed'}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-8">
                    {job.skills?.slice(0, 3).map((skill, idx) => (
                      <span 
                        key={idx} 
                        className="px-2 py-1 bg-[#1A1A1E] text-[#94949E] font-mono text-[9px] uppercase border border-[#1F1F22] group-hover:border-[#00FFB2]/30 group-hover:text-white transition-colors"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 mt-auto pt-6 border-t border-[#1F1F22]/50">
                    {/* Lógica para el Salario integrada con estética industrial */}
                    {job.salary_avg ? (
                      <div className="flex flex-col">
                        <span className="font-mono text-[9px] uppercase text-[#63636E] mb-1">Estimated_Salary</span>
                        <span className="bg-[#00FFB2]/10 text-[#00FFB2] text-[11px] px-2 py-1 border border-[#00FFB2]/20 font-bold tracking-tight">
                           ${Number(job.salary_avg).toLocaleString()}
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col">
                        <span className="font-mono text-[9px] uppercase text-[#63636E] mb-1">Salary_Status</span>
                        <span className="bg-[#1A1A1E] text-[#63636E] text-[10px] px-2 py-1 border border-[#1F1F22] font-medium italic underline decoration-dotted decoration-[#44444E] underline-offset-4">
                           Salario a convenir
                        </span>
                      </div>
                    )}

                    {/* Etiqueta de Remoto */}
                    {job.remote && (
                      <div className="flex flex-col">
                        <span className="font-mono text-[9px] uppercase text-[#63636E] mb-1">Comm_Mode</span>
                        <span className="bg-[#58A6FF]/10 text-[#58A6FF] text-[11px] px-2 py-1 border border-[#58A6FF]/20 font-bold tracking-tight uppercase">
                          Remote_Dev
                        </span>
                      </div>
                    )}

                    {/* Icono de navegación sutil */}
                    <div className="ml-auto flex items-center self-end pb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00FFB2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                      </svg>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* PAGINATION CONTROLS */}
            <div className="mt-16 flex flex-col md:flex-row items-center justify-between gap-8 border-t border-[#1F1F22] pt-12">
              <div className="font-mono text-[10px] text-[#44444E] uppercase tracking-widest">
                Buffer_Index: <span className="text-[#63636E]">{(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, stats.count)}</span> OF <span className="text-[#00FFB2]">{stats.count}</span>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1 || loading}
                  className="px-4 py-2 border border-[#1F1F22] font-mono text-[10px] uppercase tracking-widest hover:bg-[#131316] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  &lt;&lt; PREV_BLOCK
                </button>
                
                <div className="flex items-center gap-1 overflow-x-auto max-w-[200px] md:max-w-none scrollbar-hide">
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    // Simple pagination logic to show current + neighbors
                    let pageNum = currentPage;
                    if (currentPage <= 3) pageNum = i + 1;
                    else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                    else pageNum = currentPage - 2 + i;

                    if (pageNum <= 0 || pageNum > totalPages) return null;

                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-8 h-8 flex items-center justify-center font-mono text-[10px] border transition-all ${
                          currentPage === pageNum 
                          ? 'bg-[#00FFB2] text-black border-transparent font-black shadow-[0_0_15px_rgba(0,255,178,0.3)]' 
                          : 'border-[#1F1F22] text-[#63636E] hover:border-[#44444E]'
                        }`}
                      >
                        {pageNum < 10 ? `0${pageNum}` : pageNum}
                      </button>
                    );
                  })}
                </div>

                <button 
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages || loading}
                  className="px-4 py-2 border border-[#1F1F22] font-mono text-[10px] uppercase tracking-widest hover:bg-[#131316] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  NEXT_BLOCK &gt;&gt;
                </button>
              </div>

              <div className="font-mono text-[10px] text-[#44444E] uppercase">
                Jump_To_Segment: <span className="text-[#00FFB2]">LOCKED</span>
              </div>
            </div>
          </>
        )}
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#1F1F22] py-20 bg-[#080809]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-start gap-12">
          <div className="max-w-xs">
            <h5 className="font-black italic text-2xl mb-4 tracking-tighter uppercase">
              JOB<span className="text-[#00FFB2]">MARKET</span>
            </h5>
            <p className="text-[#63636E] text-sm leading-relaxed">
              La plataforma definitiva para el análisis de carreras tecnológicas. 
              Construido para desarrolladores por desarrolladores.
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-12">
            <div>
              <h6 className="font-mono text-[11px] uppercase text-white mb-6 tracking-widest">Platform</h6>
              <ul className="space-y-3 text-sm text-[#63636E]">
                <li className="hover:text-[#00FFB2] cursor-pointer">Live Analytics</li>
                <li className="hover:text-[#00FFB2] cursor-pointer">Skill Search</li>
                <li className="hover:text-[#00FFB2] cursor-pointer">Salary Reports</li>
              </ul>
            </div>
            <div>
              <h6 className="font-mono text-[11px] uppercase text-white mb-6 tracking-widest">Company</h6>
              <ul className="space-y-3 text-sm text-[#63636E]">
                <li className="hover:text-[#00FFB2] cursor-pointer">About</li>
                <li className="hover:text-[#00FFB2] cursor-pointer">API Docs</li>
                <li className="hover:text-[#00FFB2] cursor-pointer">Contact</li>
              </ul>
            </div>
            <div className="col-span-2 md:col-span-1">
              <h6 className="font-mono text-[11px] uppercase text-white mb-6 tracking-widest">Connect</h6>
              <div className="flex gap-4">
                <div className="w-10 h-10 border border-[#1F1F22] flex items-center justify-center hover:border-[#00FFB2] hover:text-[#00FFB2] transition-all cursor-pointer">G</div>
                <div className="w-10 h-10 border border-[#1F1F22] flex items-center justify-center hover:border-[#00FFB2] hover:text-[#00FFB2] transition-all cursor-pointer">X</div>
                <div className="w-10 h-10 border border-[#1F1F22] flex items-center justify-center hover:border-[#00FFB2] hover:text-[#00FFB2] transition-all cursor-pointer">L</div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-[#1F1F22] flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-mono text-[#44444E] uppercase tracking-widest">
          <span>&copy; 2024 JOB_MARKET_ANALYZER // ALL_RIGHTS_RESERVED</span>
          <div className="flex gap-6">
            <span>Privacy_Policy</span>
            <span>Terms_Of_Service</span>
            <span>Local_Time: 14:32_UTC</span>
          </div>
        </div>
      </footer>
    </main>
  );
}