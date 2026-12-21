import { useState } from "react";
import type { Sound } from "../types";
import { decodeAudioFile } from "../utils/audio";

export function useSounds() {
  const [sounds, setSounds] = useState<Sound[]>([]);

  const soundById = (id: string | null) =>
    sounds.find((s) => s.id === id) ?? null;

  const importSounds = async (all: File[]) => {
    const files = all.filter((f) => f.type.startsWith("audio/"));
    const results = await Promise.allSettled(
      files.map(
        async (f): Promise<Sound> => ({
          id: crypto.randomUUID(),
          name: f.name,
          buffer: await decodeAudioFile(f),
        }),
      ),
    );
    const ok = results
      .filter(
        (r): r is PromiseFulfilledResult<Sound> => r.status === "fulfilled",
      )
      .map((r) => r.value);
    if (ok.length < files.length) {
      alert(`${files.length - ok.length} sound file(s) couldn't be decoded.`);
    }
    setSounds((s) => [...s, ...ok]);
  };

  const removeSound = (id: string) =>
    setSounds((s) => s.filter((x) => x.id !== id));

  return { sounds, soundById, importSounds, removeSound };
}
