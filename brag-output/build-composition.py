from pathlib import Path
import json

base=Path(__file__).resolve().parent
out=base/'composition'
(out/'compositions').mkdir(exist_ok=True)
audio=json.loads((base/'audio-data.json').read_text())
peak=max(max(f['bands'][:2]) for f in audio['frames'][524:548])

common='''
@font-face{font-family:Manrope;src:url('assets/fonts/manrope-latin.woff2') format('woff2');font-weight:200 800;font-style:normal;font-display:block}
*{box-sizing:border-box;margin:0;padding:0}
#root{position:absolute;inset:0;font-family:Manrope,sans-serif;color:var(--color-ink,#1e252b)}
.ground{position:absolute;inset:0;background:var(--color-ground,#faf9f6)}
.scene-content{position:absolute;inset:0}
.ink{color:var(--color-ink,#1e252b)}
.accent{color:var(--color-accent,#2454d3)}
.label{font-size:30px;font-weight:650;letter-spacing:.005em;color:#596269}
.screen-stage{position:absolute;left:192px;top:222px;width:1536px;height:744px;border:2px solid #d4d8db;border-radius:22px;overflow:hidden;background:#dfe1df;box-shadow:0 24px 70px rgba(30,37,43,.18)}
.browser-bar{height:48px;background:#faf9f6;border-bottom:1px solid #d4d8db;display:flex;align-items:center;justify-content:center;color:#596269;font-size:28px;font-weight:600}
.dots{position:absolute;left:24px;top:18px;display:flex;gap:10px}.dots i{width:10px;height:10px;border-radius:50%;background:#a5adb2}
.screen-viewport{position:relative;height:696px;overflow:hidden}
.plate{position:absolute;inset:0}.plate img{display:block;width:1536px;height:960px;object-fit:contain;max-width:none}
.chapter{position:absolute;left:192px;top:99px;font-size:64px;font-weight:750;line-height:1.2;letter-spacing:-.045em}
.cursor{position:absolute;left:0;top:0;width:42px;height:54px;z-index:20;filter:drop-shadow(0 3px 3px rgba(0,0,0,.24));pointer-events:none}
.cursor svg{width:42px;height:54px}
'''
pointer='<svg viewBox="0 0 32 42" fill="none"><path d="M3 2v30l8-7 7 14 6-3-7-13h11L3 2Z" fill="#1e252b" stroke="#faf9f6" stroke-width="2.4" stroke-linejoin="round"/></svg>'

def scene(name,duration,css,markup,js):
    (out/'compositions'/f'{name}.html').write_text(f'''<template>
<style>{common}\n{css}</style>
<div id="root" data-composition-id="{name}" data-duration="{duration}" data-width="1920" data-height="1080">
 <div class="ground"></div>
 <div id="{name}-clip" class="clip scene-content" data-start="0" data-duration="{duration}" data-track-index="0">{markup}</div>
</div>
<script>
const tl=gsap.timeline({{paused:true}});
{js}
window.__timelines=window.__timelines||{{}};
window.__timelines['{name}']=tl;
</script>
</template>''')

scene('invitation',4.38,'''
#intro-brand{position:absolute;left:192px;top:174px;display:flex;align-items:center;gap:22px;font-size:46px;font-weight:800;letter-spacing:-.04em}
#intro-brand img{width:76px;height:76px}
#intro-heading{position:absolute;left:192px;top:344px;font-size:87px;line-height:1.12;font-weight:750;letter-spacing:-.055em}
#intro-heading strong{display:block;font-size:116px;font-weight:750;color:var(--color-accent,#2454d3);margin-top:12px}
#intro-sub{position:absolute;left:192px;top:635px;font-size:34px;line-height:1.5;font-weight:500;color:#596269}
#intro-screen{left:968px;top:260px;width:760px;height:526px;border-radius:20px}
#intro-screen .browser-bar{height:42px;font-size:30px}
#intro-screen .screen-viewport{height:484px}
#intro-screen img{width:100%;height:auto;object-fit:contain;display:block}
#intro-rule{position:absolute;left:192px;top:795px;width:120px;height:5px;background:var(--color-accent,#2454d3);border-radius:5px}
''','''
<div id="intro-brand"><img src="assets/communit-cit.svg" alt="CommunIT mark"><span data-var-text="brand-name">CommunIT</span></div>
<h1 id="intro-heading">Find your next<strong>communIT.</strong></h1>
<p id="intro-sub">Tech events across<br>the Philippines.</p>
<div id="intro-screen" class="screen-stage">
 <div class="browser-bar">communit-ph.tech</div>
 <div class="screen-viewport"><img src="assets/home.png" alt="Actual CommunIT homepage"></div>
</div>
<div id="intro-rule" aria-hidden="true"></div>
''','''
tl.fromTo('#intro-brand',{opacity:1,y:0},{opacity:1,y:0,duration:.1},0);
tl.fromTo('#intro-heading',{opacity:0,y:28},{opacity:1,y:0,duration:.6,ease:'expo.out'},.08);
tl.fromTo('#intro-sub',{opacity:0},{opacity:1,duration:.4,ease:'power2.out'},.38);
tl.fromTo('#intro-screen',{opacity:0,y:46,scale:.965},{opacity:1,y:0,scale:1,duration:.72,ease:'power3.out'},.56);
tl.fromTo('#intro-rule',{scaleX:0,transformOrigin:'0% 50%'},{scaleX:1,duration:.55,ease:'power3.out'},.56);
tl.to('#intro-heading',{opacity:0,y:-12,duration:.24,ease:'power2.in'},4.10);
tl.to('#intro-sub',{opacity:0,duration:.18},4.15);
tl.to('#intro-screen',{opacity:0,duration:.22},4.16);
''')

scene('discover',8.73,'''
#event-detail-plate,#selected-plate{opacity:0}
''',f'''
<h2 class="chapter" id="discover-title">Find an event. <span class="accent">See the details.</span></h2>
<div class="screen-stage" id="discover-screen">
 <div class="browser-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>communit-ph.tech</div>
 <div class="screen-viewport">
  <div class="plate" id="list-plate"><img src="assets/events.png" alt="Actual upcoming events and calendar"></div>
  <div class="plate" id="selected-plate"><img src="assets/event-selected.png" alt="The n8n event in the list"></div>
  <div class="plate" id="event-detail-plate"><img src="assets/event-detail.png" alt="Actual n8n event detail, including waitlist and venue uncertainty"></div>
 </div>
</div>
<div class="cursor" id="discover-pointer" aria-hidden="true">{pointer}</div>
''','''
tl.fromTo('#discover-title',{opacity:0,y:14},{opacity:1,y:0,duration:.4,ease:'power3.out'},0);
tl.fromTo('#discover-screen',{opacity:0,y:28,scale:.98},{opacity:1,y:0,scale:1,duration:.55,ease:'power3.out'},0);
tl.fromTo('#discover-pointer',{opacity:0,x:1430,y:750},{opacity:1,x:1430,y:750,duration:.2},1.65);
// beat-grid: selected list state lands at absolute 6.56s; text then holds.
tl.fromTo('#selected-plate',{opacity:0},{opacity:1,duration:.24,ease:'power1.out'},2.18);
tl.to('#list-plate',{opacity:0,duration:.2},2.22);
tl.to('#discover-pointer',{x:660,y:535,duration:1.05,ease:'power2.inOut'},2.72);
tl.to('#discover-pointer',{scale:.82,duration:.09,ease:'power2.in'},4.27);
// beat-locked: detail lands at absolute 8.74s.
tl.fromTo('#event-detail-plate',{opacity:0},{opacity:1,duration:.24,ease:'power1.out'},4.36);
tl.to('#selected-plate',{opacity:0,duration:.18},4.42);
tl.to('#discover-pointer',{scale:1,duration:.14,ease:'power2.out'},4.36);
tl.to('#discover-pointer',{opacity:0,duration:.2},4.70);
tl.set('#discover-pointer',{x:1060,y:700,scale:1},7.5);
tl.to('#discover-pointer',{opacity:1,duration:.15},7.52);
tl.to('#discover-pointer',{x:1428,y:301,duration:.92,ease:'power2.inOut'},7.55);
tl.to('#discover-pointer',{scale:.82,duration:.1},8.60);
''')

scene('learning',4.36,'''
#learning-plate img{position:absolute;left:-120px;top:-220px;width:2200px;height:1375px;max-width:none}
#learning-sub{position:absolute;left:1112px;top:123px;font-size:30px;line-height:1.3;font-weight:600;color:#596269}
''','''
<h2 class="chapter" id="learning-title">Keep <span class="accent">learning.</span></h2>
<p id="learning-sub">Courses &amp; certification offers</p>
<div class="screen-stage" id="learning-screen">
 <div class="browser-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>communit-ph.tech</div>
 <div class="screen-viewport"><div class="plate" id="learning-plate"><img src="assets/courses.png" alt="Real learning cards and their eligibility conditions"></div></div>
</div>
''','''
// beat-locked: Courses navigation at absolute 13.11s.
tl.fromTo('#learning-screen',{opacity:0},{opacity:1,duration:.25,ease:'power1.out'},0);
tl.fromTo('#learning-title',{opacity:0,y:14},{opacity:1,y:0,duration:.42,ease:'power3.out'},.06);
tl.fromTo('#learning-sub',{opacity:0},{opacity:1,duration:.3},.25);
tl.to('#learning-plate',{y:-86,duration:1.15,ease:'power2.inOut'},2.24);
tl.to('#learning-screen',{opacity:0,y:-10,duration:.24,ease:'power2.in'},4.10);
tl.to('#learning-title,#learning-sub',{opacity:0,duration:.20},4.14);
''')

scene('invitation-end',4.53,'''
#outro-mark{position:absolute;left:875px;top:186px;width:170px;height:170px}
#outro-name{position:absolute;top:399px;width:100%;text-align:center;font-size:102px;line-height:1.2;letter-spacing:-.055em;font-weight:800}
#outro-message{position:absolute;top:568px;width:100%;text-align:center;font-size:36px;font-weight:550;color:#596269}
#outro-link{position:absolute;top:686px;left:192px;right:192px;text-align:center;font-size:50px;line-height:1.4;letter-spacing:-.025em;font-weight:750;color:var(--color-accent,#2454d3)}
#outro-credit{position:absolute;top:946px;left:192px;right:192px;text-align:center;font-size:28px;font-weight:500;color:#596269}
''','''
<img id="outro-mark" src="assets/communit-cit.svg" alt="CommunIT mark">
<h2 id="outro-name" data-var-text="brand-name">CommunIT</h2>
<p id="outro-message">Built for the Philippine tech community.</p>
<p id="outro-link" data-var-text="closing-link">Explore communit-ph.tech</p>
<p id="outro-credit">Music: Sascha Ende · ende.app · CC BY 4.0</p>
''',f'''
// beat-locked: identity landing begins at absolute 17.47s.
// Audio-derived entrance scale; bass peak {peak:.4f}. Settles once, no pulse loop.
tl.fromTo('#outro-mark',{{opacity:0,scale:{1+.05*peak:.4f}}},{{opacity:1,scale:1,duration:.55,ease:'power3.out'}},0);
tl.fromTo('#outro-name',{{opacity:0,y:20}},{{opacity:1,y:0,duration:.5,ease:'expo.out'}},.12);
tl.fromTo('#outro-message',{{opacity:0}},{{opacity:1,duration:.35}},.35);
tl.fromTo('#outro-link',{{opacity:0,y:10}},{{opacity:1,y:0,duration:.42,ease:'power3.out'}},.55);
tl.fromTo('#outro-credit',{{opacity:0}},{{opacity:1,duration:.25}},.60);
''')

variables=[{'id':'color-ground','type':'color','label':'Paper','default':'#faf9f6'}, {'id':'color-ink','type':'color','label':'Ink','default':'#1e252b'}, {'id':'color-accent','type':'color','label':'Cobalt','default':'#2454d3'}, {'id':'brand-name','type':'string','label':'Brand name','default':'CommunIT'}, {'id':'closing-link','type':'string','label':'Closing invitation','default':'Explore communit-ph.tech'}]
hosts='\n'.join(f'<div id="{n}" class="clip" data-composition-id="{n}" data-composition-src="compositions/{n}.html" data-start="{s}" data-duration="{d}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>' for n,s,d in [('invitation',0,4.38),('discover',4.38,8.73),('learning',13.11,4.36),('invitation-end',17.47,4.53)])
(out/'index.html').write_text(f'''<!doctype html>
<html lang="en" data-composition-variables='{json.dumps(variables)}'>
<head><meta charset="utf-8"><meta name="viewport" content="width=1920,height=1080"><title>CommunIT — Find your next community</title>
<script src="assets/vendor/gsap.min.js"></script>
<style>:root{{--color-ground:#faf9f6;--color-ink:#1e252b;--color-accent:#2454d3}}*{{box-sizing:border-box}}html,body{{margin:0;width:1920px;height:1080px;overflow:hidden;background:#faf9f6}}#root{{position:absolute;inset:0}}#root>.clip{{position:absolute;inset:0}}</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="22" data-width="1920" data-height="1080" data-fps="30">
{hosts}
<audio id="music" class="clip" data-start="0" data-duration="22" data-track-index="10" data-volume="0.30" data-fade-in="0.5" data-fade-out="1.3" src="assets/music/happy-beats-business-moves-vol-12-by-ende-dot-app.mp3"></audio>
<audio id="event-click" class="clip" data-start="8.74" data-duration="0.011" data-track-index="11" data-volume="0.55" src="assets/sfx/click_003.ogg"></audio>
<audio id="courses-click" class="clip" data-start="13.11" data-duration="0.06" data-track-index="11" data-volume="0.45" src="assets/sfx/click2.ogg"></audio>
</div><script>window.__timelines=window.__timelines||{{}};window.__timelines.main=gsap.timeline({{paused:true}});</script></body></html>''')
(out/'meta.json').write_text(json.dumps({'id':'communit-launch','name':'CommunIT — Find your next community','createdAt':'2026-12-09T11:29:22Z'},indent=2))
(base/'share-copy.txt').write_text('Find your next community. CommunIT brings Philippine tech events and learning opportunities together: https://communit-ph.tech\n\nMusic: Sascha Ende — ende.app, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).\n')
(base/'credits.txt').write_text('''CommunIT launch video — December 9, 2026

Music: Happy Beats / Business Moves Vol. 12 — Sascha Ende.
Source: https://ende.app/en
License: Creative Commons Attribution 4.0 International
https://creativecommons.org/licenses/by/4.0/
Changes: first 22 seconds excerpted; gain reduced; fade-in/out; mixed with UI SFX.

SFX: Kenney, supplied with brag skill (interface/click_003.ogg and ui/click2.ogg).
Source: https://kenney.nl/

Interface: CommunIT, captured December 9, 2026 from https://communit-ph.tech.
Event posters/provider artwork appear in their original public listing context; ownership remains with their respective creators. No partnership or endorsement is asserted.
Logo: original CommunIT C/i/t SVG from frontend/public/brand/communit-cit.svg.
Font: Manrope, SIL Open Font License; see composition/assets/fonts/OFL.txt.
Motion: Hyperframes v0.10.27, GSAP 3.15.0. Screen-stage structure adapted from the Hyperframes browser-device-stage registry component.
''')
print('Built four editable scenes, 22 seconds, 1920x1080 at 30fps.')
