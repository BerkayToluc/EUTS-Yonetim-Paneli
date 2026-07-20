using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;

namespace EutsYonetimPaneli.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RoutesController : ControllerBase
    {
        private readonly string _connectionString;

        public RoutesController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection");
        }

        // 1. Hat Listesi Ucu (GET /api/Routes)
        [HttpGet]
        public IActionResult GetRoutes()
        {
            using (var connection = new SqlConnection(_connectionString))
            {
                try
                {
                    // Hat Kodu, Hat Adı, Günlük Biniş ve Günlük Gelir verilerini hesaplayan sorgu
                    string sqlSorgusu = @"
                        SELECT 
                            h.HatID,
                            h.HatKodu,
                            h.HatAdi,
                            COUNT(b.BinisID) AS GunlukBinis,
                            ISNULL(SUM(b.AlinanUcret), 0) AS GunlukGelir
                        FROM Hatlar h
                        LEFT JOIN Binisler b 
                            ON h.HatID = b.HatID 
                            AND CAST(b.BinisZamani AS DATE) = CAST(GETDATE() AS DATE)
                        WHERE h.AktifMi = 1
                        GROUP BY h.HatID, h.HatKodu, h.HatAdi
                        ORDER BY h.HatKodu";

                    var hatListesi = connection.Query(sqlSorgusu).ToList();

                    return Ok(hatListesi);
                }
                catch (Exception ex)
                {
                    return StatusCode(500, new { Mesaj = "Hat listesi getirilirken bir hata oluştu.", HataDetayi = ex.Message });
                }
            }
        }

        // 2. Hat Detay Sayfası Ucu (GET /api/Routes/{id})
        [HttpGet("{id}")]
        public IActionResult GetRouteDetail(int id)
        {
            using (var connection = new SqlConnection(_connectionString))
            {
                try
                {
                    // 1. Hat Temel Bilgileri ve Toplam Biniş
                    string sqlHat = @"
                        SELECT 
                            HatKodu, 
                            HatAdi, 
                            (SELECT COUNT(*) FROM Binisler 
                            WHERE HatID = @Id 
                            AND CAST(BinisZamani AS DATE) = CAST(GETDATE() AS DATE)) AS ToplamBinis
                        FROM Hatlar 
                        WHERE HatID = @Id";
                    var hatDetay = connection.QueryFirstOrDefault(sqlHat, new { Id = id });

                    if (hatDetay == null)
                        return NotFound(new { Mesaj = "Belirtilen hat bulunamadı." });

                    // 2. Bu Hatta Çalışan Aktif Araçlar
                    string sqlAraclar = "SELECT Plaka, Kapasite FROM Araclar WHERE AktifHatID = @Id AND AktifMi = 1";
                    var araclar = connection.Query(sqlAraclar, new { Id = id }).ToList();

                    // 3. Duraklar (Dokümanda istenen durak listesi)
                    string sqlDuraklar = "SELECT DurakAdi FROM Duraklar WHERE AktifMi = 1";
                    var duraklar = connection.Query(sqlDuraklar).ToList();

                    // 4. Saatlik Biniş Grafiği (Bugünün verisi üzerinden saat bazlı gruplama ve 08:00 formatı)
                    string sqlSaatlik = @"
                        SELECT 
                            RIGHT('0' + CAST(DATEPART(HOUR, BinisZamani) AS VARCHAR(2)), 2) + ':00' AS Saat,
                            COUNT(BinisID) AS Binis
                        FROM Binisler
                        WHERE HatID = @Id AND CAST(BinisZamani AS DATE) = CAST(GETDATE() AS DATE)
                        GROUP BY DATEPART(HOUR, BinisZamani)
                        ORDER BY Saat";
                    var saatlikGrafik = connection.Query(sqlSaatlik, new { Id = id }).ToList();

                    // React tarafındaki RouteDetail.jsx ile BİREBİR aynı değişken isimleriyle dönüyoruz
                    return Ok(new
                    {
                        HatBilgisi = hatDetay,
                        Araclar = araclar,
                        Duraklar = duraklar,
                        ToplamBinis = hatDetay.ToplamBinis,
                        Grafik = saatlikGrafik
                    });
                }
                catch (Exception ex)
                {
                    return StatusCode(500, new { Mesaj = "Hat detayı getirilirken hata oluştu.", HataDetayi = ex.Message });
                }
            }
        }

        // 3. Performans Raporu Ucu (GET /api/Routes/performans-raporu)
        [HttpGet("performans-raporu")]
        public IActionResult GetPerformansRaporu()
        {
            using (var connection = new SqlConnection(_connectionString))
            {
                try
                {
                    // Dapper ile Stored Procedure çağırmak için CommandType belirtmemiz yeterlidir.
                    var rapor = connection.Query(
                        "sp_GunlukHatPerformansRaporu",
                        commandType: System.Data.CommandType.StoredProcedure
                    ).ToList();

                    if (rapor.Count == 0)
                    {
                        return NotFound(new { Mesaj = "Gösterilecek rapor verisi bulunamadı." });
                    }

                    return Ok(rapor);
                }
                catch (Exception ex)
                {
                    return StatusCode(500, new { Mesaj = "Performans raporu çekilirken hata oluştu.", HataDetayi = ex.Message });
                }
            }
        }

        // Frontend'den gelecek veriyi karşılayacak model
        public class YeniHatModel
        {
            public string HatKodu { get; set; }
            public string HatAdi { get; set; }
        }

        // 4. Yeni Hat Ekleme Ucu (POST /api/Routes)
        [HttpPost]
        public IActionResult AddRoute([FromBody] YeniHatModel yeniHat)
        {
            using (var connection = new SqlConnection(_connectionString))
            {
                try
                {

                    string sql = @"
                        INSERT INTO Hatlar (HatKodu, HatAdi, AktifMi) 
                        VALUES (@HatKodu, @HatAdi, 1)";

                    connection.Execute(sql, new { HatKodu = yeniHat.HatKodu, HatAdi = yeniHat.HatAdi });

                    return Ok(new { Mesaj = "Yeni hat başarıyla eklendi." });
                }
                catch (Exception ex)
                {
                    return StatusCode(500, new { Mesaj = "Hat eklenirken veritabanı hatası oluştu.", HataDetayi = ex.Message });
                }
            }
        }

        [HttpDelete("{id}")]
        public IActionResult DeleteRoute(int id)
        {
            using (var connection = new SqlConnection(_connectionString))
            {
                try
                {

                    string sql = "UPDATE Hatlar SET AktifMi = 0 WHERE HatID = @Id";
                    var affectedRows = connection.Execute(sql, new { Id = id });

                    if (affectedRows == 0) return NotFound(new { Mesaj = "Silinecek hat bulunamadı." });

                    return Ok(new { Mesaj = "Hat başarıyla silindi." });
                }
                catch (Exception ex)
                {
                    return StatusCode(500, new { Mesaj = "Hat silinirken hata oluştu.", HataDetayi = ex.Message });
                }
            }
        }

        // 7. Hat Güncelleme Ucu (PUT /api/Routes/{id})
        [HttpPut("{id}")]
        public IActionResult UpdateRoute(int id, [FromBody] YeniHatModel guncelHat)
        {
            using (var connection = new SqlConnection(_connectionString))
            {
                try
                {
                    // Hattın Kodu ve Adını güncelleyen SQL Sorgusu
                    string sql = @"
                        UPDATE Hatlar 
                        SET HatKodu = @HatKodu, HatAdi = @HatAdi 
                        WHERE HatID = @Id";

                    var affectedRows = connection.Execute(sql, new { HatKodu = guncelHat.HatKodu, HatAdi = guncelHat.HatAdi, Id = id });

                    if (affectedRows == 0) return NotFound(new { Mesaj = "Güncellenecek hat bulunamadı." });

                    return Ok(new { Mesaj = "Hat başarıyla güncellendi." });
                }
                catch (Exception ex)
                {
                    return StatusCode(500, new { Mesaj = "Hat güncellenirken hata oluştu.", HataDetayi = ex.Message });
                }
            }
        }

        [HttpPost("generate-fake")]
        public IActionResult GenerateFakeData()
        {
            using (var connection = new SqlConnection(_connectionString))
            {
                try
                {

                    string sql = @"
                        INSERT INTO Hatlar (HatKodu, HatAdi, AktifMi) 
                        VALUES 
                        ('TEST-' + CAST(ABS(CHECKSUM(NEWID()) % 100) AS VARCHAR), 'Deneme Güzergahı ' + CAST(ABS(CHECKSUM(NEWID()) % 1000) AS VARCHAR), 1),
                        ('FAKE-' + CAST(ABS(CHECKSUM(NEWID()) % 100) AS VARCHAR), 'Test Hattı ' + CAST(ABS(CHECKSUM(NEWID()) % 1000) AS VARCHAR), 1),
                        ('MOCK-' + CAST(ABS(CHECKSUM(NEWID()) % 100) AS VARCHAR), 'Sahte Veri Hattı ' + CAST(ABS(CHECKSUM(NEWID()) % 1000) AS VARCHAR), 1)";

                    connection.Execute(sql);

                    return Ok(new { Mesaj = "3 adet sahte hat başarıyla eklendi." });
                }
                catch (Exception ex)
                {
                    return StatusCode(500, new { Mesaj = "Sahte veri üretilirken hata oluştu.", HataDetayi = ex.Message });
                }
            }
        }
    }
}