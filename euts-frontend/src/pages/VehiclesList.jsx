import { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, MapPin, Hash, Trash2, Plus, X, Bus } from 'lucide-react';

export default function VehiclesList() {
  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Ekleme formu için state'ler
  const [showAddForm, setShowAddForm] = useState(false);
  const [newVehicle, setNewVehicle] = useState({ plaka: '', kapasite: 60, aktifHatId: '' });

  // Hem Araçları hem de Hatları (Dropdown için) aynı anda çekiyoruz
  const fetchData = () => {
    setLoading(true);
    Promise.all([
      axios.get('https://localhost:7149/api/Vehicles'),
      axios.get('https://localhost:7149/api/Routes')
    ])
    .then(([vehRes, routeRes]) => {
      setVehicles(vehRes.data);
      setRoutes(routeRes.data);
      setLoading(false);
    })
    .catch(error => {
      console.error("Veriler çekilirken hata oluştu:", error);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Yeni Araç Ekleme Fonksiyonu
  const handleAddVehicle = (e) => {
    e.preventDefault();
    axios.post('https://localhost:7149/api/Vehicles', newVehicle)
      .then(() => {
        setShowAddForm(false);
        setNewVehicle({ plaka: '', kapasite: 60, aktifHatId: '' });
        fetchData(); // Eklendikten sonra listeyi yenile
      })
      .catch(err => alert("Araç eklenirken hata oluştu."));
  };

  // Araç Silme Fonksiyonu
  const handleDelete = (id) => {
    if (window.confirm("Bu aracı filodan çıkarmak istediğinize emin misiniz?")) {
      axios.delete(`https://localhost:7149/api/Vehicles/${id}`)
        .then(() => {
          setVehicles(vehicles.filter(v => (v.aracID || v.AracID) !== id));
        })
        .catch(err => alert("Araç silinirken hata oluştu."));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      
      {/* Üst Başlık ve Ekle Butonu */}
      <div className="flex justify-between items-end pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Araç Takibi</h2>
          <p className="text-slate-500 mt-1 font-medium">Filoya kayıtlı otobüslerin plaka, güzergah ve anlık performans verileri.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold shadow-sm transition-colors flex items-center"
        >
          {showAddForm ? <X size={18} className="mr-2" /> : <Plus size={18} className="mr-2" />}
          {showAddForm ? 'Vazgeç' : 'Yeni Araç Ekle'}
        </button>
      </div>

      {/* Araç Ekleme Formu */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-100 bg-blue-50/30">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center">
            <Bus className="mr-2 text-blue-600" size={20} />
            Sisteme Yeni Araç Kaydı
          </h3>
          <form onSubmit={handleAddVehicle} className="flex gap-4 items-end flex-wrap md:flex-nowrap">
            <div className="flex-1 w-full">
              <label className="block text-sm font-bold text-slate-700 mb-1">Araç Plakası</label>
              <input type="text" placeholder="Örn: 34 KM 2800" required value={newVehicle.plaka} onChange={e => setNewVehicle({...newVehicle, plaka: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div className="w-full md:w-32">
              <label className="block text-sm font-bold text-slate-700 mb-1">Kapasite</label>
              <input type="number" required value={newVehicle.kapasite} onChange={e => setNewVehicle({...newVehicle, kapasite: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div className="flex-1 w-full">
              <label className="block text-sm font-bold text-slate-700 mb-1">Atanacak Hat</label>
              <select required value={newVehicle.aktifHatId} onChange={e => setNewVehicle({...newVehicle, aktifHatId: e.target.value})} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                <option value="">Hat Seçiniz...</option>
                {routes.map(r => (
                  <option key={r.hatID || r.HatID} value={r.hatID || r.HatID}>{r.hatKodu || r.HatKodu} - {r.hatAdi || r.HatAdi}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-bold shadow-sm transition-colors h-[42px]">
              Sisteme Ekle
            </button>
          </form>
        </div>
      )}

      {/* Araç Kartları Listesi */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-10 text-center text-slate-500 font-medium">Araç verileri yükleniyor...</div>
        ) : (
          vehicles.map((vehicle, index) => {
            // C# API ile senin tasarımının değişken eşleştirmesi
            const id = vehicle.aracID || vehicle.AracID;
            const plaka = vehicle.plaka || vehicle.Plaka || "Plaka Yok";
            
            const hatKodu = vehicle.hatKodu || vehicle.HatKodu;
            const hatAdi = vehicle.hatAdi || vehicle.HatAdi;
            const hatBilgisi = hatKodu ? `${hatKodu} - ${hatAdi}` : "Güzergah Belirtilmemiş";
            
           const gunlukYolcu = vehicle.gunlukYolcu || vehicle.GunlukYolcu || 0;
           const gunlukGelir = vehicle.gunlukGelir || vehicle.GunlukGelir || 0;

            return (
              <div key={index} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow duration-200 group relative">
                
                {/* Kartın içindeki Silme Butonu */}
                <button 
                  onClick={() => handleDelete(id)}
                  className="absolute top-4 right-4 p-2 bg-red-50 text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"
                  title="Aracı Sil"
                >
                  <Trash2 size={16} />
                </button>

                <div className="flex justify-between items-start mb-4 pr-10">
                  <div className="bg-slate-100 text-slate-800 font-black px-4 py-2 rounded-lg text-xl border-2 border-slate-200 tracking-widest font-mono">
                    {plaka}
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                    Aktif
                  </span>
                </div>
                
                <div className="space-y-3 mt-6">
                  {/* Güzergah Bilgisi */}
                  <div className="flex items-center text-slate-600">
                    <MapPin size={18} className="mr-3 text-slate-400 group-hover:text-blue-500 transition-colors flex-shrink-0" />
                    <span className="font-semibold line-clamp-1" title={hatBilgisi}>{hatBilgisi}</span>
                  </div>
                  
                  {/* Günlük Yolcu */}
                  <div className="flex items-center text-slate-600">
                    <Users size={18} className="mr-3 text-slate-400 group-hover:text-blue-500 transition-colors" />
                    <span className="font-semibold">Günlük Yolcu: {gunlukYolcu} Kişi</span>
                  </div>
                  
                  {/* Hasılat Bilgisi */}
                  <div className="flex items-center text-emerald-600 bg-emerald-50 p-2 rounded-lg mt-2">
                    <Hash size={18} className="mr-3 text-emerald-500" />
                    <span className="font-bold">Bugünkü Hasılat: ₺{gunlukGelir}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* Eğer araç listesi boşsa bilgi mesajı */}
        {!loading && vehicles.length === 0 && (
          <div className="col-span-full p-10 text-center text-slate-500 border-2 border-dashed border-slate-200 rounded-2xl mt-4">
            Sistemde henüz kayıtlı araç bulunmuyor. Sağ üstten yeni araç ekleyebilirsiniz.
          </div>
        )}
      </div>
    </div>
  );
}