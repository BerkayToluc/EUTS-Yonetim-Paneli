import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Map, Bus, Users, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function RouteDetail() {
  const { id } = useParams();
  const navigate = useNavigate(); // Yönlendirme kancası
  const [detailData, setDetailData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`https://localhost:7149/api/routes/${id}`)
      .then(response => {
        setDetailData(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error("Hat detayı alınamadı:", error);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-500 font-medium flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        Hat detayları yükleniyor...
      </div>
    );
  }

  if (!detailData) return <div className="p-10 text-center font-bold text-red-500">Veri bulunamadı veya sunucu hatası.</div>;

  const hatBilgisi = detailData.HatBilgisi || detailData.hatBilgisi || {};
  const araclar = detailData.Araclar || detailData.araclar || [];
  const duraklar = detailData.Duraklar || detailData.duraklar || [];
  const toplamBinis = detailData.ToplamBinis ?? detailData.toplamBinis ?? 0;
  const grafik = detailData.Grafik || detailData.grafik || [];

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      
      {/* Üst Kısım ve Geri Butonu */}
      <div className="flex items-center space-x-4 pb-4 border-b border-slate-200">
        {/* ÇÖZÜM 2: Geri butonunu navigate(-1) yaparak tarayıcı geçmişini kullanmasını sağladık */}
        <button onClick={() => navigate(-1)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
          <ArrowLeft className="text-slate-700" />
        </button>
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">
            {hatBilgisi.hatKodu || hatBilgisi.HatKodu || "Bilinmeyen Hat"} - {hatBilgisi.hatAdi || hatBilgisi.HatAdi || "Güzergah Detayı"}
          </h2>
          <p className="text-slate-500 mt-1 font-medium">Bu hatta ait anlık performans, araç ve durak bilgileri.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sol Sütun: İstatistik ve Araçlar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-2xl text-white shadow-lg">
            <div className="flex items-center mb-4">
              <Users className="mr-2 opacity-80" />
              <h3 className="font-bold text-blue-100">Toplam Biniş</h3>
            </div>
            <p className="text-4xl font-black">{toplamBinis}</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 flex items-center mb-4 pb-2 border-b">
              <Bus className="mr-2 text-blue-600" size={20} />
              Tahsis Edilen Araçlar
            </h3>
            <ul className="space-y-3">
              {araclar.length > 0 ? araclar.map((arac, idx) => (
                <li key={idx} className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="font-mono font-bold text-slate-700">{arac.plaka || arac.Plaka}</span>
                  <span className="text-xs font-semibold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">Aktif</span>
                </li>
              )) : (
                <li className="text-sm text-slate-500">Bu hatta aktif araç bulunmuyor.</li>
              )}
            </ul>
          </div>
        </div>

        {/* Sağ Sütun: Grafik ve Duraklar */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
             <h3 className="font-bold text-slate-800 flex items-center mb-6">
              <Activity className="mr-2 text-blue-600" size={20} />
              Saatlik Biniş Yoğunluğu
            </h3>
            <div className="h-64">
              {grafik.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={grafik}>
                    <defs>
                      <linearGradient id="colorBinis" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey={grafik[0]?.saat !== undefined ? "saat" : "Saat"} axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                    
                    {/* ÇÖZÜM 1: allowDecimals={false} ekleyerek küsuratlı sayıları engelledik */}
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                    
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Area type="monotone" dataKey={grafik[0]?.binis !== undefined ? "binis" : "Binis"} stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorBinis)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-slate-400">Bugüne ait saatlik grafik verisi bulunamadı.</div>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
             <h3 className="font-bold text-slate-800 flex items-center mb-4 pb-2 border-b">
              <Map className="mr-2 text-blue-600" size={20} />
              Güzergah Durakları
            </h3>
            <div className="flex flex-wrap gap-2">
               {duraklar.length > 0 ? duraklar.map((durak, idx) => (
                 <span key={idx} className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-slate-200">
                   {durak.durakAdi || durak.DurakAdi}
                 </span>
               )) : (
                 <span className="text-sm text-slate-500">Durak bilgisi bulunamadı.</span>
               )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}