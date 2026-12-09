/** The key remains as a legacy marker for entries through the landing intro. */
export const INTRO_SESSION_KEY = "budai:cinematic-intro:v1";
export const INTRO_READY_MS = 8000;
export const INTRO_MS = 2600;
export const INTRO_REVEAL_MS = 650;
export const INTRO_GUARD_MS = INTRO_READY_MS + INTRO_MS + INTRO_REVEAL_MS + 1000;

const productAnchors = ["#signal", "#playground"];
export const isProductAnchor = (hash: string) => productAnchors.includes(hash);

// Product deep links need to paint their destination on the first frame.
export const introBootstrap = `(()=>{try{const n=navigator;const landing=location.pathname==='/'||location.pathname==='/sv'||location.pathname==='/sv/';const play=landing&&!${JSON.stringify(productAnchors)}.includes(location.hash)&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!n.connection?.saveData;document.documentElement.dataset.budaiIntro=play?'preparing':'done';if(play){window.__budaiIntroGuard=setTimeout(()=>{document.documentElement.dataset.budaiIntro='done';const m=document.getElementById('main');if(m){m.inert=false;m.removeAttribute('aria-busy')}dispatchEvent(new Event('budai:intro-guard'))},${INTRO_GUARD_MS})}}catch{document.documentElement.dataset.budaiIntro='done'}})()`;
