import { useState } from 'react';
import axios from 'axios';
import { Search, CreditCard, Clock, MapPin, AlertCircle, Bus, CheckCircle2 } from 'lucide-react';

export default function CardSearch() {
  const [cardNumber, setCardNumber] = useState('');
  const [cardData, setCardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    
    if (cardNumber.length < 16) {
      setError("Lütfen 16 haneli kart numarasını eksiksiz giriniz.");
      return;
    }

    setLoading(true);
    setError('');
    setCardData(null);

    // DİKKAT: Adresi senin C# tarafındaki [Route("api/card")] yapısına göre güncelledik
    axios.get(`https://localhost:7149/api/card/${cardNumber}`)
      .then(response => {
        const historyArray = response.data;
        
        // Backend'den doğrudan biniş geçmişi listesi geliyor. 
        // Kart tipi her satırda aynı olduğu için ilk satırdan (historyArray[0]) alıyoruz.
        // Backend bakiyeyi dönmediği için şimdilik "Gizli/Sorgulanamadı" yazıyoruz.
        setCardData({
          kartTipi: historyArray[0].KartTipi || 'Bilinmiyor',
          bakiye: '***', 
          gecmis: historyArray
        });
        setLoading(false);
      })
      .catch(err => {
        console.error("Kart aranırken hata oluştu:", err);
        setError("Bu karta ait biniş kaydı bulunamadı veya numara hatalı.");
        setLoading(false);
      });
  };

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      
      <div className="flex justify-between items-end pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Kart Arama</h2>
          <p className="text-slate-500 mt-1 font-medium">Yolcu kartlarına ait bakiye, tip ve detaylı biniş geçmişi sorgulama.</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <form onSubmit={handleSearch} className="flex gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <CreditCard className="h-6 w-6 text-slate-400" />
            </div>
            <input
              type="text"
              maxLength="16"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value.replace(/[^0-9]/g, ''))}
              className="block w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl text-lg font-mono font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
              placeholder="16 Haneli Kart Numarasını Giriniz..."
            />
          </div>
          <button
            type="submit"
            disabled={loading || cardNumber.length < 16}
            className={`px-8 py-4 rounded-xl font-bold text-white flex items-center transition-all ${loading || cardNumber.length < 16 ? 'bg-slate-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg'}`}
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Search className="mr-2" />
                Sorgula
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-lg flex items-center font-semibold">
            <AlertCircle className="mr-2" />
            {error}
          </div>
        )}
      </div>

      {cardData && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-gradient-to-br from-blue-700 to-indigo-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white opacity-10"></div>
              <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-24 h-24 rounded-full bg-white opacity-10"></div>
              
              <div className="flex justify-between items-start relative z-10">
                <h3 className="font-bold tracking-widest uppercase text-blue-200">İstanbulkart</h3>
                <CreditCard size={24} className="text-blue-300" />
              </div>
              
              <div className="mt-8 mb-4 relative z-10">
                <p className="font-mono text-2xl tracking-[0.2em] font-medium text-blue-50">
                  {cardNumber.match(/.{1,4}/g)?.join(' ')}
                </p>
              </div>
              
              <div className="flex justify-between items-end relative z-10">
                <div>
                  <p className="text-xs text-blue-300 uppercase tracking-wider mb-1">Kart Tipi</p>
                  <p className="font-bold">{cardData.kartTipi}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-blue-300 uppercase tracking-wider mb-1">Güncel Bakiye</p>
                  <p className="font-black text-2xl">{cardData.bakiye}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
              <span className="font-bold text-slate-700">Kart Durumu</span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-emerald-100 text-emerald-700">
                <CheckCircle2 size={16} className="mr-1" />
                Aktif
              </span>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800 flex items-center">
                <Clock className="mr-2 text-blue-600" />
                Son Biniş Hareketleri
              </h3>
            </div>
            
            <div className="p-0 overflow-y-auto max-h-[400px]">
              <div className="divide-y divide-slate-100">
                {/* DİKKAT: C# Modelindeki değişken isimleri (HatKodu, Plaka, BinisZamani) ile eşleştirdik */}
                {cardData.gecmis.map((binis, index) => (
                  <div key={index} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                        <Bus size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{binis.HatKodu} Numaralı Hat</p>
                        <div className="flex items-center text-sm text-slate-500 mt-1">
                          <MapPin size={14} className="mr-1" />
                          <span>Plaka: {binis.Plaka}</span>
                          <span className="mx-2">•</span>
                          <Clock size={14} className="mr-1" />
                          <span>{new Date(binis.BinisZamani).toLocaleString('tr-TR')}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-red-500 bg-red-50 px-3 py-1 rounded-lg">
                        -₺{binis.AlinanUcret}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}