using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;

namespace EutsYonetimPaneli.API.Controllers
{
    // Dokümandaki /card rotasına uymak için Route kısmını özelleştirdik
    [Route("api/card")]
    [ApiController]
    public class CardsController : ControllerBase
    {
        private readonly string _connectionString;

        public CardsController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection");
        }

        [HttpGet("{cardNo}")]
        public IActionResult GetCardHistory(string cardNo)
        {
            using (var connection = new SqlConnection(_connectionString))
            {
                try
                {
                    // Kart numarası ile son 20 kullanımı getiren sorgu
                    string sqlSorgusu = @"
                        SELECT TOP 20
                            b.BinisZamani,
                            b.AlinanUcret,
                            k.TipAdi AS KartTipi,
                            ISNULL(h.HatKodu, 'Bilinmiyor') AS HatKodu,
                            ISNULL(a.Plaka, 'Bilinmiyor') AS Plaka
                        FROM Binisler b
                        INNER JOIN KartTipleri k ON b.KartTipID = k.KartTipID
                        LEFT JOIN Hatlar h ON b.HatID = h.HatID
                        LEFT JOIN Araclar a ON b.AracID = a.AracID
                        WHERE b.KartNumarasi = @CardNo
                        ORDER BY b.BinisZamani DESC";

                    var kullanimGecmisi = connection.Query(sqlSorgusu, new { CardNo = cardNo }).ToList();

                    if (kullanimGecmisi.Count == 0)
                    {
                        return NotFound(new { Mesaj = "Bu karta ait biniş kaydı bulunamadı." });
                    }

                    return Ok(kullanimGecmisi);
                }
                catch (Exception ex)
                {
                    return StatusCode(500, new { Mesaj = "Kart geçmişi getirilirken hata oluştu.", HataDetayi = ex.Message });
                }
            }
        }
    }
}