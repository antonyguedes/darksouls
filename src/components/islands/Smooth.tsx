import { SmoothScrollProvider } from "@/components/cinematic/SmoothScrollProvider";

/** Document-wide runtime: Lenis smooth scroll, the reveal observer and [data-hydrated]. Renders nothing. */
export default function Smooth() {
  return <SmoothScrollProvider lerp={0.09}>{null}</SmoothScrollProvider>;
}
