<#
  Deja listo en el IIS del servidor el sitio de memitosoftware.com.uy (TesterBlazor). Lo corre el workflow
  dotnet-desktop.yml por SSH antes de desplegar, así:

    powershell -NoProfile -ExecutionPolicy Bypass -File <script>.ps1

  Es idempotente: crea la carpeta, el app pool (sin código administrado) y el sitio si no existen, con http en el
  80 para memitosoftware.com.uy y www. Si todavía no hay https y el DNS ya apunta al servidor, pide el certificado
  de Let's Encrypt con el win-acme de Subastap (C:\Subastap\win-acme), que queda en la renovación automática.
  Se borra a sí mismo al terminar. No toca los sitios de Subastap ni de PatitasEnFoco. Si algo del https falla, avisa pero no corta el despliegue.
#>
param(
    [string]$Dominio = 'memitosoftware.com.uy',
    [string]$Carpeta = 'C:\pub_lib\memitosoftware',
    [string]$Sitio = 'MemitoSoftware',
    [string]$Correo = 'ramiro@memitosoftware.com.uy',
    [string]$IpPublica = '179.27.97.155'
)
$ErrorActionPreference = 'Stop'
try {
    Import-Module WebAdministration
    $nombres = @($Dominio, "www.$Dominio")

    Get-Website | Where-Object Name -ne $Sitio | ForEach-Object {
        $s = $_
        $s.Bindings.Collection | Where-Object { $nombres -contains ($_.bindingInformation -split ':')[-1] } |
            ForEach-Object { throw "El sitio $($s.Name) ya usa $($_.bindingInformation)" }
    }

    if (-not (Test-Path $Carpeta)) { New-Item -ItemType Directory -Force -Path $Carpeta | Out-Null; Write-Host "Carpeta $Carpeta creada" }
    if (-not (Test-Path "IIS:\AppPools\$Sitio")) {
        New-WebAppPool -Name $Sitio | Out-Null
        Set-ItemProperty "IIS:\AppPools\$Sitio" -Name managedRuntimeVersion -Value ''
        Write-Host "App pool $Sitio creado"
    }
    if (-not (Get-Website -Name $Sitio -ErrorAction SilentlyContinue)) {
        New-Website -Name $Sitio -PhysicalPath $Carpeta -ApplicationPool $Sitio -Port 80 -HostHeader $Dominio | Out-Null
        Write-Host "Sitio $Sitio creado"
    }
    foreach ($n in $nombres) {
        if (-not (Get-WebBinding -Name $Sitio -Protocol http -Port 80 -HostHeader $n)) {
            New-WebBinding -Name $Sitio -Protocol http -Port 80 -IPAddress '*' -HostHeader $n
            Write-Host "Binding http $n agregado"
        }
    }
    if ((Get-WebsiteState -Name $Sitio).Value -ne 'Started') { Start-Website -Name $Sitio }

    if (Get-WebBinding -Name $Sitio -Protocol https) { Write-Host 'https ya configurado'; return }

    $dnsOk = $true
    foreach ($n in $nombres) {
        $ips = @(Resolve-DnsName $n -Type A -Server 8.8.8.8 -DnsOnly -ErrorAction SilentlyContinue | Where-Object Type -eq 'A' | ForEach-Object IPAddress)
        if ($ips -notcontains $IpPublica) { Write-Host "::warning::$n todavía no apunta a $IpPublica ($($ips -join ', ')); el https queda para el próximo despliegue"; $dnsOk = $false }
    }
    if (-not $dnsOk) { return }

    $wacs = 'C:\Subastap\win-acme\wacs.exe'
    if (-not (Test-Path $wacs)) { Write-Host "::warning::No está $wacs; el https queda pendiente"; return }
    $id = (Get-Website -Name $Sitio).Id
    & $wacs --source iis --siteid $id --host ($nombres -join ',') --installation iis --emailaddress $Correo --accepttos --closeonfinish
    if ($LASTEXITCODE -ne 0) { Write-Host "::warning::win-acme terminó con error ($LASTEXITCODE). Registro en C:\ProgramData\win-acme" }
    Get-WebBinding -Name $Sitio | ForEach-Object { Write-Host "  $($_.protocol) $($_.bindingInformation)" }
    return
}
finally {
    Remove-Item $PSCommandPath -Force -ErrorAction SilentlyContinue
}
