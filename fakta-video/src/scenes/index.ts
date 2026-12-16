// Scene library (owner, 3 Dec 2026). See CLAUDE.md "Scene library" for the rules (4-6 looks per episode, never the
// same look twice in a row, eased transitions, always-moving camera).
export { Backdrop, Grade, Layer, Shot, TRANS, lerp, ramp, useShot, type Enter, type Look, type Move } from "./shot";
export { BeforeAfterScene, FaceScene, MapZoomScene, NumbersScene, SplitScene, TimelineScene, shapeOf, type Mood } from "./scenes";
export { PaperScene, type CrewMood, type PaperKind, type TimeOfDay } from "./paper";
export { CalendarScene, Icon, ReliefScene, RouteScene, type IconKind } from "./story";
export { CaveWall, HandShape, HandStencil, OCHRE, OCHRE_LIGHT, StencilWall } from "./cave";
export { ReefWall } from "./reef";
