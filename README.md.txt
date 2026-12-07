# EÜTS (Elektronik Ücret Toplama Sistemi) Yönetim Paneli 

Bu proje, toplu taşıma araçlarının günlük biniş, hasılat, yoğunluk ve güzergah performanslarını anlık olarak takip etmek, yönetmek ve raporlamak amacıyla geliştirilmiş full-stack bir otomasyon sistemidir. 

## 🚀 Kullanılan Teknolojiler
* **Frontend:** React.js, Tailwind CSS, Recharts, jsPDF & SheetJS
* **Backend:** C# ASP.NET Core Web API
* **Veritabanı:** Microsoft SQL Server
* **ORM:** Dapper
* **Güvenlik:** JWT (JSON Web Token) tabanlı kimlik doğrulama

## 🎯 Temel Özellikler
* Güvenli Yönetici Girişi (JWT)
* Dashboard (Anlık istatistikler)
* Hat ve Araç Yönetimi (Ekle/Düzenle/Sil)
* Kart Sorgulama
* Kurumsal Raporlama (Excel ve PDF)

---

## 🛠️ Kurulum Dokümanı (Local Çalıştırma)

### 1. Veritabanı Kurulumu
1. SQL Server Management Studio (SSMS) uygulamasını açın.
2. `Database` klasörü içindeki `EUTS_Veritabani.bak` dosyası ile veritabanını "Restore" yapın.

### 2. Backend (Web API) Kurulumu
1. `Backend` klasöründeki `EutsYonetimPaneli.API.slnx` dosyasını Visual Studio ile açın.
2. Projeyi derleyin (Build Solution) ve F5 ile çalıştırın.

### 3. Frontend (React) Kurulumu
1. Terminalde `Frontend` klasörüne girin.
2. `npm install` komutu ile paketleri yükleyin.
3. `npm run dev` komutu ile arayüzü başlatın.
4. **Giriş Bilgileri:** Depoda tutulmaz. Backend'i çalıştırmadan önce kendi değerlerinle ayarla (bkz. aşağıdaki "Gizli Ayarlar").

### 4. Gizli Ayarlar (giriş bilgisi ve JWT anahtarı)
Yönetici kullanıcı adı, şifresi ve JWT imza anahtarı koda yazılmaz. `Backend` (API) klasöründe şu iki yoldan biriyle ver:

```bash
# user-secrets ile
dotnet user-secrets set "Auth:Username" "<kullanici-adi>"
dotnet user-secrets set "Auth:Password" "<sifre>"
dotnet user-secrets set "Auth:JwtKey" "<en-az-32-karakterlik-rastgele-anahtar>"
```

```bash
# veya ortam değişkenleriyle
export Auth__Username="<kullanici-adi>"
export Auth__Password="<sifre>"
export Auth__JwtKey="<en-az-32-karakterlik-rastgele-anahtar>"
```
