param([Parameter(Mandatory)][string]$Folder,[Parameter(Mandatory)][string]$Archive)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = (Resolve-Path -LiteralPath $Folder).Path
$zip = [System.IO.Path]::GetFullPath($Archive)
$temp = $zip + '.new'
if (Test-Path -LiteralPath $temp) { throw 'Temporary archive already exists' }
[IO.Compression.ZipFile]::CreateFromDirectory($root,$temp,[IO.Compression.CompressionLevel]::Optimal,$true,[Text.Encoding]::UTF8)
$check = [IO.Compression.ZipFile]::OpenRead($temp)
try {
    foreach ($entry in $check.Entries) {
        if ($entry.FullName -match '(\.sqlite|\.db|\.log|\.bak|node_modules|\.git/|\.env|\.zip|auth\.json|config\.toml|\.jsonl)') { throw $entry.FullName }
        if ($entry.Name.Length -eq 0) {continue}
        if ($entry.Name -notmatch '^[a-zA-Z0-9_.-]+\.(cmd|cjs|mjs|yaml|md|json|txt)$') { throw $entry.FullName }
        $reader = [IO.StreamReader]::new($entry.Open(),[Text.Encoding]::UTF8)
        try { $body = $reader.ReadToEnd() } finally { $reader.Dispose() }
        if ($body -match '[a-z]:[\\/][a-zA-Z0-9_]+[\\/]|DT-[A-F0-9]{12}|DOT-(READY-)?[A-F0-9]{12}|chatgpt\.com/dots/[a-f0-9]{12}|127\.0\.0\.1:[0-9]+|sk-[a-zA-Z0-9_-]{20}|Bearer [^ ]{10}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}') { throw ('Private data check failed in '+$entry.FullName) }
        if ($zip -match 'Standalone' -and $body -match 'schlenk|project-team-pm|\.team[/\\]') {throw 'Unexpected PM dependency'}
    }
    Write-Output "Verified $($check.Entries.Count) archive entries"
} finally { $check.Dispose() }
Move-Item -LiteralPath $temp -Destination $zip -Force
Get-FileHash -LiteralPath $zip | Format-List
