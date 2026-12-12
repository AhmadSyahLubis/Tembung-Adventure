import { seasonOneStageCount, stages } from "./data";

export function readStoryProgress(saved: string | null) {
  const cleared = Number(saved);
  return Number.isFinite(cleared) ? Math.min(stages.length, Math.max(0, Math.floor(cleared))) : 0;
}

export function stageStatus(stageIndex: number, cleared: number) {
  if (stageIndex < cleared) return "cleared";
  return stageIndex === cleared ? "open" : "locked";
}

export function storyContinuation(stageIndex: number) {
  const nextStage = stageIndex + 1;
  if (nextStage >= stages.length) return { nextStage: null, label: "Lihat Ending" };
  return { nextStage, label: nextStage === seasonOneStageCount ? "Lanjut Musim 2" : "Tempat Berikutnya" };
}

export function formatStageNumber(stageIndex: number) {
  return String(stageIndex + 1).padStart(2, "0");
}
