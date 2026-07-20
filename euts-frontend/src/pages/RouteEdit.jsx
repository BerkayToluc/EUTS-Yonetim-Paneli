import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Save, ArrowLeft, Bus, MapPin, AlertCircle } from 'lucide-react';

export default function RouteEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ hatKodu: '', hatAdi: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Sayfa yüklendiğinde mevcut hat bilgilerini getir
  useEffect(() => {
    axios.get(`https://localhost:7149/api/routes/${id}`)
      .then(response => {
        const data = response.data.HatBilgisi || response.data.hatBilgisi;
        if (data) {
          setFormData({
            hatKodu: data.HatKodu || data.hatKodu || '',
            hatAdi: data.HatAdi || data.hatAdi || ''
          });
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Hat bilgileri alınamadı:", err);
        setError("Mevcut hat bilgileri yüklenemedi.");
        setLoading(false);
      });
  }, [id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.hatKodu || !formData.hatAdi) {
      setError("Lütfen tüm alanları eksiksiz doldurun.");
      return;
    }

    setSaving(true);
    setError('');

    // Güncellenmiş verileri C# API'sine (PUT metodu ile) gönderiyoruz
    axios.put(`https://localhost:7149/api/routes/${id}`, {
      HatKodu: formData.hatKodu,
      HatAdi: formData.hatAdi
    })
    .then(() => {
      setSaving(false);
      navigate('/hatlar'); // Başarılıysa listeye geri dön
    })
    .catch(err => {
      console.error("Güncelleme hatası:", err);
      setError("Hat güncellenirken sunucu tarafında bir hata oluştu.");
      setSaving(false);
    });
  };

  if (loading) {
    return <div className="p-10 text-center text-slate-500 font-medium flex flex-col items-center justify-center">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
      Bilgiler yükleniyor...
    </div>;
  }

  return (
    <div className="space-y-6 animate-fade-in pb-10 max-w-2xl mx-auto">
      <div className="flex items-center space-x-4 pb-4 border-b border-slate-200">
        <button onClick={() => navigate('/hatlar')} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
          <ArrowLeft className="text-slate-700" />
        </button>
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Hattı Düzenle</h2>
          <p className="text-slate-500 mt-1 font-medium">Güzergah kodunu veya adını güncelleyin.</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-lg flex items-center font-semibold text-sm">
              <AlertCircle className="mr-2" size={18} />
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 flex items-center">
              <Bus size={16} className="mr-2 text-blue-600" />
              Hat Kodu
            </label>
            <input
              type="text"
              maxLength="10"
              value={formData.hatKodu}
              onChange={(e) => setFormData({...formData, hatKodu: e.target.value})}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 flex items-center">
              <MapPin size={16} className="mr-2 text-blue-600" />
              Güzergah Adı
            </label>
            <input
              type="text"
              maxLength="100"
              value={formData.hatAdi}
              onChange={(e) => setFormData({...formData, hatAdi: e.target.value})}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className={`w-full py-4 rounded-xl font-bold text-white flex justify-center items-center transition-all ${saving ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-md'}`}
          >
            {saving ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Save className="mr-2" />
                Değişiklikleri Kaydet
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}