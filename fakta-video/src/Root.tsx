import { Composition } from "remotion";
import { Ep001, EP001_SECONDS } from "./episodes/Ep001";
import { Ep001V2, EP001V2_SECONDS } from "./episodes/Ep001V2";
import { Ep001V3, EP001V3_SECONDS } from "./episodes/Ep001V3";
import { Ep002, EP002_SECONDS } from "./episodes/Ep002";
import { Ep003, EP003_SECONDS } from "./episodes/Ep003";
import { Ep004, EP004_SECONDS } from "./episodes/Ep004";
import { Ep005, EP005_SECONDS } from "./episodes/Ep005";
import { Ep006, EP006_SECONDS } from "./episodes/Ep006";
import { Ep007, EP007_SECONDS } from "./episodes/Ep007";
import { Ep008, EP008_SECONDS } from "./episodes/Ep008";
import { Ep009, EP009_SECONDS } from "./episodes/Ep009";
import { Ep010, EP010_SECONDS } from "./episodes/Ep010";
import { Ep011, EP011_SECONDS } from "./episodes/Ep011";
import { Ep012, EP012_SECONDS } from "./episodes/Ep012";
import { Ep013, EP013_SECONDS } from "./episodes/Ep013";
import { Ep014, EP014_SECONDS } from "./episodes/Ep014";
import { Ep015, EP015_SECONDS } from "./episodes/Ep015";
import { Ep016, EP016_SECONDS } from "./episodes/Ep016";
import { Ep017, EP017_SECONDS } from "./episodes/Ep017";
import { Ep018, EP018_SECONDS } from "./episodes/Ep018";
import { Ep019, EP019_SECONDS } from "./episodes/Ep019";
import { Ep020, EP020_SECONDS } from "./episodes/Ep020";
import { Ep021, EP021_SECONDS } from "./episodes/Ep021";
import { Ep022, EP022_SECONDS } from "./episodes/Ep022";
import { Ep023, EP023_SECONDS } from "./episodes/Ep023";
import { Ep024, EP024_SECONDS } from "./episodes/Ep024";
import { Ep025, EP025_SECONDS } from "./episodes/Ep025";
import { Ep026, EP026_SECONDS } from "./episodes/Ep026";
import { Ep029, EP029_SECONDS } from "./episodes/Ep029";
import { Ep030, EP030_SECONDS } from "./episodes/Ep030";
import { Ep031, EP031_SECONDS } from "./episodes/Ep031";
import { Ep032, EP032_SECONDS } from "./episodes/Ep032";
import { Ep033, EP033_SECONDS } from "./episodes/Ep033";
import { Ep035, EP035_SECONDS } from "./episodes/Ep035";
import { Ep036, EP036_SECONDS } from "./episodes/Ep036";
import { Ep037, EP037_SECONDS } from "./episodes/Ep037";
import { Ep038, EP038_SECONDS } from "./episodes/Ep038";
import { Ep039, EP039_SECONDS } from "./episodes/Ep039";
import { Ep041, EP041_SECONDS } from "./episodes/Ep041";
import { Ep044, EP044_SECONDS } from "./episodes/Ep044";
import { Ep040, EP040_SECONDS } from "./episodes/Ep040";
import { Ep045, EP045_SECONDS } from "./episodes/Ep045";
import { Ep047, EP047_SECONDS } from "./episodes/Ep047";
import { Ep048, EP048_SECONDS } from "./episodes/Ep048";
import { Ep049, EP049_SECONDS } from "./episodes/Ep049";
import { Ep051, EP051_SECONDS } from "./episodes/Ep051";
import { Ep052, EP052_SECONDS } from "./episodes/Ep052";
import { Ep053, EP053_SECONDS } from "./episodes/Ep053";
import { Ep054, EP054_SECONDS } from "./episodes/Ep054";
import { Ep056, EP056_SECONDS } from "./episodes/Ep056";
import { Ep058, EP058_SECONDS } from "./episodes/Ep058";
import { Ep059, EP059_SECONDS } from "./episodes/Ep059";
import { Ep060, EP060_SECONDS } from "./episodes/Ep060";
import { Ep057, EP057_SECONDS } from "./episodes/Ep057";
import { Ep055, EP055_SECONDS } from "./episodes/Ep055";
import { Ep042, EP042_SECONDS } from "./episodes/Ep042";
import { Ep043, EP043_SECONDS } from "./episodes/Ep043";
import { Ep027, EP027_SECONDS } from "./episodes/Ep027";
import { Ep028, EP028_SECONDS } from "./episodes/Ep028";
import { MixTest, MIXTEST_SECONDS } from "./episodes/MixTest";
import { LiveTest, LIVETEST_SECONDS } from "./episodes/LiveTest";
import { LiveTest2, LIVETEST2_SECONDS } from "./episodes/LiveTest2";
import { SceneShowcase, SHOWCASE_SECONDS } from "./episodes/SceneShowcase";
import { StoryShowcase, STORY_SHOWCASE_SECONDS } from "./episodes/StoryShowcase";
import { CaveShowcase, CAVE_SHOWCASE_SECONDS } from "./episodes/CaveShowcase";
import { CompilationExtra, type CompilationExtraProps } from "./episodes/CompilationExtra";
import { H, W } from "./theme";

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* TEST ONLY (12 Nov 2026): lively captions + SFX layer */}
      <Composition id="LiveTest" component={LiveTest} durationInFrames={Math.ceil(LIVETEST_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      {/* TEST ONLY (14 Nov 2026): captions v2 + SfxLayer2 + v2 mix; Voice/Bed = level-check stems */}
      {/* weekly compilation extras (P-1208-b v2): rendered by ci/compilation.mjs with --props, length from the props */}
      <Composition id="CompilationExtra" component={CompilationExtra} durationInFrames={300} fps={FPS} width={1920} height={1080} defaultProps={{ seconds: 10, beats: [] } as CompilationExtraProps} calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, Math.ceil(props.seconds * FPS)) })} />
      <Composition id="SceneShowcase" component={SceneShowcase} durationInFrames={Math.ceil(SHOWCASE_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="CaveShowcase" component={CaveShowcase} durationInFrames={Math.ceil(CAVE_SHOWCASE_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="StoryShowcase" component={StoryShowcase} durationInFrames={Math.ceil(STORY_SHOWCASE_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="LiveTest2" component={LiveTest2} durationInFrames={Math.ceil(LIVETEST2_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="LiveTest2Voice" component={LiveTest2} durationInFrames={Math.ceil(LIVETEST2_SECONDS * FPS)} fps={FPS} width={W} height={H} defaultProps={{ mute: "bed" as const }} />
      <Composition id="LiveTest2Bed" component={LiveTest2} durationInFrames={Math.ceil(LIVETEST2_SECONDS * FPS)} fps={FPS} width={W} height={H} defaultProps={{ mute: "voice" as const }} />
      <Composition id="LiveTestDry" component={LiveTest} durationInFrames={Math.ceil(LIVETEST_SECONDS * FPS)} fps={FPS} width={W} height={H} defaultProps={{ sfx: false }} />
      <Composition id="Fakta-Ep001" component={Ep001} durationInFrames={Math.ceil(EP001_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep001V2" component={Ep001V2} durationInFrames={Math.ceil(EP001V2_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep001V3" component={Ep001V3} durationInFrames={Math.ceil(EP001V3_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep002" component={Ep002} durationInFrames={Math.ceil(EP002_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep003" component={Ep003} durationInFrames={Math.ceil(EP003_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep004" component={Ep004} durationInFrames={Math.ceil(EP004_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep005" component={Ep005} durationInFrames={Math.ceil(EP005_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep006" component={Ep006} durationInFrames={Math.ceil(EP006_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep007" component={Ep007} durationInFrames={Math.ceil(EP007_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep008" component={Ep008} durationInFrames={Math.ceil(EP008_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep009" component={Ep009} durationInFrames={Math.ceil(EP009_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep010" component={Ep010} durationInFrames={Math.ceil(EP010_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep011" component={Ep011} durationInFrames={Math.ceil(EP011_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep012" component={Ep012} durationInFrames={Math.ceil(EP012_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep013" component={Ep013} durationInFrames={Math.ceil(EP013_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep014" component={Ep014} durationInFrames={Math.ceil(EP014_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep015" component={Ep015} durationInFrames={Math.ceil(EP015_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep016" component={Ep016} durationInFrames={Math.ceil(EP016_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep017" component={Ep017} durationInFrames={Math.ceil(EP017_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep018" component={Ep018} durationInFrames={Math.ceil(EP018_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep019" component={Ep019} durationInFrames={Math.ceil(EP019_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep020" component={Ep020} durationInFrames={Math.ceil(EP020_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep021" component={Ep021} durationInFrames={Math.ceil(EP021_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep022" component={Ep022} durationInFrames={Math.ceil(EP022_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep023" component={Ep023} durationInFrames={Math.ceil(EP023_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep024" component={Ep024} durationInFrames={Math.ceil(EP024_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep025" component={Ep025} durationInFrames={Math.ceil(EP025_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep026" component={Ep026} durationInFrames={Math.ceil(EP026_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep029" component={Ep029} durationInFrames={Math.ceil(EP029_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep030" component={Ep030} durationInFrames={Math.ceil(EP030_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep031" component={Ep031} durationInFrames={Math.ceil(EP031_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep032" component={Ep032} durationInFrames={Math.ceil(EP032_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep033" component={Ep033} durationInFrames={Math.ceil(EP033_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep035" component={Ep035} durationInFrames={Math.ceil(EP035_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep036" component={Ep036} durationInFrames={Math.ceil(EP036_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep037" component={Ep037} durationInFrames={Math.ceil(EP037_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep038" component={Ep038} durationInFrames={Math.ceil(EP038_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep039" component={Ep039} durationInFrames={Math.ceil(EP039_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep041" component={Ep041} durationInFrames={Math.ceil(EP041_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep040" component={Ep040} durationInFrames={Math.ceil(EP040_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep042" component={Ep042} durationInFrames={Math.ceil(EP042_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep043" component={Ep043} durationInFrames={Math.ceil(EP043_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep044" component={Ep044} durationInFrames={Math.ceil(EP044_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep045" component={Ep045} durationInFrames={Math.ceil(EP045_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep047" component={Ep047} durationInFrames={Math.ceil(EP047_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep048" component={Ep048} durationInFrames={Math.ceil(EP048_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep049" component={Ep049} durationInFrames={Math.ceil(EP049_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep051" component={Ep051} durationInFrames={Math.ceil(EP051_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep052" component={Ep052} durationInFrames={Math.ceil(EP052_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep053" component={Ep053} durationInFrames={Math.ceil(EP053_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep054" component={Ep054} durationInFrames={Math.ceil(EP054_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep056" component={Ep056} durationInFrames={Math.ceil(EP056_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep059" component={Ep059} durationInFrames={Math.ceil(EP059_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep060" component={Ep060} durationInFrames={Math.ceil(EP060_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep058" component={Ep058} durationInFrames={Math.ceil(EP058_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep057" component={Ep057} durationInFrames={Math.ceil(EP057_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep055" component={Ep055} durationInFrames={Math.ceil(EP055_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep027" component={Ep027} durationInFrames={Math.ceil(EP027_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-Ep028" component={Ep028} durationInFrames={Math.ceil(EP028_SECONDS * FPS)} fps={FPS} width={W} height={H} />
      <Composition id="Fakta-MixTest" component={MixTest} durationInFrames={MIXTEST_SECONDS * FPS} fps={FPS} width={W} height={H} defaultProps={{}} />
    </>
  );
};
