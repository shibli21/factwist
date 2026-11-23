# Render check stills: .\stills.ps1 0 60 113 ...   then tile them into out\sheet.jpg
param([Parameter(ValueFromRemainingArguments = $true)][int[]]$Frames)
Set-Location $PSScriptRoot
$inputs = @()
foreach ($f in $Frames) {
  $name = 'out/still-{0:d3}.png' -f $f
  bunx remotion still src/index.jsx Clip $name --frame=$f --gl=angle --log=error | Out-Null
  if (-not (Test-Path $name)) { Write-Output "FAILED frame $f" } else { $inputs += @('-i', $name) }
}
$n = $Frames.Count
if ($n -gt 1) {
  $cols = [Math]::Min($n, 4); $rows = [Math]::Ceiling($n / $cols)
  $lay = (0..($n - 1) | ForEach-Object { '{0}_{1}' -f (($_ % $cols) * 540), ([Math]::Floor($_ / $cols) * 960) }) -join '|'
  $sc = (0..($n - 1) | ForEach-Object { "[$($_):v]scale=540:960[s$_]" }) -join ';'
  $ins = (0..($n - 1) | ForEach-Object { "[s$_]" }) -join ''
  ffmpeg -y -loglevel error @inputs -filter_complex "$sc;${ins}xstack=inputs=${n}:layout=$lay" -q:v 3 out/sheet.jpg
}
Write-Output "done $($Frames -join ',')"
