import { Muxer, ArrayBufferTarget } from "mp4-muxer";
import { FPS } from "../constants";
import type { Frame } from "../types";

/**
 * Encodes one video frame per slot (WebCodecs + mp4-muxer) and downloads it.
 * Video length therefore equals slots.length / FPS. Empty slots render white.
 */
export async function exportMp4(slots: (Frame | null)[], name: string) {
  if (!("VideoEncoder" in window)) {
    throw new Error(
      "Your browser doesn't support WebCodecs. Use Chrome, Edge or Safari 16.4+.",
    );
  }
  const first = slots.find(Boolean);
  if (!first)
    throw new Error("Place at least one frame on the timeline first.");

  const width = first.img.naturalWidth & ~1;
  const height = first.img.naturalHeight & ~1;
  const config: VideoEncoderConfig = {
    codec: "avc1.640033", // H.264 High, level 5.1
    width,
    height,
    bitrate: 6_000_000,
    framerate: FPS,
  };
  const support = await VideoEncoder.isConfigSupported(config);
  if (!support.supported) {
    throw new Error(`H.264 at ${width}x${height} isn't supported here.`);
  }

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: "avc", width, height },
    fastStart: "in-memory",
  });

  let encoderError: Error | null = null;
  const encoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      encoderError = err;
    },
  });
  encoder.configure(config);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const dur = 1_000_000 / FPS;

  slots.forEach((f, i) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
    if (f) {
      const s = Math.min(
        width / f.img.naturalWidth,
        height / f.img.naturalHeight,
      );
      const w = f.img.naturalWidth * s;
      const h = f.img.naturalHeight * s;
      ctx.drawImage(f.img, (width - w) / 2, (height - h) / 2, w, h);
    }
    const vf = new VideoFrame(canvas, { timestamp: i * dur, duration: dur });
    encoder.encode(vf, { keyFrame: i % FPS === 0 });
    vf.close();
  });

  await encoder.flush();
  encoder.close();
  if (encoderError) throw encoderError;
  muxer.finalize();

  const blob = new Blob([muxer.target.buffer], { type: "video/mp4" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${name.trim() || "animation"}.mp4`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
