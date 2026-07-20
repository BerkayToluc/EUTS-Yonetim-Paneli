import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import RoutesList from './pages/RoutesList';
import VehiclesList from './pages/VehiclesList';
import CardSearch from './pages/CardSearch';
import RouteAdd from './pages/RouteAdd';
import RouteDetail from './pages/RouteDetail';
import RouteEdit from './pages/RouteEdit';
import Login from './pages/Login';

// Koruyucu Bileşen (Token yoksa Login'e atar)
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  // Sistemden çıkış yapma fonksiyonu
  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <Router>
      <Routes>
        {/* Login Sayfası (Menü vs. yok, tam ekran) */}
        <Route path="/login" element={<Login />} />

        {/* Panelin Geri Kalanı (Koruma Altında) */}
        <Route path="/*" element={
          <ProtectedRoute>
            <div className="flex h-screen bg-slate-50 text-slate-900 font-sans">
              
              {/* Sol Menü (Sidebar) */}
              <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-10">
                <div className="p-6 text-2xl font-black border-b border-slate-800 text-center tracking-wide text-blue-400">
                  EÜTS<span className="text-white font-light">Panel</span>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                  <Link to="/" className="block p-3 rounded-lg hover:bg-blue-600 hover:text-white transition-all duration-200 font-medium">📊 Dashboard</Link>
                  
                  {/* DÜZELTME 1: "/routes" yolunu "/hatlar" olarak değiştirdik */}
                  <Link to="/hatlar" className="block p-3 rounded-lg hover:bg-blue-600 hover:text-white transition-all duration-200 font-medium">🚌 Hat Listesi</Link>
                  
                  <Link to="/vehicles" className="block p-3 rounded-lg hover:bg-blue-600 hover:text-white transition-all duration-200 font-medium">🚐 Araç Takibi</Link>
                  <Link to="/card-search" className="block p-3 rounded-lg hover:bg-blue-600 hover:text-white transition-all duration-200 font-medium">💳 Kart Arama</Link>
                </nav>

                {/* Çıkış Yap Butonu */}
                <div className="p-4 border-t border-slate-800">
                  <button onClick={handleLogout} className="w-full bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white py-2 rounded-lg font-bold transition-colors">
                    Çıkış Yap
                  </button>
                </div>
              </aside>

              {/* Ana İçerik Alanı */}
              <main className="flex-1 p-10 overflow-y-auto">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  
                  {/* DÜZELTME 2: Route adresini de "/hatlar" olarak uyumlu hale getirdik */}
                  <Route path="/hatlar" element={<RoutesList />} />
                  <Route path="/hatlar/:id" element={<RouteDetail />} />
                  
                  <Route path="/hat-ekle" element={<RouteAdd />} />
                  
                  {/* DÜZELTME 3: Hatalı ve yarım bırakılmış sözdizimi tamamen onarıldı */}
                  <Route path="/hat-duzenle/:id" element={<RouteEdit />} />
                  
                  <Route path="/vehicles" element={<VehiclesList />} />
                  <Route path="/card-search" element={<CardSearch />} />
                </Routes>
              </main>

            </div>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;