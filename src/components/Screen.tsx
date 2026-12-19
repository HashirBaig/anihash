import type { Frame } from "../types";

type Props = {
  frame: Frame | null;
  cellNumber: number;
};

export default function Screen({ frame, cellNumber }: Props) {
  return (
    <section className="screen">
      {frame ? (
        <img src={frame.url} alt={frame.name} />
      ) : (
        <span className="muted">Empty cell {cellNumber}</span>
      )}
    </section>
  );
}
