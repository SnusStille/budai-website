import { test, expect, type Page } from "@playwright/test";

declare global { interface Window { __openingPoses:Array<{z:number;phase:string;sequence:string;brains:number;loaders:number}>; } }
async function quiet(page:Page,skip=true){
  await page.addInitScript(skip=>{
    if(skip)sessionStorage.setItem("budai:cinematic-intro:v1","1");
    localStorage.setItem("budai-cookies","declined");sessionStorage.setItem("budai-buddy-popup-dismissed","true");sessionStorage.setItem("budai-end-toast","1");
  },skip);
}
async function openLanding(page:Page){
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-budai-intro","done",{timeout:15000});
}
async function dive(page:Page,p:number){
  await page.locator("#signal").evaluate((el,p)=>scrollTo({top:el.getBoundingClientRect().top+scrollY+(el.clientHeight-innerHeight)*p,behavior:"instant" as ScrollBehavior}),p);
  await page.waitForTimeout(400);
}

test("the opening enters the intended cortex and keeps the same pose and connected canvas on the landing hero",async({page})=>{
  await quiet(page,false);
  await page.addInitScript(()=>{
    window.__openingPoses=[];
    new MutationObserver(()=>{
      const el=document.querySelector<HTMLCanvasElement>("[data-brain-canvas]");
      if(!el?.dataset.cameraZ)return;
      window.__openingPoses.push({z:Number(el.dataset.cameraZ),phase:document.documentElement.dataset.budaiIntro??"",sequence:el.dataset.sequence??"",brains:document.querySelectorAll("[data-brain-canvas]").length,loaders:document.querySelectorAll("[data-global-loader]").length});
    }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:["data-camera-z","data-budai-intro","data-sequence"]});
  });
  await openLanding(page);
  const brain=page.locator("[data-brain-canvas]");
  const canvas=await brain.elementHandle();
  await expect(brain).toHaveAttribute("data-rendered","true");
  await expect(page.locator("html")).toHaveAttribute("data-budai-intro","done");
  await expect(brain).toHaveAttribute("data-sequence","hero");
  const poses=await page.evaluate(()=>window.__openingPoses),opening=poses.filter(p=>p.sequence==="intro");
  expect(opening.some(p=>p.z<.8&&p.z>-.8),JSON.stringify(opening.map(p=>p.z))).toBe(true);
  expect(opening.some(p=>p.z<0)).toBe(true);
  expect(Math.max(...poses.map(p=>p.brains))).toBe(1);expect(Math.max(...poses.map(p=>p.loaders))).toBe(1);
  expect(Number(await brain.getAttribute("data-camera-z"))).toBeCloseTo(opening.at(-1)!.z,3);
  expect(await canvas!.evaluate(el=>el.isConnected)).toBe(true);
  await expect(page.locator("#intelligence [data-budai-mark],#intelligence canvas")).toHaveCount(0);
  await page.screenshot({path:"test-results/confluence-landing-desktop.png"});
  await test.info().attach("actual-opening-camera",{body:JSON.stringify(poses),contentType:"application/json"});
});

for(const viewport of [{width:1440,height:1000},{width:834,height:1112},{width:390,height:844}])test(`real Playground arrival ${viewport.width}: one projected DOM surface, matched information signal, reversible, editable and expandable`,async({page})=>{
  await page.setViewportSize(viewport);await quiet(page);
  const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await openLanding(page);
  const brain=page.locator("[data-brain-canvas]"),surface=page.locator("[data-playground-surface]"),anchor=page.locator("[data-playground-arrival]");
  await dive(page,.15);
  await expect(brain).toHaveAttribute("data-rendered","true");
  await expect(page.locator("#signal")).toHaveAttribute("data-brain-journey","true");
  await expect(page.locator("#signal .original-brain-stage")).toHaveCount(5);
  const input=page.getByRole("textbox",{name:"Message BudAI",exact:true}),sameInput=await input.elementHandle();
  const widths:number[]=[];
  for(const p of [.78,.86,.94]){
    await dive(page,p);
    await expect.poll(async()=>Math.abs(Number((await brain.getAttribute("data-signal-bounds"))?.split(",")[1])-((await surface.boundingBox())?.y??0))).toBeLessThan(2);
    const box=(await surface.boundingBox())!;widths.push(box.width);
    const projection=await brain.evaluate(el=>{
      const c=el.getBoundingClientRect(),m=el.getAttribute("data-signal-matrix")!.split(",").map(Number),w=el.getAttribute("data-signal-world")!.split(",").map(Number);
      const [x,y,z]=w,cw=m[3]*x+m[7]*y+m[11]*z+m[15];
      return {x:c.left+((m[0]*x+m[4]*y+m[8]*z+m[12])/cw*.5+.5)*c.width,y:c.top+(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/cw*.5)*c.height};
    });
    expect(projection.x).toBeCloseTo(box.x+box.width*.5,0);expect(projection.y).toBeCloseTo(box.y,0);
    await expect(surface).toHaveCount(1);await expect(page.locator("[data-global-loader]")).toHaveCount(0);
    await page.screenshot({path:`test-results/playground-arrival-${viewport.width}-${p}.png`});
  }
  expect(widths[1]).toBeGreaterThan(widths[0]);expect(widths[2]).toBeGreaterThan(widths[1]);
  const pose=await brain.getAttribute("data-camera-pose");
  await dive(page,.86);await dive(page,.94);await expect(brain).toHaveAttribute("data-camera-pose",pose!);
  await dive(page,1);await expect(anchor).toHaveAttribute("data-arrival","1.0000");
  await expect(page.locator(".playground-plane")).toHaveCSS("transform","none");
  expect(await sameInput!.evaluate(el=>el.isConnected)).toBe(true);
  await input.fill("Keep this real input while changing the camera view.");
  await expect(page.getByRole("button",{name:"Send message",exact:true})).toBeEnabled();
  await page.getByRole("button",{name:"Expand Playground",exact:true}).click();
  await expect(anchor).toHaveAttribute("data-expanded","true");
  const expanded=(await surface.boundingBox())!;
  expect(expanded.x).toBeLessThanOrEqual(13);expect(expanded.y).toBeLessThanOrEqual(13);
  expect(expanded.width).toBeGreaterThan(viewport.width-27);
  await expect(input).toHaveValue("Keep this real input while changing the camera view.");
  await page.getByRole("button",{name:"Minimize Playground",exact:true}).click();
  await expect(anchor).toHaveAttribute("data-expanded","false");
  expect(errors).toEqual([]);
});

test("Confluence contains a real travelling signal and pauses on reduced motion without another logo canvas",async({page})=>{
  await quiet(page);await openLanding(page);
  const mark=page.locator("[data-playground-surface] [data-budai-mark=confluence]").first();
  await mark.scrollIntoViewIfNeeded();
  await expect(mark).toHaveAttribute("data-mark-motion","running");
  const offsets=await mark.locator(".confluence-trace").first().evaluate(el=>{
    const animation=el.getAnimations()[0];animation.pause();animation.currentTime=1200;const a=getComputedStyle(el).strokeDashoffset;
    animation.currentTime=2100;const b=getComputedStyle(el).strokeDashoffset;animation.play();return [a,b];
  });
  expect(offsets[0]).not.toBe(offsets[1]);
  await expect(page.locator("#waitlist [data-budai-mark=confluence]")).toHaveAttribute("data-mark-motion","paused");
  await page.emulateMedia({reducedMotion:"reduce"});await expect(mark).toHaveAttribute("data-mark-motion","paused");
  await expect(mark.locator(".confluence-signal")).toHaveCSS("display","none");
  await expect(page.locator("[data-brain-canvas],[data-world-canvas]")).toHaveCount(0);
  await page.emulateMedia({reducedMotion:"no-preference"});await expect(mark).toHaveAttribute("data-mark-motion","running");
  await page.evaluate(()=>scrollTo({top:0,behavior:"instant" as ScrollBehavior}));
  await expect(page.locator("[data-brain-canvas]")).toHaveCount(1);await expect(page.locator("[data-global-loader]")).toHaveCount(0);
});
