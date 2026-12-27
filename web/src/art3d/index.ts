// Every garden picture, by key. Only the art export page and the gallery use
// this; the apps show the exported pictures (see common.tsx).
import type { ArtMap } from "./common";
import { BUILDINGS_ART } from "./buildings";
import { DECOR_ART } from "./decor";
import { FARM_ANIMALS_ART } from "./animalsFarm";
import { GOODS_ART } from "./goods";
import { PATHS_ART } from "./paths";
import { PLANTS_ART } from "./plants";
import { SMALL_ANIMALS_ART } from "./animalsSmall";

export const ART3D: ArtMap = {
  ...PLANTS_ART, ...SMALL_ANIMALS_ART, ...FARM_ANIMALS_ART, ...BUILDINGS_ART, ...DECOR_ART, ...PATHS_ART, ...GOODS_ART,
};
