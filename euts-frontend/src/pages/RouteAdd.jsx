import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Save, ArrowLeft, Bus, MapPin, AlertCircle } from 'lucide-react';

export default function RouteAdd() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ hatKodu: '', hatAdi: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basit bir doğrulama
    if (!formData.hatKodu || !formData.hatAdi) {
      setError("Lütfen tüm alanları eksiksiz doldurun.");
      return;
    }

    setLoading(true);
    setError('');

    // C# tarafındaki POST metoduna veriyi gönderiyoruz
    axios.post('https://localhost:7149/api/Routes', {
      HatKodu: formData.hatKodu,
      HatAdi: formData.hatAdi
    })
    .then(response => {
      setLoading(false);
      navigate('/hatlar'); 
    })
    .catch(err => {
      console.error("Hat eklenirken hata:", err);
      setError("Hat eklenirken sunucu tarafında bir hata oluştu.");
      setLoading(false);
    });
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10 max-w-2xl mx-auto">
      
      {/* Üst Kısım ve Geri Butonu */}
      <div className="flex items-center space-x-4 pb-4 border-b border-slate-200">
        <button onClick={() => navigate('/hatlar')} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
          <ArrowLeft className="text-slate-700" />
        </button>
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Yeni Hat Ekle</h2>
          <p className="text-slate-500 mt-1 font-medium">Sisteme yeni bir otobüs güzergahı tanımlayın.</p>
        </div>
      </div>

      {/* Form Alanı */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-lg flex items-center font-semibold text-sm">
              <AlertCircle className="mr-2" size={18} />
              {error}
            </div>
          )}

          {/* Hat Kodu Input */}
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
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
              placeholder="Örn: 500T"
            />
          </div>

          {/* Güzergah Adı Input */}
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
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
              placeholder="Örn: Tuzla Şifa Mahallesi - Cevizlibağ"
            />
          </div>

          {/* Kaydet Butonu */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-xl font-bold text-white flex justify-center items-center transition-all ${loading ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg'}`}
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Save className="mr-2" />
                Sisteme Kaydet
              </>
            )}
          </button>

        </form>
      </div>
    </div>
  );
}