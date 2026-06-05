$Inkscape = "C:\Program Files\Inkscape\bin\inkscape.exe"
$SourceFolder = "C:\Users\hopem\.vscode\extensions\vscode-icons-team.vscode-icons-12.18.0"
$TargetRoot = "C:\Dev\IconBridge"
$TargetIconFolder = Join-Path $TargetRoot "icons"

$ExtensionFolder = Get-Item $SourceFolder
$SvgFiles = Get-ChildItem $ExtensionFolder.FullName -Recurse -Filter *.svg

$total = $SvgFiles.Count
$index = 0

New-Item -ItemType Directory -Force -Path $TargetIconFolder | Out-Null

foreach ($svg in $SvgFiles) {
    $index++

    Write-Progress `
        -Activity "Conversion SVG vers ICO" `
        -Status "$index / $total : $($svg.Name)" `
        -PercentComplete (($index / $total) * 100)

    try {
        $relativePath = $svg.DirectoryName.Substring($ExtensionFolder.FullName.Length).TrimStart('\')
        # La conversion conserve la structure relative de l'extension, dont le dossier racine "icons".
        $destinationFolder = Join-Path $TargetRoot $relativePath

        New-Item -ItemType Directory -Force -Path $destinationFolder | Out-Null

        $pngFile = Join-Path $env:TEMP ([guid]::NewGuid().ToString() + ".png")
        $icoFile = Join-Path $destinationFolder ($svg.BaseName + ".ico")

        & $Inkscape `
            $svg.FullName `
            --export-type=png `
            --export-width=256 `
            --export-height=256 `
            --export-filename=$pngFile | Out-Null

        if (!(Test-Path $pngFile) -or ((Get-Item $pngFile).Length -lt 100)) {
            Write-Warning "PNG invalide : $($svg.FullName)"
            continue
        }

        magick `
            $pngFile `
            -define icon:auto-resize=256,128,64,48,32,16 `
            $icoFile

        Remove-Item $pngFile -ErrorAction SilentlyContinue
    }
    catch {
        Write-Warning "Erreur : $($svg.FullName)"
        Write-Warning $_.Exception.Message
    }
}

Write-Progress -Activity "Conversion SVG vers ICO" -Completed

Write-Host ""
Write-Host "Conversion terminée."
Write-Host "Dossier cible : $TargetIconFolder"
Write-Host "Fichiers SVG traités : $total"
