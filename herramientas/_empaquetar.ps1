$raiz = 'C:\Manuales\Programar\Grado Superior\Semipresencial DAM\Programacion\Opencode pruebas\3D Juego'
$ins  = Join-Path $raiz 'herramientas\instalador'
$zip  = Join-Path $raiz 'herramientas\instalador-opencode-escape-rush.zip'

# Los scripts auxiliares son internos, no viajan en el paquete
Remove-Item -LiteralPath (Join-Path $ins '_comprobar.ps1') -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath (Join-Path $ins '_copiar.ps1')    -Force -ErrorAction SilentlyContinue

if (Test-Path $zip) { Remove-Item -LiteralPath $zip -Force }

Compress-Archive -Path (Join-Path $ins '*') -DestinationPath $zip -Force

Write-Host ''
Write-Host ('ZIP creado: ' + $zip)
Write-Host ('Tamano:     ' + [math]::Round((Get-Item $zip).Length / 1KB, 1) + ' KB')
Write-Host ''
Write-Host 'Contenido:' -ForegroundColor Cyan
Add-Type -AssemblyName System.IO.Compression.FileSystem
$arc = [System.IO.Compression.ZipFile]::OpenRead($zip)
$arc.Entries | Sort-Object FullName | ForEach-Object {
    Write-Host ('  {0,9}  {1}' -f $_.Length, $_.FullName)
}
$arc.Dispose()

# Comprobacion final: nada de secretos DENTRO del zip
Write-Host ''
$malos = 0
$arc2 = [System.IO.Compression.ZipFile]::OpenRead($zip)
foreach ($e in $arc2.Entries) {
    if ($e.FullName -match '\.(json|md|ps1|bat)$') {
        $leer = New-Object System.IO.StreamReader($e.Open())
        $txt = $leer.ReadToEnd(); $leer.Close()
        if ($txt -match 'sk-[A-Za-z0-9_]{15,}') {
            $malos++; Write-Host ('[FALLO] secreto en ' + $e.FullName) -ForegroundColor Red
        }
    }
}
$arc2.Dispose()
if ($malos -eq 0) { Write-Host '[OK] el ZIP esta limpio: ninguna clave API dentro' -ForegroundColor Green }
