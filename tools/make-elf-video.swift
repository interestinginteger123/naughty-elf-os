// Renders the floating elf picture-in-picture videos with AVFoundation, so no ffmpeg is needed.
//
// Usage: swiftc -O make-elf-video.swift -o make-elf-video
//        ./make-elf-video <elf.png> <out.mp4> <seconds> ["sign text"]
//
// Without sign text the video is a seamless loop (seconds should be a multiple of 120).
// With sign text the elf holds up that sign for the last 20 seconds and the video ends on it.

import AVFoundation
import CoreGraphics
import CoreText
import Foundation
import ImageIO

let args = CommandLine.arguments
guard args.count >= 4, let seconds = Double(args[3]) else {
  print("usage: make-elf-video <elf.png> <out.mp4> <seconds> [\"sign text\"]")
  exit(2)
}
let elfURL = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])
let signText = args.count > 4 ? args[4] : ""

let size = 360
let fps = 10
let signSeconds = signText.isEmpty ? 0.0 : 20.0
let messageSeconds = 10.0

let messages = [
  "I'm watching too 👀",
  "Is this the good bit?",
  "Pass the popcorn 🍿",
  "Hehehe 😆",
  "Don't mind me…",
  "Wave if you can see me 👋",
  "I'm not hiding. YOU'RE hiding.",
  "Elf dance break! 🕺",
  "Ooh, I like this one",
  "Biscuit, anyone? 🍪",
  "Psst… I'm still here",
  "Merry Christmas! 🎄",
]

func colour(_ hex: UInt32, _ alpha: CGFloat = 1) -> CGColor {
  CGColor(
    red: CGFloat((hex >> 16) & 0xff) / 255,
    green: CGFloat((hex >> 8) & 0xff) / 255,
    blue: CGFloat(hex & 0xff) / 255,
    alpha: alpha)
}

func loadImage(_ url: URL) -> CGImage {
  guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
    let image = CGImageSourceCreateImageAtIndex(src, 0, nil)
  else { fatalError("cannot read \(url.path)") }
  return image
}

let elf = loadImage(elfURL)
let S = CGFloat(size)
let tau = Double.pi * 2

func drawText(_ ctx: CGContext, _ text: String, in rect: CGRect, fontSize: CGFloat, colour: CGColor) {
  let font = CTFontCreateWithName("ArialRoundedMTBold" as CFString, fontSize, nil)
  var align = CTTextAlignment.center
  let style = withUnsafePointer(to: &align) { ptr in
    CTParagraphStyleCreate(
      [CTParagraphStyleSetting(spec: .alignment, valueSize: MemoryLayout<CTTextAlignment>.size, value: ptr)], 1)
  }
  let attributed = NSAttributedString(
    string: text,
    attributes: [
      NSAttributedString.Key(kCTFontAttributeName as String): font,
      NSAttributedString.Key(kCTForegroundColorAttributeName as String): colour,
      NSAttributedString.Key(kCTParagraphStyleAttributeName as String): style,
    ])
  let setter = CTFramesetterCreateWithAttributedString(attributed)
  let fit = CTFramesetterSuggestFrameSizeWithConstraints(setter, CFRange(), nil, rect.size, nil)
  let box = CGRect(x: rect.minX, y: rect.midY - fit.height / 2, width: rect.width, height: ceil(fit.height) + 1)
  let frame = CTFramesetterCreateFrame(setter, CFRange(), CGPath(rect: box, transform: nil), nil)
  ctx.textMatrix = .identity
  CTFrameDraw(frame, ctx)
}

func drawBackground(_ ctx: CGContext, t: Double) {
  let gradient = CGGradient(
    colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: [colour(0x14532d), colour(0x04130a)] as CFArray,
    locations: [0, 1])!
  ctx.drawRadialGradient(
    gradient, startCenter: CGPoint(x: S / 2, y: S * 0.55), startRadius: 0,
    endCenter: CGPoint(x: S / 2, y: S * 0.55), endRadius: S * 0.75, options: [.drawsAfterEndLocation])

  // Every period divides 120 seconds, so the loop is seamless.
  ctx.setFillColor(colour(0xffffff, 0.85))
  for i in 0..<12 {
    let phase = Double(i) / 12
    let laps = Double(1 + i % 3)
    let progress = (phase + t / 60 * laps).truncatingRemainder(dividingBy: 1)
    let x = S * CGFloat((Double(i) * 0.618).truncatingRemainder(dividingBy: 1)) + CGFloat(sin(tau * (t / 30 + phase)) * 8)
    let y = S + 8 - CGFloat(progress) * (S + 16)
    let r = CGFloat(2 + i % 3)
    ctx.fillEllipse(in: CGRect(x: x - r, y: y - r, width: r * 2, height: r * 2))
  }
}

func drawElf(_ ctx: CGContext, centre: CGPoint, size elfSize: CGFloat, t: Double, lively: Bool) {
  var bob = sin(tau * t / 1.5) * 6
  var angle = sin(tau * t / 3) * 0.05
  // A little dance for two seconds in every fifteen.
  if lively && t.truncatingRemainder(dividingBy: 15) < 2 {
    angle = sin(tau * t / 0.5) * 0.18
    bob += abs(sin(tau * t)) * 18
  }
  ctx.saveGState()
  ctx.translateBy(x: centre.x, y: centre.y + CGFloat(bob))
  ctx.rotate(by: CGFloat(angle))
  ctx.draw(elf, in: CGRect(x: -elfSize / 2, y: -elfSize / 2, width: elfSize, height: elfSize))
  ctx.restoreGState()
}

func drawBubble(_ ctx: CGContext, t: Double) {
  let index = Int(t / messageSeconds) % messages.count
  let age = t.truncatingRemainder(dividingBy: messageSeconds)
  let pop = CGFloat(min(1, 0.6 + age / 0.3 * 0.4))
  ctx.saveGState()
  ctx.translateBy(x: S / 2, y: S * 0.80)
  ctx.scaleBy(x: pop, y: pop)
  let rect = CGRect(x: -S * 0.44, y: -S * 0.13, width: S * 0.88, height: S * 0.26)
  ctx.setFillColor(colour(0xf8fafc))
  ctx.addPath(CGPath(roundedRect: rect, cornerWidth: 26, cornerHeight: 26, transform: nil))
  ctx.move(to: CGPoint(x: -16, y: rect.minY + 2))
  ctx.addLine(to: CGPoint(x: 16, y: rect.minY + 2))
  ctx.addLine(to: CGPoint(x: 0, y: rect.minY - 18))
  ctx.fillPath()
  drawText(ctx, messages[index], in: rect.insetBy(dx: 14, dy: 8), fontSize: 26, colour: colour(0x0f172a))
  ctx.restoreGState()
}

func drawSign(_ ctx: CGContext, t: Double, shownFor: Double) {
  let drop = CGFloat(max(0, 1 - shownFor / 0.6)) * S * 0.5
  let swing = CGFloat(sin(tau * t / 2.5) * 0.03)
  ctx.saveGState()
  ctx.translateBy(x: S / 2, y: S * 0.66 + drop)
  ctx.rotate(by: swing)
  let rect = CGRect(x: -S * 0.45, y: -S * 0.22, width: S * 0.90, height: S * 0.44)
  ctx.setStrokeColor(colour(0x7f1d1d))
  ctx.setLineWidth(3)
  ctx.strokeLineSegments(between: [
    CGPoint(x: rect.minX + 40, y: rect.maxY), CGPoint(x: 0, y: S * 0.4),
    CGPoint(x: rect.maxX - 40, y: rect.maxY), CGPoint(x: 0, y: S * 0.4),
  ])
  let path = CGPath(roundedRect: rect, cornerWidth: 18, cornerHeight: 18, transform: nil)
  ctx.setFillColor(colour(0xfef9c3))
  ctx.addPath(path)
  ctx.fillPath()
  ctx.setStrokeColor(colour(0xdc2626))
  ctx.setLineWidth(8)
  ctx.addPath(path)
  ctx.strokePath()
  drawText(ctx, signText, in: rect.insetBy(dx: 18, dy: 12), fontSize: 25, colour: colour(0x1c1917))
  ctx.restoreGState()
}

func drawFrame(_ ctx: CGContext, t: Double) {
  drawBackground(ctx, t: t)
  let signStarts = seconds - signSeconds
  if signSeconds > 0 && t >= signStarts {
    drawElf(ctx, centre: CGPoint(x: S / 2, y: S * 0.24), size: S * 0.52, t: t, lively: false)
    drawSign(ctx, t: t, shownFor: t - signStarts)
  } else {
    drawElf(ctx, centre: CGPoint(x: S / 2, y: S * 0.345), size: S * 0.62, t: t, lively: true)
    drawBubble(ctx, t: t)
  }
}

try? FileManager.default.removeItem(at: outURL)
let writer = try AVAssetWriter(outputURL: outURL, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let input = AVAssetWriterInput(
  mediaType: .video,
  outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: size,
    AVVideoHeightKey: size,
    AVVideoCompressionPropertiesKey: [
      AVVideoAverageBitRateKey: 30_000,
      AVVideoMaxKeyFrameIntervalKey: fps * 20,
      AVVideoProfileLevelKey: AVVideoProfileLevelH264MainAutoLevel,
      AVVideoExpectedSourceFrameRateKey: fps,
    ],
  ])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(
  assetWriterInput: input,
  sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: size,
    kCVPixelBufferHeightKey as String: size,
  ])
writer.add(input)
writer.startWriting()
writer.startSession(atSourceTime: .zero)

let totalFrames = Int(seconds * Double(fps))
for i in 0..<totalFrames {
  while !input.isReadyForMoreMediaData { usleep(500) }
  var buffer: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
  guard let pixels = buffer else { fatalError("no pixel buffer") }
  CVPixelBufferLockBaseAddress(pixels, [])
  let ctx = CGContext(
    data: CVPixelBufferGetBaseAddress(pixels), width: size, height: size, bitsPerComponent: 8,
    bytesPerRow: CVPixelBufferGetBytesPerRow(pixels), space: CGColorSpaceCreateDeviceRGB(),
    bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
  drawFrame(ctx, t: Double(i) / Double(fps))
  CVPixelBufferUnlockBaseAddress(pixels, [])
  adaptor.append(pixels, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: CMTimeScale(fps)))
}

input.markAsFinished()
let finished = DispatchSemaphore(value: 0)
writer.finishWriting { finished.signal() }
finished.wait()
guard writer.status == .completed else {
  print("failed: \(String(describing: writer.error))")
  exit(1)
}
print("wrote \(outURL.lastPathComponent): \(totalFrames) frames")
