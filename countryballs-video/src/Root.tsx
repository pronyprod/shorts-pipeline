import { Composition, Folder, Still } from "remotion";
import { EmblemCheck } from "./countryballs/EmblemCheck";
import { calculateFormatMetadata, FormatEpisode } from "./countryballs/formats/FormatEpisode";
import { MyComposition } from "./Composition";
import { TestVertical } from "./TestVertical";
import {
  calculateFlagFamilyMetadata,
  FlagFamilyEpisode,
} from "./countryballs/FlagFamilyEpisode";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="TestVertical"
        component={TestVertical}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* long-form quizzes (owner 28 Dec 2026; ci/longform.mjs) */}
      <Folder name="LongForm">
        <Composition
          id="LF001Q"
          component={FlagFamilyEpisode}
          durationInFrames={600}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "lf001q", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="LF002Q"
          component={FlagFamilyEpisode}
          durationInFrames={600}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "lf002q", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
      </Folder>
      <Folder name="FlagFamily">
        <Composition
          id="Ep001"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep001", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep001V2"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep001v2", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep002"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep002", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep002V2"
          component={FlagFamilyEpisode}
          durationInFrames={577}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep002v2", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep003"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep003", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep004"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep004", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep005"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep005", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep006"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep006", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep007"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep007", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep008"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep008", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep009"
          component={FormatEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep009" }}
          calculateMetadata={calculateFormatMetadata}
        />
        <Composition
          id="Ep010"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep010", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep014"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep014", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep022"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep022", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep023"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep023", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep025"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep025", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep026"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep026", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep027"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep027", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep028"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep028", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep029"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep029", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep030"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep030", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep031"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep031", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep032"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep032", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep033"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep033", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep034"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep034", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep035"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep035", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep036"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep036", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep037"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep037", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep038"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep038", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep039"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep039", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep040"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep040", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep041"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep041", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep042"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep042", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep043"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep043", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep044"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep044", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep045"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep045", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep046"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep046", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep047"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep047", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep048"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep048", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep049"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep049", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep050"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep050", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep051"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep051", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep052"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep052", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep053"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep053", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep054"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep054", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep055"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep055", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep056"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep056", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep057"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep057", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep058"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep058", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep021"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep021", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep018"
          component={FlagFamilyEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep018", music: "" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="Ep011"
          component={FormatEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep011" }}
          calculateMetadata={calculateFormatMetadata}
        />
        <Composition
          id="Ep012"
          component={FormatEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep012" }}
          calculateMetadata={calculateFormatMetadata}
        />
        <Composition
          id="Ep013"
          component={FormatEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep013" }}
          calculateMetadata={calculateFormatMetadata}
        />
        <Composition
          id="Ep015"
          component={FormatEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep015" }}
          calculateMetadata={calculateFormatMetadata}
        />
        <Composition
          id="Ep016"
          component={FormatEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep016" }}
          calculateMetadata={calculateFormatMetadata}
        />
        <Composition
          id="Ep017"
          component={FormatEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep017" }}
          calculateMetadata={calculateFormatMetadata}
        />
        <Composition
          id="Ep024"
          component={FormatEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep024" }}
          calculateMetadata={calculateFormatMetadata}
        />
        <Composition
          id="Ep019"
          component={FormatEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep019" }}
          calculateMetadata={calculateFormatMetadata}
        />
        <Composition
          id="Ep020"
          component={FormatEpisode}
          durationInFrames={570}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "ep020" }}
          calculateMetadata={calculateFormatMetadata}
        />
      </Folder>
      <Folder name="Tests">
        <Still id="EmblemCheck" component={EmblemCheck} width={1080} height={940} />
        <Composition
          id="TemplateTest"
          component={FlagFamilyEpisode}
          durationInFrames={150}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "templatetest", music: "music/flag-family-loop.wav" }}
          calculateMetadata={calculateFlagFamilyMetadata}
        />
        <Composition
          id="FormatTest"
          component={FormatEpisode}
          durationInFrames={150}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ episodeId: "formattest" }}
          calculateMetadata={calculateFormatMetadata}
        />
      </Folder>
    </>
  );
};
