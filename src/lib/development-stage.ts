import { animationGuides } from "./development-video";

const stageLabels = {
  cells: "Early cell division",
  implantation: "Implantation stage",
  layers: "Three early cell layers",
  "early-embryo": "Early curved embryo",
  "late-embryo": "Developing limbs and face",
  "carnegie-23": "Carnegie stage 23",
  "early-fetus": "Early second trimester",
  "mid-fetus": "Mid-pregnancy growth",
  "late-fetus": "Third trimester growth",
  "near-term": "Near term · one possible position",
} as const;

export type DevelopmentStage = keyof typeof stageLabels;

export function developmentStageFor(week: number): {
  id: DevelopmentStage;
  label: string;
} {
  const stage = animationGuides.get(week)?.stage;
  if (!stage || !Object.hasOwn(stageLabels, stage)) {
    throw new RangeError(`No 3D development stage for week ${week}`);
  }
  const id =
    week >= 10 && week <= 13 ? "carnegie-23" : (stage as DevelopmentStage);
  return { id, label: stageLabels[id] };
}
