# Assemble the parts ChatGPT (signed out) sent, following its own instructions:
# part 1, then part 2 (which ends with </script>), then parts 3-6 pasted
# "inside the existing <script> section, immediately before </script>",
# then the closing tags exactly once.
$dir = $PSScriptRoot
$json = Get-Clipboard -Raw
if (-not $json.TrimStart().StartsWith('[')) { throw "Clipboard does not hold the parts JSON" }
Set-Content -Path "$dir\raw\parts.json" -Value $json -Encoding utf8 -NoNewline
$parts = $json | ConvertFrom-Json
for ($i = 0; $i -lt $parts.Count; $i++) {
  Set-Content -Path ("$dir\raw\part{0}.txt" -f ($i + 1)) -Value $parts[$i] -Encoding utf8 -NoNewline
  "part {0}: {1} chars, {2} lines" -f ($i + 1), $parts[$i].Length, ($parts[$i] -split "`n").Count
}
$p2 = $parts[1].TrimEnd()
if ($p2.EndsWith('</script>')) { $p2 = $p2.Substring(0, $p2.Length - '</script>'.Length).TrimEnd() }
$body = @($parts[0].TrimEnd(), $p2, $parts[2].TrimEnd(), $parts[3].TrimEnd(), $parts[4].TrimEnd(), $parts[5].TrimEnd(), $parts[6].Trim()) -join "`n`n"
Set-Content -Path "$dir\agent-explorer.html" -Value $body -Encoding utf8
"assembled: {0} chars, {1} lines" -f $body.Length, ($body -split "`n").Count
