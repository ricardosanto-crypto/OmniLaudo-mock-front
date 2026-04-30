'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Search, 
  Activity, 
  User, 
  Calendar, 
  Clock, 
  Database, 
  Stethoscope,
  RefreshCw,
  FileText,
  ChevronRight,
  ClipboardList
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface WorklistItem {
  accession_number: string;
  patient_id: string;
  patient_name: string;
  modality: string;
  study_instance_uid: string;
  study_description: string;
  scheduled_date: string;
  scheduled_time: string;
  referring_physician: string;
  source: string;
}

export default function WorklistPage() {
  const [worklist, setWorklist] = useState<WorklistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const initialized = useRef(false);

  const fetchWorklist = useCallback(async (name: string = '*', isInitial = false) => {
    try {
      if (isInitial) {
        setLoading(true);
      } else {
        setIsRefreshing(true);
      }
      
      const response = await fetch(`http://localhost:8081/worklist?patientName=${name}`);
      if (!response.ok) throw new Error('Falha ao buscar worklist');
      const data = await response.json();
      setWorklist(data);
      setError(null);
    } catch (err) {
      console.error('Erro ao buscar worklist:', err);
      setError('Não foi possível carregar a lista de trabalho. Verifique se o serviço backend (8081) está rodando.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchWorklist('*', true);
  }, [fetchWorklist]);

  const handleRefresh = () => {
    fetchWorklist(searchTerm || '*');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchWorklist(searchTerm || '*');
  };

  const handleGerarImages = async (item: WorklistItem) => {
    try {
      setGeneratingId(item.accession_number);
      const payload = {
        patientName: item.patient_name,
        patientId: item.patient_id,
        studyInstanceUID: item.study_instance_uid,
        accessionNumber: item.accession_number,
        modality: item.modality
      };

      const response = await fetch('http://localhost:8081/gerarImages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error('Falha ao gerar imagens');
      
      alert(`Imagens geradas com sucesso para o paciente ${item.patient_name}!`);
    } catch (err) {
      console.error('Erro ao gerar imagens:', err);
      alert('Erro ao gerar imagens. Verifique o backend.');
    } finally {
      setGeneratingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#020617] text-slate-900 dark:text-slate-100 font-sans">
      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        
        {/* Header - Glassmorphism style */}
        <header className="relative overflow-hidden bg-white/70 dark:bg-slate-900/50 backdrop-blur-xl border border-slate-200 dark:border-slate-800 p-8 rounded-3xl shadow-xl shadow-blue-500/5">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-6">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 ring-4 ring-blue-500/10">
                <ClipboardList size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Worklist DICOM
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
                  <Activity size={14} className="text-blue-500" />
                  Monitoramento de exames agendados (Modality Worklist)
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-6 py-3 rounded-2xl shadow-sm text-center min-w-[140px]">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Total de Itens</p>
                <p className="text-3xl font-mono font-bold text-blue-600 dark:text-blue-400">
                  {loading ? '--' : worklist.length}
                </p>
              </div>
              <button 
                onClick={handleRefresh}
                disabled={loading || isRefreshing}
                className="group h-full px-6 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm hover:border-blue-400 dark:hover:border-blue-500 transition-all flex flex-col items-center justify-center gap-1 disabled:opacity-50"
              >
                <RefreshCw size={20} className={cn("text-slate-400 group-hover:text-blue-500 transition-colors", isRefreshing && "animate-spin")} />
                <span className="text-[10px] font-bold uppercase tracking-wider">Atualizar</span>
              </button>
            </div>
          </div>
        </header>

        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <form onSubmit={handleSearch} className="relative flex-1 w-full group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Buscar por nome do paciente..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 h-14 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
            />
            <button 
              type="submit"
              className="absolute right-2 top-2 bottom-2 px-6 bg-slate-900 dark:bg-blue-600 text-white rounded-xl font-medium hover:bg-slate-800 dark:hover:bg-blue-700 transition-colors"
            >
              Filtrar
            </button>
          </form>
        </div>

        {/* Table Content */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden transition-all">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                  <th className="px-6 py-5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Paciente</th>
                  <th className="px-6 py-5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Agendamento</th>
                  <th className="px-6 py-5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Exame / Modalidade</th>
                  <th className="px-6 py-5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Accession</th>
                  <th className="px-6 py-5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Fonte</th>
                  <th className="px-6 py-5 text-right text-[11px] font-bold text-slate-400 uppercase tracking-widest">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading && !isRefreshing ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={6} className="px-6 py-8">
                        <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-xl w-full" />
                      </td>
                    </tr>
                  ))
                ) : error ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center gap-4 max-w-md mx-auto">
                        <div className="h-16 w-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center text-red-600">
                          <Activity size={32} />
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">{error}</p>
                        <button onClick={handleRefresh} className="px-6 py-2 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl font-bold transition-all hover:scale-105">Tentar Novamente</button>
                      </div>
                    </td>
                  </tr>
                ) : worklist.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Database size={48} className="text-slate-200 dark:text-slate-800" />
                        <p className="text-slate-400 dark:text-slate-500 font-medium">Nenhum item encontrado na worklist.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  worklist.map((item, idx) => (
                    <tr 
                      key={item.accession_number || idx} 
                      className="group hover:bg-blue-50/30 dark:hover:bg-blue-500/5 transition-colors"
                    >
                      <td className="px-6 py-6">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                            <User size={18} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">{item.patient_name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-500 font-mono">ID: {item.patient_id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar size={14} className="text-slate-400" />
                            <span className="font-medium">{item.scheduled_date}</span>
                          </div>
                          <div className="flex items-center gap-2 text-[12px] text-slate-500">
                            <Clock size={14} />
                            <span>{item.scheduled_time}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-[10px] font-black tracking-tight border border-indigo-200 dark:border-indigo-800/50">
                              {item.modality}
                            </span>
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[200px]">
                              {item.study_description}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                            <Stethoscope size={12} />
                            <span className="truncate max-w-[180px]">Dr(a). {item.referring_physician}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
                          {item.accession_number}
                        </span>
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            item.source?.toLowerCase().includes('orthanc') ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" : "bg-blue-500"
                          )} />
                          <span className="text-xs font-medium text-slate-500">{item.source || 'Interno'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6 text-right">
                        <button 
                          onClick={() => handleGerarImages(item)}
                          disabled={generatingId === item.accession_number}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:border-blue-500 dark:hover:border-blue-500 hover:text-blue-600 transition-all shadow-sm group-hover:shadow-md disabled:opacity-50"
                        >
                          {generatingId === item.accession_number ? (
                            <RefreshCw size={14} className="animate-spin" />
                          ) : (
                            <FileText size={14} />
                          )}
                          Gerar DICOM
                          <ChevronRight size={14} className="text-slate-300 group-hover:text-blue-500 transition-transform group-hover:translate-x-0.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          <div className="p-6 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <p className="text-xs text-slate-400">
              Mostrando <span className="font-bold text-slate-600 dark:text-slate-300">{worklist.length}</span> exames encontrados.
            </p>
            <div className="flex gap-2">
               <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-400 opacity-50">Anterior</span>
               <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-400 opacity-50">Próximo</span>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-center gap-8 py-4 opacity-50 grayscale transition-all hover:grayscale-0 hover:opacity-100">
          <div className="flex items-center gap-2 text-xs font-bold">
            <div className="h-6 w-6 bg-blue-600 rounded flex items-center justify-center text-white text-[10px]">OL</div>
            <span>OmniLaudo Smart Gateway</span>
          </div>
          <div className="h-4 w-px bg-slate-300 dark:bg-slate-700" />
          <div className="flex items-center gap-2 text-xs font-bold">
            <div className="h-6 w-6 bg-indigo-600 rounded flex items-center justify-center text-white">
              <Database size={12} />
            </div>
            <span>Orthanc MWL Integration</span>
          </div>
        </div>

      </div>
    </div>
  );
}
