let ctx: AudioContext | null = null;

/** One shared AudioContext for decoding and preview playback. */
export const getAudioContext = () => (ctx ??= new AudioContext());

export async function decodeAudioFile(file: File): Promise<AudioBuffer> {
  const data = await file.arrayBuffer();
  return getAudioContext().decodeAudioData(data);
}
