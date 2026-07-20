using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Dapper;

namespace EutsYonetimPaneli.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DashboardController : ControllerBase
    {
        private readonly string _connectionString;

        // appsettings.json dosyasındaki bağlantı adresini buraya çekiyoruz
        public DashboardController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection");
        }

        [HttpGet]
        public IActionResult GetDashboard()
        {
            // Veritabanına anlık kapı açıyoruz
            using (var connection = new SqlConnection(_connectionString))
            {
                try
                {
                    // Yazdığımız Stored Procedure'ü çalıştır ve ilk satırı al
                    var veriler = connection.QueryFirstOrDefault(
                        "sp_DashboardVerileriniGetir",
                        commandType: System.Data.CommandType.StoredProcedure);

                    // Bağlantı başarılıysa ve veri geldiyse 200 OK ile dön
                    return Ok(veriler);
                }
                catch (Exception ex)
                {
                    // BAĞLANTI KONTROLÜ BURADA: Eğer SQL'e bağlanamazsa buraya düşecek
                    // ve bize hatanın ne olduğunu söyleyecek
                    return StatusCode(500, new { Mesaj = "Veritabanına bağlanılamadı!", HataDetayi = ex.Message });
                }
            }
        }
    }
}