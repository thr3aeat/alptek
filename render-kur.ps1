# Alp Tek'i yeni Render hesabına kurar. Çalıştır: powershell -ExecutionPolicy Bypass -File render-kur.ps1
$ErrorActionPreference = 'Stop'
$sec = Read-Host 'Render API anahtarini yapistir (ekranda gorunmez)' -AsSecureString
$key = [System.Net.NetworkCredential]::new('', $sec).Password
$h = @{ Authorization = "Bearer $key"; Accept = 'application/json'; 'Content-Type' = 'application/json' }
$api = 'https://api.render.com/v1'

$owners = Invoke-RestMethod "$api/owners?limit=20" -Headers $h
$owner = $owners[0].owner
Write-Host "Hesap: $($owner.name) ($($owner.id))" -ForegroundColor Cyan

$body = @{
  type = 'static_site'; name = 'alptek'; ownerId = $owner.id
  repo = 'https://github.com/thr3aeat/alptek'; branch = 'main'; autoDeploy = 'yes'
  envVars = @(@{ key = 'SITE_URL'; value = 'https://alp.my.to' })
  serviceDetails = @{ buildCommand = 'node build.js'; publishPath = 'dist' }
} | ConvertTo-Json -Depth 5
try { $svc = Invoke-RestMethod "$api/services" -Method Post -Headers $h -Body $body }
catch {
  Write-Host "Servis olusturulamadi: $($_.ErrorDetails.Message)" -ForegroundColor Red
  Write-Host 'Yeni Render hesabinda GitHub bagli mi ve thr3aeat/alptek deposuna erisim izni var mi kontrol et.' -ForegroundColor Yellow
  exit 1
}
$id = $svc.service.id
Write-Host "Servis olustu: $($svc.service.serviceDetails.url)  (id: $id)" -ForegroundColor Green

try {
  Invoke-RestMethod "$api/services/$id/custom-domains" -Method Post -Headers $h -Body (@{ name = 'alp.my.to' } | ConvertTo-Json) | Out-Null
  Write-Host 'alp.my.to alan adi eklendi.' -ForegroundColor Green
} catch {
  Write-Host "Alan adi eklenemedi: $($_.ErrorDetails.Message)" -ForegroundColor Yellow
  Write-Host 'Eski servisten alp.my.to alan adini kaldirdiktan sonra yeni serviste Settings > Custom Domains bolumunden ekle.' -ForegroundColor Yellow
}
Write-Host "Panel: https://dashboard.render.com/static/$id"
