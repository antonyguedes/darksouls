/*
 * cinematic-web-studio component library.
 * Copy this whole folder to src/components/cinematic/ and import from "@/components/cinematic".
 * Peer deps: gsap @gsap/react lenis motion (and Tailwind v4 with cinematic.css imported).
 */

// runtime
export { CinematicBootScript, CINEMATIC_BOOT } from "./_lib/boot";
export { SmoothScrollProvider, CinematicProvider, useSmoothScroll } from "./SmoothScrollProvider";
export { useCinematicMode, useMediaQuery, isStill } from "./_lib/mode";
export { Reveal } from "./Reveal";
export { CountUp } from "./CountUp";

// media & atmosphere
export { HeroVideoStage, type Scrim } from "./HeroVideoStage";
export { FrameSequenceCanvas, type FrameCaption } from "./FrameSequenceCanvas";
export { FilmGrainOverlay, EdgeVignette, CornerLightLeak, DriftingGradientMesh } from "./Atmosphere";
export { AmbientParticleDust } from "./AmbientParticleDust";

// typographic signatures (Grigoletto / Awwwards)
export { GiantBackdropTitle } from "./GiantBackdropTitle";
export { InlineMediaHeadline, type HeadlineSegment, type InlineMedia } from "./InlineMediaHeadline";
export { SplitHorizonBar } from "./SplitHorizonBar";
export { CircularTextBadge } from "./CircularTextBadge";
export { WordMaskReveal } from "./WordMaskReveal";
export { LineMaskReveal } from "./LineMaskReveal";
export { CursorKineticTitle } from "./CursorKineticTitle";
export { FloatingStatCards, type StatCard } from "./FloatingStatCards";

// navigation & CTAs
export { FloatingGlassNav, type NavLink } from "./FloatingGlassNav";
export { SplitIconCTA } from "./SplitIconCTA";
export { MagneticButton } from "./MagneticButton";
export { PlayReelModalButton } from "./PlayReelModalButton";

// scroll choreography & sections
export { MultiStateHeroTransition, type StageLayer, type LayerState } from "./MultiStateHeroTransition";
export { PinnedHorizontalTrack } from "./PinnedHorizontalTrack";
export { StickyStorySplit, type StoryStep, type StoryMedia } from "./StickyStorySplit";
export { StickyPhoneScreenSwap, type PhoneScreen } from "./StickyPhoneScreenSwap";
export { PerspectiveDashboardReveal, type DashCard } from "./PerspectiveDashboardReveal";
export { CursorFollowPreviewList, type PreviewRow } from "./CursorFollowPreviewList";
export { BentoGlowGrid, type BentoItem } from "./BentoGlowGrid";
export { DuotoneHoverCard } from "./DuotoneHoverCard";
export { InfiniteMarquee } from "./InfiniteMarquee";
export { HotspotLookbook, type Hotspot } from "./HotspotLookbook";
export { CountdownUrgency } from "./CountdownUrgency";
