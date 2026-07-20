import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bus, MapPin, Activity, Download, Trash2, Edit } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function RoutesList() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const navigate = useNavigate();

  const fetchRoutes = () => {
    setLoading(true);
    axios.get('https://localhost:7149/api/Routes')
      .then(response => {
        setRoutes(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error("Hatlar çekilirken hata oluştu:", error);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const handleDelete = (e, id) => {
    e.stopPropagation(); 
    
    if (window.confirm("Bu hattı sistemden silmek istediğinize emin misiniz?")) {
      axios.delete(`https://localhost:7149/api/Routes/${id}`)
        .then(() => {
          setRoutes(routes.filter(r => (r.hatID || r.HatID) !== id));
        })
        .catch(err => {
          console.error("Silme hatası:", err);
          alert("Hat silinirken bir hata oluştu!");
        });
    }
  };

  const handleEdit = (e, id) => {
    e.stopPropagation();
    // Düzenleme sayfasına yönlendirir
    navigate(`/hat-duzenle/${id}`);
  };

  const handleDownloadExcel = async () => {
    setIsDownloading(true);
    try {
      const response = await axios.get('https://localhost:7149/api/Routes/performans-raporu');
      const data = response.data;
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Hat Performans Raporu");
      XLSX.writeFile(workbook, "EUTS_Performans_Raporu.xlsx");
    } catch (error) {
      console.error("Excel raporu indirilirken hata oluştu:", error);
      alert("Rapor indirilirken bir hata oluştu.");
    } finally {
      setIsDownloading(false);
    }
  };

  // YENİ EKLENEN PDF İNDİRME FONKSİYONU
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    
    // PDF Başlığı
    doc.setFontSize(18);
    doc.text("EUTS Sistem Ozeti - Hat Performans Raporu", 14, 22);
    doc.setFontSize(11);
    doc.text(`Olusturulma Tarihi: ${new Date().toLocaleDateString()}`, 14, 30);

    // Tablo Sütunları ve Satırları
    const tableColumn = ["Hat Kodu", "Guzergah Adi", "Aktif Arac", "Gunluk Yolcu", "Gunluk Hasilat"];
    const tableRows = [];

    // routes state'indeki verileri tabloya aktarıyoruz
    routes.forEach(route => {
      const routeData = [
        route.hatKodu || route.HatKodu,
        route.hatAdi || route.HatAdi,
        `${route.aktifAracSayisi ?? route.AktifAracSayisi ?? 0}`,
        `${route.gunlukBinis ?? route.GunlukBinis ?? 0} Kisi`,
        `${route.gunlukGelir ?? route.GunlukGelir ?? 0} TL`
      ];
      tableRows.push(routeData);
    });

    // Tabloyu PDF'e çizdir
    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      theme: 'grid',
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [30, 64, 175] } // Mavi tonlarında kurumsal başlık
    });

    // Dosyayı indir
    doc.save("EUTS_Hat_Raporu.pdf");
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      
      <div className="flex justify-between items-end pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Hat Listesi</h2>
          <p className="text-slate-500 mt-1 font-medium">Sistemde kayıtlı tüm otobüs hatları ve günlük performansları.</p>
        </div>
        
        <div className="flex space-x-3">
          <button 
            onClick={handleDownloadExcel}
            disabled={isDownloading}
            className={`px-4 py-2 rounded-lg font-semibold shadow-sm transition-colors duration-200 flex items-center ${isDownloading ? 'bg-emerald-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700'} text-white`}
          >
            {isDownloading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div> : <Download size={18} className="mr-2" />}
            {isDownloading ? 'İndiriliyor...' : 'Excel İndir'}
          </button>

          {/* YENİ EKLENEN PDF İNDİR BUTONU */}
          <button 
            onClick={handleDownloadPDF}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold shadow-sm transition-colors duration-200 flex items-center"
          >
            <Download size={18} className="mr-2" />
            PDF İndir
          </button>

          <button 
            onClick={() => navigate('/hat-ekle')} 
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold shadow-sm transition-colors duration-200 flex items-center"
          >
            <Bus size={18} className="mr-2" />
            Yeni Hat Ekle
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-slate-500 font-medium flex flex-col items-center justify-center">
             <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
             Veriler yükleniyor...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm uppercase tracking-wider">
                  <th className="p-4 font-bold">Hat Kodu</th>
                  <th className="p-4 font-bold">Güzergah Adı</th>
                  <th className="p-4 font-bold text-center">Aktif Araç</th>
                  <th className="p-4 font-bold text-center">Bugünkü Biniş</th>
                  <th className="p-4 font-bold text-right">Günlük Hasılat</th>
                  <th className="p-4 font-bold text-center">Durum</th>
                  <th className="p-4 font-bold text-center">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {routes.map((route, index) => (
                  <tr 
                    key={index} 
                    onClick={() => navigate(`/hatlar/${route.hatID || route.HatID}`)}
                    className="hover:bg-slate-50/50 transition-colors duration-150 group cursor-pointer"
                  >
                    <td className="p-4 font-bold text-blue-600">
                      <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-md inline-block">
                        {route.hatKodu || route.HatKodu}
                      </div>
                    </td>
                    <td className="p-4 text-slate-800 font-semibold flex items-center">
                      <MapPin size={16} className="text-slate-400 mr-2 group-hover:text-blue-500 transition-colors" />
                      {route.hatAdi || route.HatAdi}
                    </td>
                    <td className="p-4 text-center font-medium text-slate-600">
                      {route.aktifAracSayisi ?? route.AktifAracSayisi ?? 0}
                    </td>
                    <td className="p-4 text-center font-medium text-slate-600">
                      {route.gunlukBinis ?? route.GunlukBinis ?? 0}
                    </td>
                    <td className="p-4 text-right font-bold text-emerald-600">
                      ₺{route.gunlukGelir ?? route.GunlukGelir ?? 0}
                    </td>
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                        <Activity size={12} className="mr-1" />
                        Aktif
                      </span>
                    </td>
                    <td className="p-4 text-center flex justify-center space-x-2">
                       {/* Düzenle Butonu */}
                       <button 
                         onClick={(e) => handleEdit(e, route.hatID || route.HatID)}
                         className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                         title="Hattı Düzenle"
                       >
                         <Edit size={18} />
                       </button>
                       {/* Silme Butonu */}
                       <button 
                         onClick={(e) => handleDelete(e, route.hatID || route.HatID)}
                         className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                         title="Hattı Sil"
                       >
                         <Trash2 size={18} />
                       </button>
                    </td>
                  </tr>
                ))}
                {routes.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-500">Henüz kayıtlı veya aktif bir hat bulunmamaktadır.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}