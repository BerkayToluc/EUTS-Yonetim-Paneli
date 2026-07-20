using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;

namespace EutsYonetimPaneli.API.Controllers
{
    // React'ten gelen yeni araç verisini karşılayacak model sınıfımız
    public class YeniAracModel
    {
        public string Plaka { get; set; }
        public int Kapasite { get; set; }
        public int AktifHatId { get; set; }
    }

    [Route("api/[controller]")]
    [ApiController]
    public class VehiclesController : ControllerBase
    {
        private readonly string _connectionString;

        public VehiclesController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection");
        }

        // 1. Araçları ve Performanslarını Getirme (GET)
        [HttpGet]
        public IActionResult GetVehicles()
        {
            using (var connection = new SqlConnection(_connectionString))
            {
                try
                {
                    // SİLME İŞLEMİ İÇİN a.AracID EKLENDİ VE GROUP BY'A DAHİL EDİLDİ
                    string sqlSorgusu = @"
                        SELECT 
                            a.AracID, 
                            a.Plaka,
                            h.HatKodu,
                            h.HatAdi,
                            ISNULL(h.HatKodu + ' - ' + h.HatAdi, 'Hatta Atanmamış') AS HatBilgisi,
                            COUNT(b.BinisID) AS GunlukYolcu,
                            ISNULL(SUM(b.AlinanUcret), 0) AS GunlukGelir
                        FROM Araclar a
                        LEFT JOIN Hatlar h ON a.AktifHatID = h.HatID
                        LEFT JOIN Binisler b 
                            ON a.AracID = b.AracID 
                            AND CAST(b.BinisZamani AS DATE) = CAST(GETDATE() AS DATE)
                        WHERE a.AktifMi = 1
                        GROUP BY a.AracID, a.Plaka, h.HatKodu, h.HatAdi
                        ORDER BY a.Plaka";

                    var aracListesi = connection.Query(sqlSorgusu).ToList();

                    return Ok(aracListesi);
                }
                catch (Exception ex)
                {
                    return StatusCode(500, new { Mesaj = "Araç listesi getirilirken hata oluştu.", HataDetayi = ex.Message });
                }
            }
        }

        // 2. Yeni Araç Ekleme (POST)
        [HttpPost]
        public IActionResult AddVehicle([FromBody] YeniAracModel yeniArac)
        {
            using (var connection = new SqlConnection(_connectionString))
            {
                try
                {
                    string sql = @"
                        INSERT INTO Araclar (Plaka, Kapasite, AktifHatID, AktifMi) 
                        VALUES (@Plaka, @Kapasite, @AktifHatId, 1)";

                    connection.Execute(sql, new { Plaka = yeniArac.Plaka, Kapasite = yeniArac.Kapasite, AktifHatId = yeniArac.AktifHatId });

                    return Ok(new { Mesaj = "Yeni araç filoya başarıyla eklendi." });
                }
                catch (Exception ex)
                {
                    return StatusCode(500, new { Mesaj = "Araç eklenirken hata oluştu.", HataDetayi = ex.Message });
                }
            }
        }

        // 3. Araç Silme / Pasife Çekme (DELETE)
        [HttpDelete("{id}")]
        public IActionResult DeleteVehicle(int id)
        {
            using (var connection = new SqlConnection(_connectionString))
            {
                try
                {
                    // Soft Delete: Veritabanından tamamen silmek (Hard Delete) riskli olduğu için AktifMi = 0 yapıyoruz.
                    string sql = "UPDATE Araclar SET AktifMi = 0 WHERE AracID = @Id";
                    var affectedRows = connection.Execute(sql, new { Id = id });

                    if (affectedRows == 0) return NotFound(new { Mesaj = "Silinecek araç bulunamadı." });

                    return Ok(new { Mesaj = "Araç başarıyla filodan çıkarıldı." });
                }
                catch (Exception ex)
                {
                    return StatusCode(500, new { Mesaj = "Araç silinirken hata oluştu.", HataDetayi = ex.Message });
                }
            }
        }
    }
}