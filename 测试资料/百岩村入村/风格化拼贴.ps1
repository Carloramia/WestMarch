$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;

public static class PaperInk
{
    public static void Stylize(byte[] bgra, int w, int h, int stride, int grade, bool cutEdge)
    {
        var light = new float[w*h];
        var smooth = new float[w*h];
        var copy = (byte[])bgra.Clone();
        // Paper fibers vary only in a narrow band inside the original cut edge.
        if (cutEdge)
        {
            for (int y=0; y<h; y++)
            for (int x=0; x<w; x++)
            {
                int i=y*stride+x*4;
                if (copy[i+3]<12 || !NearClear(copy,stride,w,h,x,y,3)) continue;
                double variation=.5+.28*Math.Sin(x*.12+y*.073)+.20*Math.Sin(x*.34-y*.28);
                if (variation>.70 && NearClear(copy,stride,w,h,x,y,1)) bgra[i+3]=(byte)(copy[i+3]*.38);
                else if (variation>.87 && NearClear(copy,stride,w,h,x,y,2)) bgra[i+3]=(byte)(copy[i+3]*.65);
            }
            copy=(byte[])bgra.Clone();
        }
        for (int y=0; y<h; y++)
        for (int x=0; x<w; x++)
        {
            int i=y*stride+x*4;
            light[y*w+x]=(copy[i]*.114f+copy[i+1]*.587f+copy[i+2]*.299f)/255;
        }
        for (int y=0; y<h; y++)
        for (int x=0; x<w; x++)
        {
            if (Alpha(copy,stride,x,y)<16) continue;
            float sum=0; int count=0;
            for (int dy=-2; dy<=2; dy++)
            for (int dx=-2; dx<=2; dx++)
            {
                int px=ClampInt(x+dx,0,w-1), py=ClampInt(y+dy,0,h-1);
                if (Alpha(copy,stride,px,py)<160) continue;
                sum+=light[py*w+px]; count++;
            }
            smooth[y*w+x]=count==0 ? light[y*w+x] : sum/count;
        }
        for (int y=0; y<h; y++)
        for (int x=0; x<w; x++)
        {
            int i=y*stride+x*4;
            if (copy[i+3]<12) continue;
            double l=smooth[y*w+x];
            double grain=(Noise(x,y)-.5)*.042+(Noise(x/4,y/4)-.5)*.024;
            double exposure=grade==1 ? .07 : grade==2 ? -.02 : .018;
            double tone=Clamp(Math.Pow(l,.81)*1.04+exposure+grain);
            double poster=Math.Round(tone*8)/8;
            double value=34+(tone*.47+poster*.53)*194;
            int left=Math.Max(0,x-2), right=Math.Min(w-1,x+2);
            int top=Math.Max(0,y-2), bottom=Math.Min(h-1,y+2);
            double dx=Sample(smooth,copy,stride,w,right,y,l)-Sample(smooth,copy,stride,w,left,y,l);
            double dy=Sample(smooth,copy,stride,w,x,bottom,l)-Sample(smooth,copy,stride,w,x,top,l);
            double ink=Clamp((Math.Sqrt(dx*dx+dy*dy)-.046)*5.5);
            double hatch=0;
            double slant=x*.48+y*.82+Math.Sin(x*.034+y*.019)*1.5;
            if (tone<.59 && (slant%7.2)<1.12 && Noise(x/10,y/10)>.17) hatch=(.59-tone)*29;
            if (tone<.22 && ((x*.82-y*.38+9000)%11.4)<.86 && Noise(x/12,y/13)>.4) hatch+=4;
            value-=ink*(grade==1?54:80)+hatch;
            double red=value+(grade==2?0:8), green=value+(grade==2?5:3), blue=value-(grade==2?2:6);
            if (cutEdge)
            {
                int paperWidth=4+(int)Math.Round((.5+.5*Math.Sin(x*.054+y*.081))*2);
                bool paper=NearClear(copy,stride,w,h,x,y,paperWidth);
                if (paper || NearClear(copy,stride,w,h,x,y,paperWidth+2))
                {
                    double mix=paper ? .81+Noise(x,y)*.16 : .40+Noise(x/3,y/3)*.21;
                    red=Blend(red,paper?232:43,mix);
                    green=Blend(green,paper?226:47,mix);
                    blue=Blend(blue,paper?210:41,mix);
                }
            }
            // Keep each palette in a shared 26% HSV saturation range.
            double floor = Math.Max(0,Math.Max(red,Math.Max(green,blue)))*.74;
            bgra[i]=Byte(Math.Max(blue,floor));
            bgra[i+1]=Byte(Math.Max(green,floor));
            bgra[i+2]=Byte(Math.Max(red,floor));
        }
    }
    static double Sample(float[] data,byte[] alpha,int stride,int w,int x,int y,double fallback)
    { return Alpha(alpha,stride,x,y)>=160 ? data[y*w+x] : fallback; }
    static int Alpha(byte[] v,int stride,int x,int y) { return v[y*stride+x*4+3]; }
    static bool NearClear(byte[] v,int stride,int w,int h,int x,int y,int d)
    {
        return (x>=d && Alpha(v,stride,x-d,y)<100) || (x+d<w && Alpha(v,stride,x+d,y)<100) ||
          (y>=d && Alpha(v,stride,x,y-d)<100) || (y+d<h && Alpha(v,stride,x,y+d)<100);
    }
    static double Noise(int x,int y)
    {
        unchecked {
            uint n=(uint)(x*374761393+y*668265263);
            n=(n^(n>>13))*1274126177;
            return ((n^(n>>16))&1023)/1023.0;
        }
    }
    static double Blend(double a,double b,double t) { return a*(1-t)+b*t; }
    static double Clamp(double x) { return Math.Max(0,Math.Min(1,x)); }
    static int ClampInt(int x,int a,int b) { return Math.Max(a,Math.Min(b,x)); }
    static byte Byte(double x) { return (byte)Math.Round(Math.Max(0,Math.Min(255,x))); }
}
"@
$library = Join-Path $PSScriptRoot '素材库'
$destination = Join-Path $library '墨线纸缘'
New-Item -ItemType Directory -Path $destination -Force | Out-Null
$grades = @{ '左砂岩'=0; '右砂岩'=0; '缝中岩光'=1; '铸铁闸面'=2; '铁链断片'=2 }
foreach ($name in $grades.Keys) {
  $input = Join-Path $library "裁片/$name.png"
  $original = [Drawing.Bitmap]::new($input)
  $bitmap = [Drawing.Bitmap]::new($original.Width,$original.Height,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [Drawing.Graphics]::FromImage($bitmap)
  $g.CompositingMode = [Drawing.Drawing2D.CompositingMode]::SourceCopy
  $g.DrawImageUnscaled($original,0,0)
  $g.Dispose()
  $original.Dispose()
  $rect = [Drawing.Rectangle]::new(0,0,$bitmap.Width,$bitmap.Height)
  $data=$bitmap.LockBits($rect,[Drawing.Imaging.ImageLockMode]::ReadWrite,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
  try {
    $bytes=[byte[]]::new($data.Stride*$bitmap.Height)
    [Runtime.InteropServices.Marshal]::Copy($data.Scan0,$bytes,0,$bytes.Length)
    [PaperInk]::Stylize($bytes,$bitmap.Width,$bitmap.Height,$data.Stride,$grades[$name],($name -ne '缝中岩光'))
    [Runtime.InteropServices.Marshal]::Copy($bytes,0,$data.Scan0,$bytes.Length)
  } finally { $bitmap.UnlockBits($data) }
  $bitmap.Save((Join-Path $destination "$name.png"),[Drawing.Imaging.ImageFormat]::Png)
  $bitmap.Dispose()
}
