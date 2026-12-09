/**
 * Server-safe boot script. Render <CinematicBootScript /> inside <head> of the root layout.
 *
 * Runs before React hydrates:
 *  - adds `js` to <html> so hidden "pre-reveal" states only apply when JS is alive;
 *  - sets `data-qa="1"` when the URL has ?qa=1 (screenshot mode: every reveal is forced to its
 *    final state, smooth scroll and pinning are disabled, the page is laid out "unrolled").
 *
 * No "use client" on purpose: this file is imported by server components (layout.tsx).
 */
export const CINEMATIC_BOOT = `(function(){var d=document.documentElement;d.classList.add('js');try{var q=new URLSearchParams(location.search);if(q.get('qa')==='1'){d.setAttribute('data-qa','1');}}catch(e){}})();`;

export function CinematicBootScript() {
  return <script id="cinematic-boot" dangerouslySetInnerHTML={{ __html: CINEMATIC_BOOT }} />;
}
