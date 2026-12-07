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
        private readonly IConfiguration _config;

        public AuthController(IConfiguration configuration)
        {
            _config = configuration;
        }

        // React'ten gelecek giriş bilgileri için basit bir model
        public class LoginModel
        {
            public string Username { get; set; }
            public string Password { get; set; }
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginModel login)
        {
            // Giriş bilgileri ve JWT anahtarı koda yazılmaz; ortam değişkeni veya user-secrets ile verilir:
            // Auth__Username, Auth__Password, Auth__JwtKey (en az 32 karakter)
            var adminUser = _config["Auth:Username"];
            var adminPass = _config["Auth:Password"];
            var jwtKey = _config["Auth:JwtKey"];

            if (string.IsNullOrEmpty(adminUser) || string.IsNullOrEmpty(adminPass) || string.IsNullOrEmpty(jwtKey) || jwtKey.Length < 32)
            {
                return StatusCode(500, new { Mesaj = "Sunucuda giriş ayarları yapılmamış (Auth:Username, Auth:Password, Auth:JwtKey)." });
            }

            if (login.Username == adminUser && login.Password == adminPass)
            {
                // Şifre doğruysa Token üretiyoruz
                var tokenHandler = new JwtSecurityTokenHandler();

                var key = Encoding.UTF8.GetBytes(jwtKey);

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