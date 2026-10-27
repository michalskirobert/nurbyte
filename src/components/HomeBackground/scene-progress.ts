export const getSceneProgress = (
  offsets: readonly number[],
  center: number,
  viewport: number,
  compact: boolean,
  reducedMotion: boolean,
) => {
  const gaps = offsets.slice(1).map((offset, index) => offset - offsets[index]);
  const range = reducedMotion
    ? 0
    : Math.max(
        1,
        Math.min(
          viewport * 0.42,
          compact ? 300 : 420,
          ...gaps.map((gap) => gap * 0.45),
        ),
      );
  let current = 0;
  for (let index = 1; index < offsets.length; index++) {
    if (center >= offsets[index] - range) current = index;
  }
  const linear =
    current === 0 || reducedMotion
      ? 1
      : Math.max(
          0,
          Math.min(1, (center - offsets[current] + range) / (range * 2)),
        );
  return {
    current,
    previous: Math.max(0, current - 1),
    progress: linear * linear * (3 - 2 * linear),
  };
};
