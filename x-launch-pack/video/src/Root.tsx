import { Composition } from "remotion";
import { Opener, Live } from "./Film2";
export const Root = () => <><Composition id="opener" component={Opener} durationInFrames={900} fps={60} width={1920} height={1080} /><Composition id="live" component={Live} durationInFrames={480} fps={60} width={1920} height={1080} /></>;
