# Local QA archive only. Refuse to overwrite an existing build.
param([Parameter(Mandatory=$true)][string]$OutputArchive)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = $PSScriptRoot
$dest = [System.IO.Path]::GetFullPath($OutputArchive)
if ([System.IO.Path]::GetExtension($dest) -ne '.zip') { throw 'Expected a .zip path' }
$files = [ordered]@{}
foreach ($name in @('index.html','board.js','room.js','icon.svg','manifest.json','portraits.png','station.png','style.css','clues.css','cast-batches.css','story-tree.css','handoff.css','boss.css','server.cjs','启动白板.cmd','战术演练.html','群战指南.md','使用说明.md','进度与计划.md')) {
 $files[$name] = Join-Path $root $name
}
$research = Join-Path (Split-Path $root -Parent) '投骰研究'
foreach ($name in @('obr-d6/d6.glb','obr-d6/LICENSE','package/LICENSE','来源.md')) {
 $files['licenses/'+$name] = Join-Path $research $name
}
$hashes = foreach ($name in $files.Keys) {
 $path = $files[$name]
 if (!(Test-Path -LiteralPath $path -PathType Leaf)) { throw "Missing $path" }
 ((Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash + '  ' + $name)
}
$zip = [IO.Compression.ZipFile]::Open($dest,[IO.Compression.ZipArchiveMode]::Create)
try {
 foreach ($name in $files.Keys) {
  [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$files[$name],$name)
 }
 $writer = [IO.StreamWriter]::new($zip.CreateEntry('SHA256SUMS.txt').Open())
 try { foreach ($line in $hashes) { $writer.WriteLine($line) } } finally { $writer.Dispose() }
} finally { $zip.Dispose() }
$zip = [IO.Compression.ZipFile]::OpenRead($dest)
try {
 if ($zip.Entries.Count -ne $files.Count + 1) { throw 'Unexpected archive contents' }
 foreach ($name in $files.Keys) {
  $stream = $zip.GetEntry($name).Open()
  try {
   $actual = (Get-FileHash -InputStream $stream -Algorithm SHA256).Hash
   if ($hashes -notcontains ($actual+'  '+$name)) { throw "Hash mismatch $name" }
  } finally { $stream.Dispose() }
 }
} finally { $zip.Dispose() }
Get-FileHash -LiteralPath $dest -Algorithm SHA256
