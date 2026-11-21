using System.Security.Claims;

namespace HanhTrangDucTin.Api.Extensions;

public static class ClaimsPrincipalExtensions
{
    public static Guid? GetUserId(this ClaimsPrincipal user)
    {
        if (user == null || !user.Identity?.IsAuthenticated == true)
        {
            return null;
        }

        var idClaim = user.FindFirst(ClaimTypes.NameIdentifier) ?? user.FindFirst("userId");
        if (idClaim != null && Guid.TryParse(idClaim.Value, out var guid))
        {
            return guid;
        }

        return null;
    }
}
