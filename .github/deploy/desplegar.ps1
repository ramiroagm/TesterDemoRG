<#
  Despliega un paquete (zip) en el servidor. Lo usa el workflow dotnet-desktop.yml:
  el job copia por scp este script y el zip al home del usuario SSH y lo ejecuta asi:

    powershell -NoProfile -ExecutionPolicy Bypass -File <script>.ps1 -Zip <paquete>.zip -Destino C:\pub_lib\... [-Sitio <sitio IIS>] [-ExcluirArchivos web.config]

  Pasos: si hay -Sitio, pone app_offline.htm y detiene el app pool del sitio (espera a que quede Stopped);
  expande el zip en una carpeta temporal; robocopy /MIR /R:2 /W:3 /NFL /NDL /NP (las mismas opciones de antes),
  excluyendo app_offline.htm y los archivos pedidos; quita app_offline.htm y arranca el pool; borra zip, temporal
  y este script. Sale con codigo 1 si robocopy devuelve 8 o mas, o si algo falla.
#>
param(
    [Parameter(Mandatory = $true)][string]$Zip,
    [Parameter(Mandatory = $true)][string]$Destino,
    [string]$Sitio,
    [string[]]$ExcluirArchivos = @()
)

$ErrorActionPreference = 'Stop'

if (-not [System.IO.Path]::IsPathRooted($Zip)) { $Zip = Join-Path $PSScriptRoot $Zip }
$temporal = Join-Path $env:TEMP ("memito-deploy-" + [guid]::NewGuid().ToString('N'))
$offline = Join-Path $Destino 'app_offline.htm'
$pool = $null
$rc = 99
$fallo = $null

try {
    if (-not (Test-Path $Zip)) { throw "No existe el paquete $Zip" }

    if ($Sitio) {
        Import-Module WebAdministration
        $site = Get-Website -Name $Sitio
        if (-not $site) { throw "No existe el sitio IIS '$Sitio'" }
        $pool = $site.applicationPool
        Write-Host "Sitio $Sitio, app pool $pool"
    }

    Write-Host "Expandiendo $Zip"
    Expand-Archive -Path $Zip -DestinationPath $temporal -Force

    if (-not (Test-Path $Destino)) { New-Item -ItemType Directory -Path $Destino | Out-Null }

    if ($pool) {
        Set-Content -Path $offline -Value '<html><body><h1>Actualizando el sitio</h1><p>Vuelve en unos minutos.</p></body></html>' -Encoding UTF8
        if ((Get-WebAppPoolState -Name $pool).Value -ne 'Stopped') { Stop-WebAppPool -Name $pool }
        $limite = (Get-Date).AddSeconds(90)
        while ((Get-WebAppPoolState -Name $pool).Value -ne 'Stopped') {
            if ((Get-Date) -gt $limite) { throw "El app pool $pool no se detuvo en 90 segundos" }
            Start-Sleep -Seconds 2
        }
        Write-Host "App pool $pool detenido"
    }

    $excluir = @('app_offline.htm') + $ExcluirArchivos
    robocopy $temporal $Destino /MIR /R:2 /W:3 /NFL /NDL /NP /XF @excluir
    $rc = $LASTEXITCODE
    Write-Host "Robocopy termino con codigo $rc"
}
catch {
    $fallo = $_
}
finally {
    if ($pool) {
        try {
            if (Test-Path $offline) { Remove-Item $offline -Force }
            if ((Get-WebAppPoolState -Name $pool).Value -ne 'Started') { Start-WebAppPool -Name $pool }
            Write-Host "App pool $pool arrancado"
        }
        catch { Write-Host "No se pudo volver a arrancar el sitio: $_"; if (-not $fallo) { $fallo = $_ } }
    }
    Remove-Item $temporal -Recurse -Force -ErrorAction SilentlyContinue
    Remove-Item $Zip -Force -ErrorAction SilentlyContinue
    Remove-Item $PSCommandPath -Force -ErrorAction SilentlyContinue
}

if ($fallo) { Write-Host "ERROR: $fallo"; exit 1 }
if ($rc -ge 8) { Write-Host "ERROR: robocopy fallo con codigo $rc"; exit 1 }
Write-Host "Despliegue terminado en $Destino"
exit 0
