using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace EutsYonetimPaneli.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        // React'ten gelecek giriş bilgileri için basit bir model
        public class LoginModel
        {
            public string Username { get; set; }
            public string Password { get; set; }
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginModel login)
        {
            // Basitlik adına Admin şifresini burada kontrol ediyoruz. 
            // (İleride bunu Dapper ile Kullanicilar tablosundan çekebilirsin)
            if (login.Username == "admin" && login.Password == "euts2026")
            {
                // Şifre doğruysa Token üretiyoruz
                var tokenHandler = new JwtSecurityTokenHandler();

                // Güvenlik anahtarı (Gerçek projelerde appsettings.json'da tutulur, şimdilik burada)
                var key = Encoding.ASCII.GetBytes("EUTS_Cok_Gizli_Ve_Uzun_Bir_Guvenlik_Anahtari_2026");

                var tokenDescriptor = new SecurityTokenDescriptor
                {
                    Subject = new ClaimsIdentity(new Claim[]
                    {
                        new Claim(ClaimTypes.Name, login.Username),
                        new Claim(ClaimTypes.Role, "Admin")
                    }),
                    Expires = DateTime.UtcNow.AddHours(2), // Token 2 saat geçerli
                    SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
                };

                var token = tokenHandler.CreateToken(tokenDescriptor);

                return Ok(new
                {
                    Token = tokenHandler.WriteToken(token),
                    Mesaj = "Giriş Başarılı"
                });
            }

            return Unauthorized(new { Mesaj = "Kullanıcı adı veya şifre hatalı!" });
        }
    }
}