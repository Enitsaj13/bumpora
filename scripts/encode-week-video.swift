import AVFoundation
import CoreVideo
import Foundation

let arguments = CommandLine.arguments
let destination = URL(fileURLWithPath: arguments[1])
let width = Int(arguments[2])!
let height = Int(arguments[3])!
let fps = Int32(arguments[4])!
let frameCount = Int(arguments[5])!
let writer = try AVAssetWriter(outputURL: destination, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 260_000]
])
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: width,
    kCVPixelBufferHeightKey as String: height
])
writer.add(input)
func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data((message + "\n").utf8))
    exit(1)
}
guard writer.startWriting() else { fail(writer.error?.localizedDescription ?? "Could not start encoding") }
writer.startSession(atSourceTime: .zero)
let inputBytes = FileHandle.standardInput
let rowBytes = width * 4
let frameBytes = rowBytes * height
for frame in 0..<frameCount {
    var data = Data()
    while data.count < frameBytes {
        guard let chunk = try inputBytes.read(upToCount: frameBytes - data.count), !chunk.isEmpty else {
            fail("Incomplete frame \(frame)")
        }
        data.append(chunk)
    }
    while !input.isReadyForMoreMediaData {
        if writer.status != .writing { fail(writer.error?.localizedDescription ?? "Encoder stopped") }
        Thread.sleep(forTimeInterval: 0.002)
    }
    var buffer: CVPixelBuffer?
    guard let pool = adaptor.pixelBufferPool,
          CVPixelBufferPoolCreatePixelBuffer(nil, pool, &buffer) == kCVReturnSuccess,
          let pixelBuffer = buffer else { fail("Could not allocate video frame") }
    CVPixelBufferLockBaseAddress(pixelBuffer, [])
    let stride = CVPixelBufferGetBytesPerRow(pixelBuffer)
    let base = CVPixelBufferGetBaseAddress(pixelBuffer)!
    data.withUnsafeBytes { source in
        for row in 0..<height {
            base.advanced(by: row * stride).copyMemory(from: source.baseAddress!.advanced(by: row * rowBytes), byteCount: rowBytes)
        }
    }
    CVPixelBufferUnlockBaseAddress(pixelBuffer, [])
    guard adaptor.append(pixelBuffer, withPresentationTime: CMTime(value: Int64(frame), timescale: fps)) else {
        fail(writer.error?.localizedDescription ?? "Could not append video frame")
    }
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
if writer.status != .completed { fail(writer.error?.localizedDescription ?? "Could not finish encoding") }
