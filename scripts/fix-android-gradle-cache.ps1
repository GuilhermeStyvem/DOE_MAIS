$ErrorActionPreference = 'Stop'

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$gradleHome = Join-Path $env:USERPROFILE '.gradle-doe-mais'
$gradleWrapper = Join-Path $projectRoot 'android\gradlew.bat'
$nodeModules = Join-Path $projectRoot 'node_modules'

if (-not (Test-Path -LiteralPath $gradleWrapper -PathType Leaf)) {
    throw "Gradle wrapper nao encontrado: $gradleWrapper"
}

# Keep Expo and the Gradle wrapper on the same persistent short Windows cache.
$env:GRADLE_USER_HOME = $gradleHome
New-Item -ItemType Directory -Path $gradleHome -Force | Out-Null
Write-Host "Usando cache Gradle curto: $gradleHome"

# Stop daemons that may still be using the previous cache location.
& $gradleWrapper --stop

# Native CMake/Ninja caches can retain paths from the old Gradle home.
$cmakeCaches = @()
$appCmakeCache = Join-Path $projectRoot 'android\app\.cxx'
if (Test-Path -LiteralPath $appCmakeCache -PathType Container) {
    $cmakeCaches += Get-Item -LiteralPath $appCmakeCache
}
if (Test-Path -LiteralPath $nodeModules -PathType Container) {
    $cmakeCaches += Get-ChildItem -LiteralPath $nodeModules -Directory -Filter '.cxx' -Recurse -ErrorAction SilentlyContinue
}

foreach ($cache in ($cmakeCaches | Sort-Object FullName -Descending -Unique)) {
    Remove-Item -LiteralPath $cache.FullName -Recurse -Force
    Write-Host "Cache CMake removido: $($cache.FullName)"
}

Write-Host 'Cache preparado. Agora rode: npx expo run:android'
