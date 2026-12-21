import { Muxer, ArrayBufferTarget } from "mp4-muxer";
import { FPS } from "../constants";
import type { Frame } from "../types";

const SAMPLE_RATE = 48000;
const CHANNELS = 2;

const AUDIO_CONFIG: AudioEncoderConfig = {
  codec: "mp4a.40.2", // AAC-LC
  sampleRate: SAMPLE_RATE,
  numberOfChannels: CHANNELS,
  bitrate: 128_000,
};

export type AudioInput = { buffer: AudioBuffer; startCell: number };

/** Mixes the clip into a buffer exactly as long as the timeline (cut off / padded with silence). */
async function renderTimelineAudio(audio: AudioInput, seconds: number) {
  const offline = new OfflineAudioContext(
    CHANNELS,
    Math.round(seconds * SAMPLE_RATE),
    SAMPLE_RATE,
  );
  const src = offline.createBufferSource();
  src.buffer = audio.buffer;
  src.connect(offline.destination);
  src.start(audio.startCell / FPS);
  return offline.startRendering();
}

async function encodeAudio(
  rendered: AudioBuffer,
  muxer: Muxer<ArrayBufferTarget>,
) {
  let error: Error | null = null;
  const encoder = new AudioEncoder({
    output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
    error: (err) => {
      error = err;
    },
  });
  encoder.configure(AUDIO_CONFIG);

  const left = rendered.getChannelData(0);
  const right = rendered.getChannelData(1);
  const chunkFrames = 4800; // 100 ms

  for (let off = 0; off < rendered.length; off += chunkFrames) {
    const n = Math.min(chunkFrames, rendered.length - off);
    const data = new Float32Array(n * CHANNELS);
    data.set(left.subarray(off, off + n), 0); // planar: channel 0, then channel 1
    data.set(right.subarray(off, off + n), n);
    const ad = new AudioData({
      format: "f32-planar",
      sampleRate: SAMPLE_RATE,
      numberOfFrames: n,
      numberOfChannels: CHANNELS,
      timestamp: Math.round((off / SAMPLE_RATE) * 1_000_000),
      data,
    });
    encoder.encode(ad);
    ad.close();
  }

  await encoder.flush();
  encoder.close();
  if (error) throw error;
}

/**
 * Encodes one video frame per slot (WebCodecs + mp4-muxer), optionally with an
 * AAC audio track, and downloads it. Length = slots.length / FPS.
 * Empty slots render white.
 */
export async function exportMp4(
  slots: (Frame | null)[],
  name: string,
  audio: AudioInput | null = null,
) {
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

  if (audio) {
    const audioSupport =
      "AudioEncoder" in window
        ? await AudioEncoder.isConfigSupported(AUDIO_CONFIG)
        : null;
    if (!audioSupport?.supported) {
      throw new Error("AAC audio encoding isn't supported in this browser.");
    }
  }

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: "avc", width, height },
    audio: audio
      ? { codec: "aac", numberOfChannels: CHANNELS, sampleRate: SAMPLE_RATE }
      : undefined,
    fastStart: "in-memory",
  });

  // ---- video ----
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

  // ---- audio ----
  if (audio) {
    const rendered = await renderTimelineAudio(audio, slots.length / FPS);
    await encodeAudio(rendered, muxer);
  }

  muxer.finalize();

  const blob = new Blob([muxer.target.buffer], { type: "video/mp4" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${name.trim() || "animation"}.mp4`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
