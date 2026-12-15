# Save the clipboard (code copied out of ChatGPT) as raw\<name>.txt, pull the
# HTML document out of it (ChatGPT sometimes wraps it in a Python script that
# writes the file), write free-account\<name>.html and run the static checks.
param([Parameter(Mandatory = $true)][string]$Name)
$dir = $PSScriptRoot
New-Item -ItemType Directory -Force "$dir\free-account" | Out-Null
$t = Get-Clipboard -Raw
Set-Content -Path "$dir\raw\$Name.txt" -Value $t -Encoding utf8 -NoNewline
$a = $t.IndexOf('<!DOCTYPE')
$b = $t.LastIndexOf('</html>')
if ($a -lt 0 -or $b -lt 0) { throw "No complete HTML document on the clipboard ($($t.Length) chars)" }
$html = $t.Substring($a, $b + 7 - $a)
Set-Content -Path "$dir\free-account\$Name.html" -Value $html -Encoding utf8
"{0}: clipboard {1} chars, html {2} chars, {3} lines" -f $Name, $t.Length, $html.Length, ($html -split "`n").Count
node "$dir\check.mjs" "$dir\free-account\$Name.html"
