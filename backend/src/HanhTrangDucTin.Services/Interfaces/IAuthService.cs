using HanhTrangDucTin.Services.DTOs.Auth;

namespace HanhTrangDucTin.Services.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> LoginAsync(LoginRequestDto request);
    Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request);
}
