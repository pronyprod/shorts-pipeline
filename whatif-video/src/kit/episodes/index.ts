// KIT episodes: B and D versions of What If episodes. Each file only says which place, shot,
// light and Pom pose each beat uses (plus any episode-only bits); the kit does the rest.
import type { KitEp } from "../KitEpisode";
import { k007b } from "./k007b";
import { k008d } from "./k008d";
import { k010 } from "./k010";
import { k011 } from "./k011";
import { k012 } from "./k012";
import { k013 } from "./k013";
import { k014 } from "./k014";
import { k015 } from "./k015";
import { k016 } from "./k016";
import { k017 } from "./k017";
import { k018 } from "./k018";
import { k019 } from "./k019";
import { k020 } from "./k020";
import { k021 } from "./k021";
import { k022 } from "./k022";
import { k023 } from "./k023";
import { k024 } from "./k024";
import { k025 } from "./k025";
import { k026 } from "./k026";
import { k027 } from "./k027";
import { k028 } from "./k028";
import { showcase } from "./showcase";
import { tFlatA, tFlatC, tLiveB, tLiveBbed, tLiveBdry, tLiveBvoice, tPixelP, tShadeD } from "./tests";

export const KIT_EPISODES: Record<string, KitEp> = {
  showcase,
  k007b,
  k008d,
  k010,
  k011,
  k012,
  k013,
  k014,
  k015,
  k016,
  k017,
  k018,
  k019,
  k020,
  k021,
  k022,
  k023,
  k024,
  k025,
  k026,
  k027,
  k028,
  tShadeD,
  tFlatA,
  tPixelP,
  tFlatC,
  tLiveB,
  tLiveBdry,
  tLiveBvoice,
  tLiveBbed,
};
