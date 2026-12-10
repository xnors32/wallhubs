Add-Type -AssemblyName System.Drawing

$size = 1024
$bmp = New-Object System.Drawing.Bitmap($size, $size)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.Clear([System.Drawing.Color]::Transparent)

# Rounded plate
$plate = New-Object System.Drawing.Drawing2D.GraphicsPath
$inset = 56
$radius = 210
$diameter = $radius * 2
$rect = New-Object System.Drawing.Rectangle($inset, $inset, ($size - $inset * 2), ($size - $inset * 2))
$plate.AddArc($rect.X, $rect.Y, $diameter, $diameter, 180, 90)
$plate.AddArc(($rect.Right - $diameter), $rect.Y, $diameter, $diameter, 270, 90)
$plate.AddArc(($rect.Right - $diameter), ($rect.Bottom - $diameter), $diameter, $diameter, 0, 90)
$plate.AddArc($rect.X, ($rect.Bottom - $diameter), $diameter, $diameter, 90, 90)
$plate.CloseFigure()

$plateBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  $rect,
  [System.Drawing.Color]::FromArgb(255, 22, 22, 34),
  [System.Drawing.Color]::FromArgb(255, 7, 7, 11),
  50
)
$g.FillPath($plateBrush, $plate)

# Subtle inner rim
$rim = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(46, 255, 255, 255), 8)
$g.DrawPath($rim, $plate)

# Aurora glow
$glowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
$glowPath.AddEllipse(150, 80, 720, 620)
$glow = New-Object System.Drawing.Drawing2D.PathGradientBrush($glowPath)
$glow.CenterColor = [System.Drawing.Color]::FromArgb(90, 124, 138, 255)
$glow.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 124, 138, 255))
$g.FillPath($glow, $glowPath)

# Wave mark
$wave = New-Object System.Drawing.Drawing2D.GraphicsPath
$points = @(
  (New-Object System.Drawing.PointF(230, 610)),
  (New-Object System.Drawing.PointF(345, 610)),
  (New-Object System.Drawing.PointF(420, 410)),
  (New-Object System.Drawing.PointF(512, 410)),
  (New-Object System.Drawing.PointF(604, 610)),
  (New-Object System.Drawing.PointF(679, 610)),
  (New-Object System.Drawing.PointF(794, 410))
)
$wave.AddCurve($points, 0.8)

$waveRect = New-Object System.Drawing.Rectangle(200, 350, 640, 320)
$waveBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  $waveRect,
  [System.Drawing.Color]::FromArgb(255, 226, 232, 255),
  [System.Drawing.Color]::FromArgb(255, 134, 231, 201),
  0
)
$wavePen = New-Object System.Drawing.Pen($waveBrush, 64)
$wavePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$wavePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$g.DrawPath($wavePen, $wave)

$out = Join-Path (Get-Location) "app-icon.png"
$bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose()
$bmp.Dispose()
Write-Output $out
