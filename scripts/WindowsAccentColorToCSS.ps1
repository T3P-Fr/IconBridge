<#
IconBridge - WindowsAccentColorToCSS

Recupere la couleur d'accent Windows et l'ecrit dans le premier bloc :root
d'un fichier CSS sous forme de variable CSS personnalisable.

Usage preview :
pwsh -NoProfile -File .\scripts\WindowsAccentColorToCSS.ps1 -WhatIf

Usage ecriture :
pwsh -NoProfile -File .\scripts\WindowsAccentColorToCSS.ps1
#>

[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [string]$CssPath = (Join-Path $PSScriptRoot "..\app\src\styles.css"),
    [string]$CssVariable = "--system-accent"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

<#
Teste que le nom fourni est une vraie variable CSS.
Le caractere + est volontairement refuse car il rend la declaration CSS invalide.
@param [string]$Name Nom de variable attendu.
@returns [void]
#>
function Assert-CssVariableName {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Name
    )

    if ($Name -notmatch "^--[A-Za-z_][A-Za-z0-9_-]*$") {
        throw "Nom de variable CSS invalide : '$Name'. Utilise par exemple '--system-accent'."
    }
}

<#
Transforme une valeur DWORD du registre Windows en composantes RGB.
Windows stocke souvent l'accent en ABGR, il faut donc inverser l'ordre visible.
@param [int64]$Value DWORD lu depuis le registre.
@returns [hashtable] Couleur RGB.
#>
function ConvertFrom-AbgrDword {
    param(
        [Parameter(Mandatory = $true)]
        [Int64]$Value
    )

    return @{
        Red = $Value -band 0xFF
        Green = ($Value -shr 8) -band 0xFF
        Blue = ($Value -shr 16) -band 0xFF
    }
}

<#
Convertit des composantes RGB en couleur hexadecimale CSS.
@param [hashtable]$Color Couleur RGB.
@returns [string] Couleur au format #rrggbb.
#>
function ConvertTo-HexColor {
    param(
        [Parameter(Mandatory = $true)]
        [hashtable]$Color
    )

    return "#{0:x2}{1:x2}{2:x2}" -f $Color.Red, $Color.Green, $Color.Blue
}

<#
Lit la meilleure source disponible pour l'accent Windows.
L'ordre reprend la logique de l'interface locale : DWM d'abord, Explorer ensuite.
@returns [pscustomobject] Couleur hexadecimale et source registre.
#>
function Get-WindowsAccentColor {
    $candidates = @(
        @{
            Path = "HKCU:\Software\Microsoft\Windows\DWM"
            Name = "AccentColor"
            Source = "HKCU\Software\Microsoft\Windows\DWM\AccentColor"
        },
        @{
            Path = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Accent"
            Name = "AccentColorMenu"
            Source = "HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\Accent\AccentColorMenu"
        },
        @{
            Path = "HKCU:\Software\Microsoft\Windows\DWM"
            Name = "ColorizationColor"
            Source = "HKCU\Software\Microsoft\Windows\DWM\ColorizationColor"
        }
    )

    foreach ($candidate in $candidates) {
        $registryValue = Get-ItemPropertyValue -Path $candidate.Path -Name $candidate.Name -ErrorAction SilentlyContinue

        if ($null -ne $registryValue) {
            $rgbColor = ConvertFrom-AbgrDword -Value ([Int64]$registryValue)

            return [pscustomobject]@{
                Color = ConvertTo-HexColor -Color $rgbColor
                Source = $candidate.Source
                RawValue = $registryValue
            }
        }
    }

    throw "Impossible de lire la couleur d'accent Windows dans HKCU."
}

<#
Indique si une ligne appartient a une zone protegee par le marqueur .agent.
Le script evite ainsi de modifier le code place entre le marqueur et la ligne de fermeture.
@param [string[]]$Lines Lignes CSS.
@param [int]$Index Index de la ligne a tester.
@returns [bool] Vrai si la ligne est verrouillee.
#>
function Test-AgentProtectedLine {
    param(
        [Parameter(Mandatory = $true)]
        [string[]]$Lines,
        [Parameter(Mandatory = $true)]
        [int]$Index
    )

    $insideProtectedBlock = $false

    for ($lineIndex = 0; $lineIndex -le $Index; $lineIndex++) {
        if ($Lines[$lineIndex] -match "/\*\s*\.agent") {
            $insideProtectedBlock = $true
        }

        if ($insideProtectedBlock -and $Lines[$lineIndex] -match "\*/|----") {
            if ($lineIndex -ge $Index) {
                return $true
            }

            $insideProtectedBlock = $false
        }
    }

    return $insideProtectedBlock
}

<#
Met a jour ou insere la variable CSS dans le premier :root.
La variable est placee en tete de :root afin qu'elle reste facile a retrouver.
@param [string]$Path Chemin du fichier CSS.
@param [string]$VariableName Nom de variable CSS.
@param [string]$Color Couleur hexadecimale.
@returns [string] Contenu CSS modifie.
#>
function Set-RootCssVariable {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path,
        [Parameter(Mandatory = $true)]
        [string]$VariableName,
        [Parameter(Mandatory = $true)]
        [string]$Color
    )

    $resolvedPath = Resolve-Path -LiteralPath $Path
    $content = [System.IO.File]::ReadAllText($resolvedPath)
    $lines = [System.Text.RegularExpressions.Regex]::Split($content, "\r?\n")
    $rootStartIndex = -1
    $rootEndIndex = -1

    for ($lineIndex = 0; $lineIndex -lt $lines.Count; $lineIndex++) {
        if ($lines[$lineIndex] -match "^\s*:root\s*\{") {
            $rootStartIndex = $lineIndex
            break
        }
    }

    if ($rootStartIndex -lt 0) {
        throw "Aucun bloc :root trouve dans '$Path'."
    }

    for ($lineIndex = $rootStartIndex + 1; $lineIndex -lt $lines.Count; $lineIndex++) {
        if ($lines[$lineIndex] -match "^\s*\}") {
            $rootEndIndex = $lineIndex
            break
        }
    }

    if ($rootEndIndex -lt 0) {
        throw "Le bloc :root de '$Path' n'a pas de fermeture lisible."
    }

    $variablePattern = "^\s*$([regex]::Escape($VariableName))\s*:"
    $nextLine = "    ${VariableName}: $Color;"

    for ($lineIndex = $rootStartIndex + 1; $lineIndex -lt $rootEndIndex; $lineIndex++) {
        if ($lines[$lineIndex] -match $variablePattern) {
            if (Test-AgentProtectedLine -Lines $lines -Index $lineIndex) {
                throw "La variable '$VariableName' est dans une zone .agent protegee. Modification refusee."
            }

            $lines[$lineIndex] = $nextLine
            return ($lines -join [Environment]::NewLine)
        }
    }

    $beforeInsert = @()
    $afterInsert = @()

    if ($rootStartIndex + 1 -lt $lines.Count) {
        $beforeInsert = $lines[0..$rootStartIndex]
        $afterInsert = $lines[($rootStartIndex + 1)..($lines.Count - 1)]
    }

    return (($beforeInsert + $nextLine + $afterInsert) -join [Environment]::NewLine)
}

Assert-CssVariableName -Name $CssVariable

$accent = Get-WindowsAccentColor
$resolvedCssPath = Resolve-Path -LiteralPath $CssPath
$nextContent = Set-RootCssVariable -Path $resolvedCssPath -VariableName $CssVariable -Color $accent.Color

if ($PSCmdlet.ShouldProcess($resolvedCssPath, "Ecrire ${CssVariable}: $($accent.Color) depuis $($accent.Source)")) {
    [System.IO.File]::WriteAllText($resolvedCssPath, $nextContent, [System.Text.UTF8Encoding]::new($false))
}

[pscustomobject]@{
    CssPath = $resolvedCssPath.Path
    Variable = $CssVariable
    Color = $accent.Color
    Source = $accent.Source
}
