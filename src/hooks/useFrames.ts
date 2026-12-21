import { useState } from "react";
import type { Frame } from "../types";
import { loadImage } from "../utils/loadImage";

export function useFrames() {
  const [frames, setFrames] = useState<Frame[]>([]);

  const frameById = (id: string | null) =>
    frames.find((f) => f.id === id) ?? null;

  const importFrames = async (all: File[]) => {
    const files = all
      .filter((f) => f.type.startsWith("image/"))
      .sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { numeric: true }),
      );
    frames.forEach((f) => URL.revokeObjectURL(f.url));
    const loaded = await Promise.all(
      files.map(async (f, i) => {
        const url = URL.createObjectURL(f);
        return {
          id: `${i}-${f.name}`,
          name: f.name,
          url,
          img: await loadImage(url),
        };
      }),
    );
    setFrames(loaded);
  };

  const removeFrame = (id: string) => {
    const target = frames.find((f) => f.id === id);
    if (target) URL.revokeObjectURL(target.url);
    setFrames((fs) => fs.filter((f) => f.id !== id));
  };

  return { frames, frameById, importFrames, removeFrame };
}
