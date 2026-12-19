export type Frame = {
  id: string;
  name: string;
  url: string;
  img: HTMLImageElement;
};

/** A timeline cell holds a frame id, or null when empty. */
export type CellValue = string | null;
