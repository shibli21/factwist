$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$line=(Get-Content -Raw -Encoding utf8 story.txt).Trim()
if (!(Test-Path bright.mp3)) {
    $account=elevenlabs user subscription get | ConvertFrom-Json
    if (($account.character_limit-$account.character_count) -lt $line.Length) {throw 'Insufficient ElevenLabs credits'}
    $voices=(elevenlabs voices search --page-size 100 | ConvertFrom-Json).voices
    $id=@('Ex4Kn9ci7BFQoMq1Chgk','dYgy33S1ge7Kv5doLfYU') | Where-Object { $_ -in $voices.voice_id } | Select-Object -First 1
    if (!$id) {throw 'Bright and Bright 2 are unavailable'}
    $result=elevenlabs text-to-speech convert_with_timestamps --voice-id $id --text $line --model-id eleven_v4 --output-format mp3_44100_128 | ConvertFrom-Json
    if (!$result.audio_base64) {throw $result.error.details.detail.status}
    $result.alignment | ConvertTo-Json -Depth 5 | Set-Content alignment.json -Encoding utf8
    [IO.File]::WriteAllBytes((Join-Path $PWD 'bright.mp3'),[Convert]::FromBase64String($result.audio_base64))
    Set-Content voice-id.txt $id
}
python audio.py
if($LASTEXITCODE) {throw 'Audio failed'}
python render.py
if($LASTEXITCODE) {throw 'Render failed'}
