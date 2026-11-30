import { Composition } from "remotion";
import { LiveFilm } from "./Film";
export const Root = () => <Composition id="live" component={LiveFilm} durationInFrames={720} fps={60} width={1080} height={1080} />;
