using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using HanhTrangDucTin.Data.Context;
using HanhTrangDucTin.Data.Entities;
using HanhTrangDucTin.Data.Enums;
using HanhTrangDucTin.Services.DTOs.Auth;
using HanhTrangDucTin.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace HanhTrangDucTin.Services.Implementations;

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthService(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    public async Task<AuthResponseDto> LoginAsync(LoginRequestDto request)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Username.ToLower() == request.Username.Trim().ToLower());

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            throw new UnauthorizedAccessException("Tên đăng nhập hoặc mật khẩu không chính xác.");
        }

        return GenerateAuthResponse(user);
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request)
    {
        var username = request.Username.Trim().ToLower();
        var exists = await _context.Users.AnyAsync(u => u.Username.ToLower() == username);

        if (exists)
        {
            throw new InvalidOperationException("Tên đăng nhập này đã có người sử dụng. Vui lòng chọn tên khác.");
        }

        var newUser = new User
        {
            Id = Guid.NewGuid(),
            Username = request.Username.Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            SaintName = request.SaintName.Trim(),
            FullName = request.FullName.Trim(),
            Role = UserRole.ThieuNhi, // Mặc định role là Thiếu nhi
            Branch = request.Branch ?? TnttBranch.ThieuNhi,
            ClassId = request.ClassId,
            CreatedAt = DateTime.UtcNow
        };

        await _context.Users.AddAsync(newUser);
        await _context.SaveChangesAsync();

        return GenerateAuthResponse(newUser);
    }

    private AuthResponseDto GenerateAuthResponse(User user)
    {
        var jwtSettings = _configuration.GetSection("JwtSettings");
        var secretKey = jwtSettings["SecretKey"] ?? "Default_Secret_Key_For_Hanh_Trang_Duc_Tin_2025_Luce!";
        var issuer = jwtSettings["Issuer"] ?? "HanhTrangDucTinApi";
        var audience = jwtSettings["Audience"] ?? "HanhTrangDucTinClient";
        var expiryDays = int.TryParse(jwtSettings["ExpiryDays"], out var days) ? days : 7;

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var expiresAt = DateTime.UtcNow.AddDays(expiryDays);

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new("userId", user.Id.ToString()),
            new(ClaimTypes.Name, user.Username),
            new("username", user.Username),
            new("fullName", user.FullName),
            new("saintName", user.SaintName ?? ""),
            new(ClaimTypes.Role, user.Role.ToString()),
            new("role", user.Role.ToString()),
            new("branch", user.Branch?.ToString() ?? "")
        };

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Expires = expiresAt,
            Issuer = issuer,
            Audience = audience,
            SigningCredentials = creds
        };

        var tokenHandler = new JwtSecurityTokenHandler();
        var token = tokenHandler.CreateToken(tokenDescriptor);
        var tokenString = tokenHandler.WriteToken(token);

        return new AuthResponseDto
        {
            Token = tokenString,
            ExpiresAt = expiresAt,
            User = new UserDto
            {
                Id = user.Id,
                Username = user.Username,
                SaintName = user.SaintName ?? string.Empty,
                FullName = user.FullName,
                Role = user.Role,
                Branch = user.Branch
            }
        };
    }
}
