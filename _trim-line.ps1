$p = Join-Path $PSScriptRoot 'index.html'
$enc = New-Object System.Text.UTF8Encoding $false
$a = [System.IO.File]::ReadAllLines($p, $enc)
for ($i = 0; $i -lt $a.Length; $i++) {
  $a[$i] = $a[$i].TrimEnd()
}
[System.IO.File]::WriteAllLines($p, $a, $enc)
