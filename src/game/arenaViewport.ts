export const ARENA_WIDTH = 960;
export const ARENA_HEIGHT = 540;
export const ARENA_FLOOR = 458;

export function arenaViewport(width: number, height: number) {
  const left = (ARENA_WIDTH - width) / 2;
  const top = (ARENA_HEIGHT - height) / 2;
  const coverScale = Math.max(width / ARENA_WIDTH, height / ARENA_HEIGHT);
  const backdropHeight = ARENA_HEIGHT * coverScale;
  const floorAlignedTop = ARENA_FLOOR * (1 - coverScale);
  const backdropTop = Math.max(top + height - backdropHeight, Math.min(top, floorAlignedTop));

  return {
    left,
    top,
    backdropY: backdropTop + backdropHeight / 2,
    backdropWidth: ARENA_WIDTH * coverScale,
    backdropHeight,
  };
}
