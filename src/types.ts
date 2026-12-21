export type Frame = {
  id: string;
  name: string;
  url: string;
  img: HTMLImageElement;
};

/** A timeline cell holds a frame id, or null when empty. */
export type CellValue = string | null;

export type Sound = { id: string; name: string; buffer: AudioBuffer };

/** The sound placed on the timeline's sound layer. */
export type AudioClip = { soundId: string; startCell: number };
