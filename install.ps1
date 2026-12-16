#
# One-line installer for Windows (PowerShell):
#
#   irm https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.ps1 | iex
#
# With options:
#
#   & ([scriptblock]::Create((irm https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main/install.ps1))) --uninstall
#
# Downloads the two script files to a temporary folder and runs install.mjs.
#

# Wrapped in a function so a partly downloaded script never runs, and so
# nothing here can close the PowerShell window it was pasted into.
function Install-ClaudeStatusLine {
  param([string[]]$Options)

  $ErrorActionPreference = 'Stop'
  $source = if ($env:STATUSLINE_SOURCE) { $env:STATUSLINE_SOURCE } else { 'https://raw.githubusercontent.com/antonioavelar/claude-code-statusline/main' }

  if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host 'Claude Code Status Line needs Node.js 18 or later. Get it from https://nodejs.org and run this again.' -ForegroundColor Yellow
    return
  }

  # Older Windows PowerShell versions don't enable TLS 1.2 by default.
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

  $tmp = Join-Path ([IO.Path]::GetTempPath()) ("claude-statusline-" + [guid]::NewGuid())
  New-Item -ItemType Directory -Path $tmp | Out-Null
  try {
    foreach ($file in 'install.mjs', 'statusline-command.mjs') {
      $dest = Join-Path $tmp $file
      if (Test-Path -LiteralPath $source -PathType Container) {
        Copy-Item -LiteralPath (Join-Path $source $file) -Destination $dest
      } else {
        Invoke-WebRequest -UseBasicParsing -Uri "$source/$file" -OutFile $dest
      }
    }

    $installer = Join-Path $tmp 'install.mjs'
    if ($Options) { & node $installer @Options } else { & node $installer }
  } finally {
    Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue
  }
}

Install-ClaudeStatusLine -Options $args
