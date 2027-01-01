import type { Episode, VoiceManifest } from "../types";
import { lf001q } from "./lf001q";
import lf001qVoices from "./lf001q.voices.json";
import { lf002q } from "./lf002q";
import lf002qVoices from "./lf002q.voices.json";
import { ep001 } from "./ep001";
import ep001Voices from "./ep001.voices.json";
import { ep001v2 } from "./ep001v2";
import ep001v2Voices from "./ep001v2.voices.json";
import { ep002 } from "./ep002";
import ep002Voices from "./ep002.voices.json";
import { ep002v2 } from "./ep002v2";
import ep002v2Voices from "./ep002v2.voices.json";
import { ep003 } from "./ep003";
import ep003Voices from "./ep003.voices.json";
import { ep004 } from "./ep004";
import ep004Voices from "./ep004.voices.json";
import { ep005 } from "./ep005";
import ep005Voices from "./ep005.voices.json";
import { ep006 } from "./ep006";
import ep006Voices from "./ep006.voices.json";
import { ep007 } from "./ep007";
import ep007Voices from "./ep007.voices.json";
import { ep008 } from "./ep008";
import ep008Voices from "./ep008.voices.json";
import { ep010 } from "./ep010";
import ep010Voices from "./ep010.voices.json";
import { ep014 } from "./ep014";
import ep014Voices from "./ep014.voices.json";
import { ep018 } from "./ep018";
import ep018Voices from "./ep018.voices.json";
import { ep021 } from "./ep021";
import ep021Voices from "./ep021.voices.json";
import { ep022 } from "./ep022";
import ep022Voices from "./ep022.voices.json";
import { ep023 } from "./ep023";
import ep023Voices from "./ep023.voices.json";
import { ep025 } from "./ep025";
import ep025Voices from "./ep025.voices.json";
import { ep026 } from "./ep026";
import ep026Voices from "./ep026.voices.json";
import { ep027 } from "./ep027";
import ep027Voices from "./ep027.voices.json";
import { ep028 } from "./ep028";
import ep028Voices from "./ep028.voices.json";
import { ep029 } from "./ep029";
import ep029Voices from "./ep029.voices.json";
import { ep030 } from "./ep030";
import ep030Voices from "./ep030.voices.json";
import { ep031 } from "./ep031";
import ep031Voices from "./ep031.voices.json";
import { ep032 } from "./ep032";
import ep032Voices from "./ep032.voices.json";
import { ep033 } from "./ep033";
import ep033Voices from "./ep033.voices.json";
import { ep034 } from "./ep034";
import ep034Voices from "./ep034.voices.json";
import { ep035 } from "./ep035";
import ep035Voices from "./ep035.voices.json";
import { ep036 } from "./ep036";
import ep036Voices from "./ep036.voices.json";
import { ep037 } from "./ep037";
import ep037Voices from "./ep037.voices.json";
import { ep038 } from "./ep038";
import { ep039 } from "./ep039";
import { ep040 } from "./ep040";
import { ep041 } from "./ep041";
import { ep042 } from "./ep042";
import { ep043 } from "./ep043";
import { ep044 } from "./ep044";
import { ep045 } from "./ep045";
import { ep046 } from "./ep046";
import { ep047 } from "./ep047";
import { ep048 } from "./ep048";
import { ep049 } from "./ep049";
import { ep050 } from "./ep050";
import { ep051 } from "./ep051";
import { ep052 } from "./ep052";
import { ep053 } from "./ep053";
import { ep054 } from "./ep054";
import { ep055 } from "./ep055";
import { ep056 } from "./ep056";
import { ep057 } from "./ep057";
import { ep058 } from "./ep058";
import ep038Voices from "./ep038.voices.json";
import ep039Voices from "./ep039.voices.json";
import ep040Voices from "./ep040.voices.json";
import ep041Voices from "./ep041.voices.json";
import ep042Voices from "./ep042.voices.json";
import ep043Voices from "./ep043.voices.json";
import ep044Voices from "./ep044.voices.json";
import ep045Voices from "./ep045.voices.json";
import ep046Voices from "./ep046.voices.json";
import ep047Voices from "./ep047.voices.json";
import ep048Voices from "./ep048.voices.json";
import ep049Voices from "./ep049.voices.json";
import ep050Voices from "./ep050.voices.json";
import ep051Voices from "./ep051.voices.json";
import ep052Voices from "./ep052.voices.json";
import ep053Voices from "./ep053.voices.json";
import ep054Voices from "./ep054.voices.json";
import ep055Voices from "./ep055.voices.json";
import ep056Voices from "./ep056.voices.json";
import ep057Voices from "./ep057.voices.json";
import ep058Voices from "./ep058.voices.json";
import { templatetest } from "./templatetest";
import templatetestVoices from "./templatetest.voices.json";

// Register each episode here after running `npm run voices -- epXXX`
export const EPISODES: Record<string, { episode: Episode; voices: VoiceManifest }> = {
  ep001: { episode: ep001, voices: ep001Voices },
  ep001v2: { episode: ep001v2, voices: ep001v2Voices },
  ep002: { episode: ep002, voices: ep002Voices },
  ep002v2: { episode: ep002v2, voices: ep002v2Voices },
  ep003: { episode: ep003, voices: ep003Voices },
  ep004: { episode: ep004, voices: ep004Voices },
  ep005: { episode: ep005, voices: ep005Voices },
  ep006: { episode: ep006, voices: ep006Voices },
  ep007: { episode: ep007, voices: ep007Voices },
  ep008: { episode: ep008, voices: ep008Voices },
  ep010: { episode: ep010, voices: ep010Voices },
  ep014: { episode: ep014, voices: ep014Voices },
  ep018: { episode: ep018, voices: ep018Voices },
  ep021: { episode: ep021, voices: ep021Voices },
  ep022: { episode: ep022, voices: ep022Voices },
  ep023: { episode: ep023, voices: ep023Voices },
  ep025: { episode: ep025, voices: ep025Voices },
  ep026: { episode: ep026, voices: ep026Voices },
  ep027: { episode: ep027, voices: ep027Voices },
  ep028: { episode: ep028, voices: ep028Voices },
  ep029: { episode: ep029, voices: ep029Voices },
  ep030: { episode: ep030, voices: ep030Voices },
  ep031: { episode: ep031, voices: ep031Voices },
  ep032: { episode: ep032, voices: ep032Voices },
  ep033: { episode: ep033, voices: ep033Voices },
  ep034: { episode: ep034, voices: ep034Voices },
  ep035: { episode: ep035, voices: ep035Voices },
  ep036: { episode: ep036, voices: ep036Voices },
  ep037: { episode: ep037, voices: ep037Voices },
  ep038: { episode: ep038, voices: ep038Voices },
  ep039: { episode: ep039, voices: ep039Voices },
  ep040: { episode: ep040, voices: ep040Voices },
  ep041: { episode: ep041, voices: ep041Voices },
  ep042: { episode: ep042, voices: ep042Voices },
  ep043: { episode: ep043, voices: ep043Voices },
  ep044: { episode: ep044, voices: ep044Voices },
  ep045: { episode: ep045, voices: ep045Voices },
  ep046: { episode: ep046, voices: ep046Voices },
  ep047: { episode: ep047, voices: ep047Voices },
  ep048: { episode: ep048, voices: ep048Voices },
  ep049: { episode: ep049, voices: ep049Voices },
  ep050: { episode: ep050, voices: ep050Voices },
  ep051: { episode: ep051, voices: ep051Voices },
  ep052: { episode: ep052, voices: ep052Voices },
  ep053: { episode: ep053, voices: ep053Voices },
  ep054: { episode: ep054, voices: ep054Voices },
  ep055: { episode: ep055, voices: ep055Voices },
  ep056: { episode: ep056, voices: ep056Voices },
  ep057: { episode: ep057, voices: ep057Voices },
  ep058: { episode: ep058, voices: ep058Voices },
  templatetest: { episode: templatetest, voices: templatetestVoices },
  // long-form quizzes (owner 28 Dec 2026, OWNER_RULES L1-L5; ci/longform.mjs)
  lf001q: { episode: lf001q, voices: lf001qVoices },
  lf002q: { episode: lf002q, voices: lf002qVoices },
};
