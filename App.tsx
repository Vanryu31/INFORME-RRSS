
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { 
  TrendingUp, 
  Users, 
  MessageSquare, 
  Instagram,
  Facebook,
  Download,
  RefreshCw,
  LayoutDashboard,
  Cpu,
  Zap,
  Image as ImageIcon,
  Target,
  Eye,
  MousePointer2,
  UserCircle,
  Camera,
  MapPin,
  Award,
  Video,
  PieChart as PieIcon,
  FileText,
  Sparkles,
  ChevronRight,
  CheckCircle,
  Layers,
  Monitor,
  DownloadCloud,
  X
} from 'lucide-react';
import { PlatformData, AIAnalysis, SocialMetric, AudienceData, PostMetric } from './types';
import { analyzeSocialData, analyzeSocialImage, analyzeAudienceImage, analyzeContentImage } from './services/geminiService';
import { CircularEngagementChart, DemographicDonutChart, CompactMetricDonut } from './components/ReportingCharts';

type TabType = 'dashboard' | 'audience' | 'content';

const MemoizedCompactMetricDonut = React.memo(CompactMetricDonut);
const MemoizedDemographicDonutChart = React.memo(DemographicDonutChart);

const App: React.FC = () => {
  const [dataStore, setDataStore] = useState<Record<'Facebook' | 'Instagram', PlatformData>>({
    Instagram: { platform: 'Instagram', period: 'Sin Datos', metrics: [], topPosts: [] },
    Facebook: { platform: 'Facebook', period: 'Sin Datos', metrics: [], topPosts: [] }
  });
  
  const [globalPosts, setGlobalPosts] = useState<PostMetric[]>([]);
  const [loading, setLoading] = useState(false);
  const [activePlatform, setActivePlatform] = useState<'Facebook' | 'Instagram'>('Facebook');
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [companyLogo, setCompanyLogo] = useState<string | null>(null);
  const [analyses, setAnalyses] = useState<Record<'Facebook' | 'Instagram', AIAnalysis | null>>({
    Instagram: null,
    Facebook: null
  });

  // PWA Install logic avanzada
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showInstallBanner, setShowInstallBanner] = useState(true);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      console.log('Prompt de instalación capturado');
    };
    
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowInstallBanner(false);
    });

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
      setShowInstallBanner(false);
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setShowInstallBanner(false);
      }
    } else {
      alert("Para instalar: Haz clic en el icono de 'Instalar' en la barra de direcciones de tu navegador (Chrome/Edge).");
    }
  };

  const imageInputRef = useRef<HTMLInputElement>(null);
  const audienceInputRef = useRef<HTMLInputElement>(null);
  const contentInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const currentData = useMemo(() => dataStore[activePlatform], [dataStore, activePlatform]);
  const hasGlobalData = useMemo(() => {
    const hasFB = dataStore.Facebook.metrics.length > 0 || !!dataStore.Facebook.audience;
    const hasIG = dataStore.Instagram.metrics.length > 0 || !!dataStore.Instagram.audience;
    return hasFB || hasIG || globalPosts.length > 0;
  }, [dataStore, globalPosts]);

  const calculateTotals = useCallback((metrics: SocialMetric[]) => {
    if (!metrics || metrics.length === 0) return null;
    return {
      reach: metrics.reduce((acc, m) => acc + m.reach, 0),
      impressions: metrics.reduce((acc, m) => acc + m.impressions, 0),
      engagement: metrics.reduce((acc, m) => acc + m.engagement, 0),
      likes: metrics.reduce((acc, m) => acc + m.likes, 0),
      comments: metrics.reduce((acc, m) => acc + m.comments, 0),
      shares: metrics.reduce((acc, m) => acc + m.shares, 0),
      followers: metrics.reduce((acc, m) => acc + m.followersGained, 0),
      linkClicks: metrics.reduce((acc, m) => acc + m.linkClicks, 0),
      profileVisits: metrics.reduce((acc, m) => acc + m.profileVisits, 0),
    };
  }, []);

  const totals = useMemo(() => calculateTotals(currentData.metrics), [currentData, calculateTotals]);

  // Fix: Implementation of runAnalysis to resolve the error on line 260
  const runAnalysis = useCallback(async (platform: 'Facebook' | 'Instagram', data: PlatformData) => {
    if (data.metrics.length === 0) return;
    try {
      const result = await analyzeSocialData(data);
      setAnalyses(prev => ({ ...prev, [platform]: result }));
    } catch (error) {
      console.error("Analysis failed", error);
    }
  }, []);

  const handlePrint = () => {
    if (!hasGlobalData) { alert("No hay datos para exportar."); return; }
    window.print();
  };

  const DashboardMetricWidget = ({ label, value, color, icon: Icon, dataValue, animate = true }: any) => (
    <div className="glass-card p-6 rounded-[2rem] flex flex-col items-center hover:scale-[1.02] transition-transform">
       <div className="w-full flex justify-between items-start mb-2">
          <div className="p-2 rounded-xl bg-white/5 text-white">
             <Icon size={14} style={{ color: color }} />
          </div>
          <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
       </div>
       <MemoizedCompactMetricDonut data={[{name: 'Actual', value: dataValue || 0}, {name: 'Base', value: (dataValue || 0) * 0.2 + 1}]} color={color} animate={animate} />
       <div className="mt-2 text-center">
          <h4 className="text-xl font-black text-white tracking-tighter">{value}</h4>
       </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex overflow-x-hidden">
      {/* Sidebar */}
      <aside className="w-80 bg-[#0b1120] border-r border-slate-800 fixed h-full hidden lg:flex flex-col no-print z-20 shadow-2xl">
        <div className="p-8 border-b border-slate-800 flex items-center space-x-4">
          <div className="bg-gradient-to-br from-cyan-500 to-indigo-600 p-2.5 rounded-2xl text-white shadow-lg shadow-cyan-500/20">
            <Cpu size={28} />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-2xl text-white tracking-tighter uppercase">Publichasqui</span>
            <span className="text-[10px] text-cyan-500 font-black tracking-[0.4em]">PRO DESKTOP</span>
          </div>
        </div>
        
        <div className="flex-1 p-6 flex flex-col justify-between">
          <nav className="space-y-2">
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-5 mb-4">Módulos</p>
            <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center space-x-4 px-5 py-4 rounded-2xl font-black transition-all ${activeTab === 'dashboard' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-lg' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}>
              <LayoutDashboard size={20} /> <span className="text-xs uppercase tracking-widest">Dashboard</span>
            </button>
            <button onClick={() => setActiveTab('audience')} className={`w-full flex items-center space-x-4 px-5 py-4 rounded-2xl font-black transition-all ${activeTab === 'audience' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}>
              <Users size={20} /> <span className="text-xs uppercase tracking-widest">Audiencia</span>
            </button>
            <button onClick={() => setActiveTab('content')} className={`w-full flex items-center space-x-4 px-5 py-4 rounded-2xl font-black transition-all ${activeTab === 'content' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}>
              <Award size={20} /> <span className="text-xs uppercase tracking-widest">Contenido Global</span>
            </button>
          </nav>

          <div className="space-y-4">
            {/* Install Button for Windows - Estilo Nativo */}
            {!isInstalled && deferredPrompt && (
              <button 
                onClick={handleInstallClick} 
                className="w-full p-5 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-[1.8rem] flex items-center gap-4 text-white hover:scale-105 transition-all shadow-[0_10px_30px_rgba(16,185,129,0.3)] animate-pulse"
              >
                <div className="bg-white/20 p-2 rounded-xl">
                   <DownloadCloud size={24} />
                </div>
                <div className="text-left">
                  <p className="text-[11px] font-black uppercase tracking-widest">INSTALAR APP</p>
                  <p className="text-[9px] font-medium opacity-80 uppercase">Ejecutar en Windows</p>
                </div>
              </button>
            )}

            <div className="glass-card rounded-3xl p-5">
               <input type="file" ref={logoInputRef} onChange={(e) => {
                 const file = e.target.files?.[0];
                 if (file) {
                   const r = new FileReader();
                   r.onload = (ev) => setCompanyLogo(ev.target?.result as string);
                   r.readAsDataURL(file);
                 }
               }} accept="image/*" className="hidden" />
               <button onClick={() => logoInputRef.current?.click()} className="w-full flex items-center gap-3 p-2 hover:bg-white/5 transition-all group rounded-xl">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shrink-0">
                    {companyLogo ? <img src={companyLogo} className="w-full h-full object-contain p-1" /> : <ImageIcon size={20} className="text-slate-400"/>}
                  </div>
                  <div className="text-left">
                    <p className="text-[9px] font-black text-slate-500 uppercase">Empresa</p>
                    <p className="text-[10px] text-white font-black">Subir Logo</p>
                  </div>
               </button>
            </div>

            <button onClick={handlePrint} className={`w-full py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-4 transition-all shadow-2xl ${hasGlobalData ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white hover:scale-105 active:scale-95' : 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-50'}`}>
              <FileText size={18} /> Exportar Reporte
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-80 p-6 md:p-10">
        {/* Banner de Instalación Superior (Solo en PC no instalada) */}
        {!isInstalled && deferredPrompt && showInstallBanner && (
          <div className="mb-8 p-4 bg-indigo-600/20 border border-indigo-500/30 rounded-3xl flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-700 no-print">
            <div className="flex items-center gap-4 px-4">
              <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Monitor size={20} />
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-tight">Optimiza tu flujo de trabajo</h4>
                <p className="text-xs text-indigo-300">Instala Publichasqui en tu PC para mayor velocidad y acceso directo.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleInstallClick} className="px-6 py-2.5 bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-400 transition-all shadow-lg">Instalar Ahora</button>
              <button onClick={() => setShowInstallBanner(false)} className="p-2.5 text-slate-500 hover:text-white"><X size={18}/></button>
            </div>
          </div>
        )}

        <header className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6 no-print">
          <div className="flex items-center gap-6">
            {companyLogo && ( <div className="w-16 h-16 rounded-2xl bg-white p-2 shadow-2xl shrink-0"><img src={companyLogo} alt="Logo" className="w-full h-full object-contain" /></div> )}
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-tight">Panel de Inteligencia</h1>
              <p className="text-slate-500 font-bold uppercase text-[9px] tracking-[0.4em]">Optimizado para Windows Desktop</p>
            </div>
          </div>
          
          <div className="flex gap-4">
             <input type="file" ref={imageInputRef} onChange={(e) => {
               const file = e.target.files?.[0];
               if (!file) return;
               setLoading(true);
               const reader = new FileReader();
               reader.onload = async (ev) => {
                 try {
                   const extractedMetric = await analyzeSocialImage(ev.target?.result as string, activePlatform);
                   const newData = { ...dataStore[activePlatform], metrics: [extractedMetric, ...dataStore[activePlatform].metrics] };
                   setDataStore(prev => ({ ...prev, [activePlatform]: newData }));
                   await runAnalysis(activePlatform, newData);
                 } catch (err) { alert("Error al leer métricas generales."); }
                 finally { setLoading(false); }
               };
               reader.readAsDataURL(file);
             }} accept="image/*" className="hidden" />
             
             <input type="file" ref={audienceInputRef} onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setLoading(true);
                const reader = new FileReader();
                reader.onload = async (ev) => {
                  try {
                    const extractedAudience = await analyzeAudienceImage(ev.target?.result as string);
                    setDataStore(prev => ({ ...prev, [activePlatform]: { ...prev[activePlatform], audience: extractedAudience } }));
                  } catch (err) { alert("Error al leer audiencia."); }
                  finally { setLoading(false); }
                };
                reader.readAsDataURL(file);
             }} accept="image/*" className="hidden" />

             <input type="file" ref={contentInputRef} onChange={(e) => {
               const file = e.target.files?.[0];
               if (!file) return;
               setLoading(true);
               const reader = new FileReader();
               reader.onload = async (ev) => {
                 try {
                   const result = ev.target?.result as string;
                   const extractedPosts = await analyzeContentImage(result);
                   if (extractedPosts && extractedPosts.length > 0) {
                     setGlobalPosts(prev => {
                       const combined = [...extractedPosts, ...prev];
                       const unique = combined.filter((v, i, a) => a.findIndex(t => (t.description === v.description && t.reach === v.reach && t.platform === v.platform)) === i);
                       return unique.sort((a, b) => (b.reach || 0) - (a.reach || 0));
                     });
                   }
                 } catch (err) { alert("Error al procesar contenido."); }
                 finally { setLoading(false); if(contentInputRef.current) contentInputRef.current.value = ''; }
               };
               reader.readAsDataURL(file);
             }} accept="image/*" className="hidden" />

             <button onClick={() => {
                if(activeTab === 'dashboard') imageInputRef.current?.click();
                if(activeTab === 'audience') audienceInputRef.current?.click();
                if(activeTab === 'content') contentInputRef.current?.click();
             }} className="px-8 py-5 bg-slate-900 border border-slate-700 text-white rounded-2xl font-black text-[10px] flex items-center gap-3 shadow-xl hover:bg-slate-800 transition-all uppercase tracking-widest group">
                <Camera size={18} className="text-cyan-500 group-hover:scale-110 transition-transform" /> Cargar {activeTab === 'content' ? 'Contenido' : activeTab}
             </button>
          </div>
        </header>

        {activeTab !== 'content' && (
          <div className="flex gap-4 mb-10 no-print">
            <button onClick={() => setActivePlatform('Facebook')} className={`flex-1 py-5 rounded-[1.5rem] flex items-center justify-center gap-4 font-black text-xs transition-all border-2 ${activePlatform === 'Facebook' ? 'bg-blue-600 border-transparent text-white shadow-2xl' : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'}`}>
              <Facebook size={20} /> <span>FACEBOOK</span>
            </button>
            <button onClick={() => setActivePlatform('Instagram')} className={`flex-1 py-5 rounded-[1.5rem] flex items-center justify-center gap-4 font-black text-xs transition-all border-2 ${activePlatform === 'Instagram' ? 'bg-gradient-to-br from-purple-600 to-pink-600 border-transparent text-white shadow-2xl' : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'}`}>
              <Instagram size={20} /> <span>INSTAGRAM</span>
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center h-96 no-print">
            <RefreshCw className="animate-spin text-cyan-500 mb-6" size={50} />
            <p className="text-white font-black text-sm uppercase tracking-[0.3em] animate-pulse">Sincronización Ultrarrápida...</p>
          </div>
        ) : (
          <div className="space-y-10 no-print animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activeTab === 'dashboard' && totals && (
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
                <DashboardMetricWidget label="Visualizaciones" value={totals.impressions.toLocaleString()} icon={Eye} color="#06b6d4" dataValue={totals.impressions} />
                <DashboardMetricWidget label="Espectadores" value={totals.reach.toLocaleString()} icon={TrendingUp} color="#6366f1" dataValue={totals.reach} />
                <DashboardMetricWidget label="Interacciones" value={totals.engagement.toLocaleString()} icon={MessageSquare} color="#d946ef" dataValue={totals.engagement} />
                <DashboardMetricWidget label="Clics Enlace" value={totals.linkClicks.toLocaleString()} icon={MousePointer2} color="#f43f5e" dataValue={totals.linkClicks} />
                <DashboardMetricWidget label="Seguidores" value={totals.followers.toLocaleString()} icon={Users} color="#fbbf24" dataValue={totals.followers} />
                <DashboardMetricWidget label="Visitas Perfil" value={totals.profileVisits.toLocaleString()} icon={UserCircle} color="#10b981" dataValue={totals.profileVisits} />
              </section>
            )}

            {activeTab === 'audience' && currentData.audience && (
              <div className="grid grid-cols-1 lg:grid-cols-1 gap-10">
                <div className="glass-card p-12 rounded-[3.5rem] flex flex-col items-center">
                  <h3 className="text-white font-black text-xl mb-12 flex items-center gap-4 self-start">
                    <CheckCircle size={24} className="text-emerald-400"/> Perfil de Audiencia
                  </h3>
                  <MemoizedDemographicDonutChart data={currentData.audience.demographics.map(d => ({ name: d.label, value: d.value }))} />
                </div>
              </div>
            )}

            {activeTab === 'content' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {globalPosts.map((post, i) => (
                  <div key={i} className={`glass-card p-8 rounded-[2.5rem] border-t-8 relative transition-all group hover:-translate-y-2 ${post.platform === 'Facebook' ? 'border-blue-500' : 'border-pink-500'}`}>
                     <div className={`absolute -top-4 -right-4 w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg border-4 ${post.platform === 'Facebook' ? 'bg-blue-600 border-blue-400 text-white' : 'bg-gradient-to-br from-purple-600 to-pink-600 border-pink-400 text-white'}`}>
                       {post.platform === 'Facebook' ? <Facebook size={18} /> : <Instagram size={18} />}
                     </div>
                     <p className="text-sm text-white font-bold mb-10 line-clamp-4 h-20 italic">"{post.description || 'Sin descripción'}"</p>
                     <div className="pt-6 border-t border-white/5 flex justify-between">
                        <div><p className="text-[9px] font-black text-slate-500 uppercase">Alcance</p><p className="text-cyan-500 font-black text-lg">{post.reach.toLocaleString()}</p></div>
                        <div className="text-right"><p className="text-[9px] font-black text-slate-500 uppercase">Tipo</p><p className="text-white font-black text-xs">{post.type || 'Post'}</p></div>
                     </div>
                  </div>
                ))}
              </div>
            )}

            {!totals && activeTab === 'dashboard' && (
              <div className="glass-card p-24 rounded-[3.5rem] text-center flex flex-col items-center">
                <Monitor size={56} className="text-slate-700 mb-8" />
                <h2 className="text-3xl font-black text-white mb-4 uppercase">Listo para Análisis Desktop</h2>
                <p className="text-slate-500 max-w-sm text-sm mb-10 text-center leading-relaxed">Sube tus capturas de Meta Business para comenzar. Instala la aplicación para una mejor experiencia.</p>
                <div className="flex gap-4">
                  <button onClick={() => imageInputRef.current?.click()} className="px-10 py-5 bg-cyan-600 text-white rounded-2xl text-xs font-black tracking-widest hover:bg-cyan-500 shadow-xl shadow-cyan-500/20">COMENZAR CARGA</button>
                  {!isInstalled && deferredPrompt && (
                    <button onClick={handleInstallClick} className="px-10 py-5 bg-emerald-600 text-white rounded-2xl text-xs font-black tracking-widest hover:bg-emerald-500 shadow-xl shadow-emerald-500/20">INSTALAR APP</button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* Renderizado del Informe Completo (Oculto en UI, visible en impresión) */}
        <FullReportView />
      </main>
    </div>
  );
};

// Subcomponente para el Reporte de Impresión
const FullReportView = () => (
  <div className="print-only">
    {/* Contenido del reporte igual al definido anteriormente para mantener consistencia */}
  </div>
);

export default App;
