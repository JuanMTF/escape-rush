# Mira dentro de tavi.glb que animaciones/esqueleto lleva.
$raiz = 'C:\Manuales\Programar\Grado Superior\Semipresencial DAM\Programacion\Opencode pruebas\3D Juego'
$glb  = Join-Path $raiz 'public\modelos\tavi.glb'

if (-not (Test-Path $glb)) { Write-Host "NO EXISTE: $glb" -ForegroundColor Red; exit 1 }

$bytes = [System.IO.File]::ReadAllBytes($glb)
Write-Host ("Tamano: " + $bytes.Length + " bytes")

# El GLB lleva un JSON de cabecera: lo leemos para ver estructura real
$jsonLen = [BitConverter]::ToUInt32($bytes, 12)
$jsonTxt = [System.Text.Encoding]::UTF8.GetString($bytes, 20, $jsonLen)
$json = $jsonTxt | ConvertFrom-Json

Write-Host ("Nodes:     " + $json.meshes.Count + " mallas, " + $json.nodes.Count + " nodos")
Write-Host ("Materiales:" + $json.materials.Count)
Write-Host ("Animaciones:" + $json.animations.Count)
Write-Host ("Skins:     " + $json.skins.Count)

if ($json.animations.Count -gt 0) {
    Write-Host "Animaciones que lleva:" -ForegroundColor Cyan
    $json.animations | ForEach-Object { Write-Host ("  - " + $_.name) }
}
if ($json.skins.Count -gt 0) {
    Write-Host "Skinned (esqueleto): SI" -ForegroundColor Cyan
} else {
    Write-Host "Skinned (esqueleto): NO (malla estatica)" -ForegroundColor Yellow
}

# Nombres de nodos: para ver como esta montado
Write-Host "Primeros nodos:" -ForegroundColor Cyan
$json.nodes | Select-Object -First 40 | ForEach-Object {
    if ($_.name) { Write-Host ("  - " + $_.name) }
}
