/**
 * PNG логотипа и Open Graph из геометрии существующего SVG, без окон и интерфейса.
 * macOS: swift scripts/create-social-images.swift dist/assets
 * Сборка сайта Swift не запускает: готовые PNG отслеживаются Git вместе с assets.
 */
import Foundation
import CoreGraphics
import CoreText
import ImageIO

let directory = URL(fileURLWithPath: CommandLine.arguments.dropFirst().first ?? "dist/assets")
let ink = CGColor(red:17/255,green:23/255,blue:19/255,alpha:1)
let lime = CGColor(red:213/255,green:250/255,blue:67/255,alpha:1)
let white = CGColor(gray:1,alpha:1)

func symbol(_ context: CGContext, _ x: CGFloat, _ y: CGFloat, _ scale: CGFloat, _ color: CGColor) {
    context.setFillColor(color)
    // Те же пять прямоугольников, что в assets/itmakers-mark.svg; y SVG направлен вниз.
    for (rx, ry, w, h): (CGFloat, CGFloat, CGFloat, CGFloat) in [(3,3,16,6),(3,3,6,16),(13,23,16,6),(23,13,6,16),(13,13,6,6)] {
        context.fill(CGRect(x:x+rx*scale,y:y+(32-ry-h)*scale,width:w*scale,height:h*scale))
    }
}
func text(_ context: CGContext, _ value: String, _ x: CGFloat, _ y: CGFloat, _ size: CGFloat, _ color: CGColor, bold: Bool = false, kern: CGFloat = 0) {
    let font=CTFontCreateWithName((bold ? "Helvetica-Bold" : "Helvetica") as CFString,size,nil)
    let attributes:[NSAttributedString.Key:Any]=[
        NSAttributedString.Key(kCTFontAttributeName as String):font,
        NSAttributedString.Key(kCTForegroundColorAttributeName as String):color,
        NSAttributedString.Key(kCTKernAttributeName as String):kern
    ]
    let string=NSAttributedString(string:value,attributes:attributes)
    context.textPosition=CGPoint(x:x,y:y)
    CTLineDraw(CTLineCreateWithAttributedString(string),context)
}
func canvas(_ name: String, _ width: Int, _ height: Int, _ draw: (CGContext) -> Void) throws {
    let context=CGContext(data:nil,width:width,height:height,bitsPerComponent:8,bytesPerRow:0,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue)!
    draw(context)
    let destination=CGImageDestinationCreateWithURL(directory.appendingPathComponent(name) as CFURL,"public.png" as CFString,1,nil)!
    CGImageDestinationAddImage(destination,context.makeImage()!,nil)
    precondition(CGImageDestinationFinalize(destination),"Cannot save PNG")
}
try canvas("itmakers-social.png",1200,630) { context in
    context.setFillColor(ink);context.fill(CGRect(x:0,y:0,width:1200,height:630))
    symbol(context,996,424,4,lime)
    text(context,"itmakers",76,310,142,white,bold:true,kern:-7)
    text(context,"WEB  /  MOBILE  /  AI  /  SUPPORT",83,215,27,lime,kern:1)
    context.setFillColor(CGColor(gray:1,alpha:0.18));context.fill(CGRect(x:80,y:126,width:1040,height:1))
    text(context,"itmakers.by",83,75,24,white,kern:0.5)
}
try canvas("itmakers-logo.png",512,512) { context in
    context.setFillColor(CGColor(gray:0.97,alpha:1));context.fill(CGRect(x:0,y:0,width:512,height:512))
    symbol(context,48,48,13,ink)
}
print("Created itmakers-social.png (1200×630) and itmakers-logo.png (512×512)")
