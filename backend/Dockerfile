FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["src/HanhTrangDucTin.Api/HanhTrangDucTin.Api.csproj", "src/HanhTrangDucTin.Api/"]
COPY ["src/HanhTrangDucTin.Services/HanhTrangDucTin.Services.csproj", "src/HanhTrangDucTin.Services/"]
COPY ["src/HanhTrangDucTin.Data/HanhTrangDucTin.Data.csproj", "src/HanhTrangDucTin.Data/"]
RUN dotnet restore "src/HanhTrangDucTin.Api/HanhTrangDucTin.Api.csproj"

COPY . .
WORKDIR "/src/src/HanhTrangDucTin.Api"
RUN dotnet publish "HanhTrangDucTin.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "HanhTrangDucTin.Api.dll"]
