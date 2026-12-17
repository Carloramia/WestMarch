param([string]$Library = (Join-Path $PSScriptRoot '素材库'))
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

function Read-SourceImage([string[]]$Names) {
  foreach ($name in $Names) {
    $file = Join-Path $Library ('原图/' + $name)
    if (Test-Path -LiteralPath $file) {
      try { return [Drawing.Bitmap]::new($file) } catch { continue }
    }
  }
  throw "无法读取图源：$($Names -join ', ')"
}
function Write-Cutout($Image, [string]$Name, [int]$Width, [int]$Height, [double[]]$Crop, [double[]]$Outline, [double]$Saturation, [double]$Light) {
  $texture = [Drawing.Bitmap]::new($Width,$Height)
  $frame = [Drawing.Bitmap]::new($Width,$Height)
  $sourceRect = [Drawing.Rectangle]::new([int]($Crop[0]*$Image.Width),[int]($Crop[1]*$Image.Height),[int]($Crop[2]*$Image.Width),[int]($Crop[3]*$Image.Height))
  $dest = [Drawing.Rectangle]::new(0,0,$Width,$Height)
  $matrix = [Drawing.Imaging.ColorMatrix]::new()
  $mix = 1-$Saturation
  $matrix.Matrix00=($Saturation+.299*$mix)*$Light; $matrix.Matrix01=.299*$mix*$Light; $matrix.Matrix02=.299*$mix*$Light
  $matrix.Matrix10=.587*$mix*$Light; $matrix.Matrix11=($Saturation+.587*$mix)*$Light; $matrix.Matrix12=.587*$mix*$Light
  $matrix.Matrix20=.114*$mix*$Light; $matrix.Matrix21=.114*$mix*$Light; $matrix.Matrix22=($Saturation+.114*$mix)*$Light
  $attributes=[Drawing.Imaging.ImageAttributes]::new()
  $attributes.SetColorMatrix($matrix)
  $g = [Drawing.Graphics]::FromImage($texture)
  $g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($Image,$dest,$sourceRect.X,$sourceRect.Y,$sourceRect.Width,$sourceRect.Height,[Drawing.GraphicsUnit]::Pixel,$attributes)
  $g.Dispose()
  $attributes.Dispose()
  $g = [Drawing.Graphics]::FromImage($frame)
  $g.SmoothingMode=[Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $brush=[Drawing.TextureBrush]::new($texture)
  $points = for ($i=0;$i -lt $Outline.Count;$i+=2) {
    [Drawing.PointF]::new([single]($Outline[$i]*$Width),[single]($Outline[$i+1]*$Height))
  }
  $g.FillPolygon($brush,[Drawing.PointF[]]$points)
  $frame.Save((Join-Path $Library ('裁片/'+$Name+'.png')),[Drawing.Imaging.ImageFormat]::Png)
  $brush.Dispose(); $g.Dispose(); $frame.Dispose(); $texture.Dispose()
}
$rock = Read-SourceImage @('pxhere-canyon.jpg')
$iron = Read-SourceImage @('unsplash-chain.jpg')
Write-Cutout $rock '左砂岩' 480 900 @(0,.06,.64,.81) @(0,0,.89,0,.84,.1,.72,.18,.86,.28,.68,.42,.82,.54,.6,.72,.78,.88,.88,1,0,1) .18 .87
Write-Cutout $rock '右砂岩' 460 900 @(.39,.04,.60,.84) @(.18,0,1,0,1,1,.03,1,.22,.84,.16,.71,.32,.54,.29,.46,.13,.32,.23,.20,.05,.09) .21 .92
Write-Cutout $rock '缝中岩光' 520 830 @(.19,.04,.60,.85) @(0,0,1,0,1,1,0,1) .24 1.06
Write-Cutout $iron '铸铁闸面' 560 490 @(.13,.20,.74,.69) @(.49,.025,.97,.95,.04,.95) .16 .55
Write-Cutout $iron '铁链断片' 220 630 @(.22,.13,.58,.72) @(.13,0,.72,0,.78,.15,.67,.29,.91,.45,.74,.62,.91,.87,.80,1,.29,1,.15,.85,.35,.62,.12,.45,.22,.29,.02,.13) .30 .73
$rock.Dispose(); $iron.Dispose()

