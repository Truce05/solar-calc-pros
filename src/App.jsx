import { useState, useRef, useEffect, useCallback, createContext, useContext } from "react";

/* ─── Journey Context (avoids prop-drilling through every calc) ── */
const JourneyCtx = createContext({journeyMode:false,journeyProject:null,onJourneySave:null});

/* ══════════════════════════════════════════════════════════════
   SOLAR CALCULATOR PROS v2.0
   ─ Zero AI Dependencies  ─ Project Management
   ─ Cross-Calculator Data Flow  ─ Branded PDF Reports
   ─ Drag-to-Reorder Canvas  ─ PWA & SEO Ready
══════════════════════════════════════════════════════════════ */

/* ─── Theme Palettes ─────────────────────────────────────── */
const LIGHT = {
  bg:"#f1f5f9",card:"#ffffff",cardAlt:"#f8fafc",border:"#e2e8f0",
  amber:"#f97316",amberGlow:"#f9731618",sky:"#1e4080",skyGlow:"#1e408012",
  green:"#16a34a",red:"#dc2626",text:"#0f172a",muted:"#64748b",
  mutedLight:"#94a3b8",purple:"#a78bfa",orange:"#fb923c",
};
const DARK = {
  bg:"#0f172a",card:"#1e293b",cardAlt:"#263347",border:"#334155",
  amber:"#f97316",amberGlow:"#f9731620",sky:"#38bdf8",skyGlow:"#38bdf815",
  green:"#4ade80",red:"#f87171",text:"#e2e8f0",muted:"#94a3b8",
  mutedLight:"#cbd5e1",purple:"#c4b5fd",orange:"#fb923c",
};
// Mutable — updated before every render by Object.assign(C, activeTheme)
const C = {...LIGHT};

/* ─── Global CSS (function so it re-evaluates with active theme) ─ */
const buildGCSS = (C) => `
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&family=Barlow:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
  *,*::before,*::after{box-sizing:border-box;}body{margin:0;}
  input:focus,select:focus,textarea:focus{outline:none;}
  input[type=number]::-webkit-outer-spin-button,input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;}
  ::-webkit-scrollbar{width:5px;height:5px;}
  ::-webkit-scrollbar-track{background:${C.bg};}
  ::-webkit-scrollbar-thumb{background:${C.sky};border-radius:3px;}
  .calc-card:hover{border-color:${C.amber}!important;transform:translateY(-2px);}
  .nav-link{color:#cbd5e1;text-decoration:none;font-size:13px;font-weight:500;letter-spacing:.05em;text-transform:uppercase;transition:color .2s;}
  .nav-link:hover,.nav-link.active{color:${C.amber}!important;}
  .suggest-item:hover{background:${C.cardAlt}!important;}
  .drag-card{cursor:grab;user-select:none;transition:all .15s;}
  .drag-card.dragging{opacity:.45;cursor:grabbing;}
  .drop-target{border-color:${C.amber}!important;background:${C.amberGlow}!important;}
  .toast{position:fixed;bottom:24px;right:24px;z-index:9999;background:${C.card};border:1px solid ${C.green};color:${C.green};padding:10px 18px;border-radius:8px;font-size:13px;font-family:'Barlow',sans-serif;font-weight:600;box-shadow:0 8px 32px rgba(0,0,0,0.35);animation:slideUp .25s ease;}
  @keyframes slideUp{from{transform:translateY(16px);opacity:0}to{transform:translateY(0);opacity:1}}
  .modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:1000;display:flex;align-items:center;justify-content:center;padding:16px;}
  .journey-step.completed{opacity:.6;}
  .journey-step.active{border-color:${C.amber}!important;}
  .hero-nav-btn{display:inline-flex;flex-direction:column;align-items:center;gap:8px;padding:16px 22px;border-radius:12px;cursor:pointer;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.18);transition:border-color .2s,background .2s,transform .18s;text-decoration:none;min-width:110px;backdrop-filter:blur(4px);}
  .hero-nav-btn:hover,.hero-nav-btn.active{border-color:#fbbf24;background:rgba(251,191,36,0.14);transform:translateY(-3px);}
  .hero-nav-btn .hnb-icon{font-size:24px;line-height:1;}
  .hero-nav-btn .hnb-label{font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:700;color:rgba(255,255,255,0.9);text-transform:uppercase;letter-spacing:.05em;}
  .hero-nav-btn.active .hnb-label{color:#fbbf24;}
  /* ── Logo animations ── */
  @keyframes lm-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  @keyframes lm-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
  @keyframes lm-bolt{0%,84%,100%{opacity:0.82}88%{opacity:0.15}93%{opacity:1}97%{opacity:0.35}}
  @keyframes lm-glow{0%,100%{opacity:0.07}50%{opacity:0.2}}
  .lm-rays-primary{transform-origin:100px 96px;animation:lm-spin 18s linear infinite;}
  .lm-rays-secondary{transform-origin:100px 96px;animation:lm-spin 28s linear infinite reverse;}
  .lm-sun{transform-origin:100px 96px;animation:lm-pulse 3.2s ease-in-out infinite;}
  .lm-bolt{animation:lm-bolt 4s ease-in-out infinite;}
  .lm-glow{animation:lm-glow 3.2s ease-in-out infinite;}
  @media(prefers-reduced-motion:reduce){
    .lm-rays-primary,.lm-rays-secondary,.lm-sun,.lm-bolt,.lm-glow{animation:none;}
  }
  /* ── Nav mobile ── */
  @media(max-width:480px){
    nav{padding:0 12px !important;}
    .nav-label{display:none;}
  }
  @media(max-width:640px){
    .nav-links button{padding:6px 8px !important;}
  }
  /* ── Power flow animation ── */
  @keyframes flowDown{0%{top:-16%;opacity:0}10%{opacity:1}85%{opacity:1}100%{top:116%;opacity:0}}
  @keyframes nodePulse{0%,100%{box-shadow:0 0 0 0 ${C.amber}40}50%{box-shadow:0 0 0 10px ${C.amber}00}}
  @keyframes sunRay{0%,100%{transform:scale(1);filter:brightness(1)}50%{transform:scale(1.15);filter:brightness(1.4)}}
  .flow-vconn{position:relative;width:4px;height:36px;background:${C.border};border-radius:2px;margin:0 auto;overflow:visible;}
  .flow-vconn::before,.flow-vconn::after,.flow-vconn .vdot{
    content:'';position:absolute;left:50%;transform:translateX(-50%);
    width:10px;height:10px;border-radius:50%;
    background:${C.amber};box-shadow:0 0 6px ${C.amber}60;
    animation:flowDown 1.6s linear infinite;
  }
  .flow-vconn::before{animation-delay:0s;}
  .flow-vconn::after{animation-delay:.53s;}
  .flow-vconn .vdot{animation-delay:1.06s;}
  .flow-vconn.sky-vconn::before,.flow-vconn.sky-vconn::after,.flow-vconn.sky-vconn .vdot{background:${C.sky};box-shadow:0 0 6px ${C.sky}60;}
  .sys-node{width:100%;display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:10px;cursor:pointer;border:2px solid ${C.border};background:${C.card};transition:border-color .2s,background .2s,transform .18s;position:relative;text-align:left;}
  .sys-node:hover{border-color:${C.amber}50;background:${C.amberGlow};transform:translateX(3px);}
  .sys-node.active{border-color:${C.amber};background:${C.amberGlow};animation:nodePulse 2s ease-in-out infinite;}
  .sys-node .sn-icon{font-size:28px;line-height:1;flex-shrink:0;}
  .sys-node.active.sun-node .sn-icon{display:inline-block;animation:sunRay 2s ease-in-out infinite;}
  .sys-node .sn-label{font-family:'Barlow Condensed',sans-serif;font-size:14px;font-weight:700;color:${C.muted};text-transform:uppercase;letter-spacing:.05em;}
  .sys-node.active .sn-label{color:${C.amber};}
  .sys-node .sn-tag{font-size:9px;font-weight:700;padding:2px 6px;border-radius:8px;text-transform:uppercase;letter-spacing:.06em;margin-left:auto;flex-shrink:0;}
  .sys-node .sn-tag.dc{background:${C.amberGlow};color:${C.amber};border:1px solid ${C.amber}30;}
  .sys-node .sn-tag.ac{background:${C.skyGlow};color:${C.sky};border:1px solid ${C.sky}30;}
  /* ── Card grids responsive ── */
  @media(max-width:480px){
    .calc-card{transform:none !important;}
  }
  /* ── Section padding & responsive content width ── */
  /* --content-w scales from 980px on laptop to 1400px on wide desktop */
  :root{
    --content-w: 1280px;
    --section-px: 40px;
  }
  @media(max-width:1400px){ :root{ --content-w:1100px; --section-px:32px; } }
  @media(max-width:1100px){ :root{ --content-w:960px;  --section-px:28px; } }
  @media(max-width:900px){  :root{ --content-w:100%;   --section-px:24px; } }
  @media(max-width:640px){  :root{ --content-w:100%;   --section-px:16px; } }
  @media(max-width:480px){  :root{ --content-w:100%;   --section-px:12px; } }

  .scp-section{padding:48px var(--section-px);}
  .scp-inner{max-width:var(--content-w);margin:0 auto;}
  @media(min-width:1400px){ .scp-section{padding:56px var(--section-px);} }
  @media(max-width:640px){ .scp-section{padding:32px var(--section-px) !important;} }
  @media(max-width:480px){ .scp-section{padding:24px var(--section-px) !important;} }
  /* ── Theme transition ── */
  *{transition:background-color .2s ease,border-color .2s ease,color .15s ease;}
  input,select,textarea,button{transition:background-color .2s ease,border-color .2s ease,color .15s ease,opacity .15s ease;}
  @media print{
    body *{visibility:hidden!important;}
    #print-report,#print-report *{visibility:visible!important;}
    #print-report{position:fixed;top:0;left:0;width:100%;height:auto;z-index:99999;background:white;overflow:auto;}
    @page{margin:1.2cm;size:A4;}
  }

  /* ══ RESPONSIVE LAYOUT UTILITIES ═══════════════════════════
     All grid & tab classes use !important in media queries so
     they override inline React styles at the correct breakpoint.
  ═══════════════════════════════════════════════════════════ */

  /* Uniform tab/segment button token — applied via JS className */
  .scp-tab{
    min-height:44px;padding:9px 18px;border-radius:8px;
    display:inline-flex;align-items:center;justify-content:center;gap:6px;
    font-size:13px;font-weight:600;font-family:'Barlow',sans-serif;
    cursor:pointer;transition:all .2s;white-space:nowrap;flex-shrink:0;
  }
  /* Tab row wrapper — uniform stretch height */
  .scp-tabs{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;}
  .scp-tabs .scp-tab{flex:0 0 auto;}

  /* Responsive 2-col input grid */
  .rg2{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
  /* Responsive 3-col result grid */
  .rg3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;}
  /* 4-col load-calc appliance row */
  .rg4f{display:grid;grid-template-columns:2fr 1fr 80px 80px;gap:8px;align-items:end;}
  /* Formula guide sidebar layout */
  .fg-sidebar{display:grid;grid-template-columns:clamp(180px,16%,240px) 1fr;gap:24px;align-items:start;}
  .fg-sticky{position:sticky;top:76px;}
  /* Formula guide content scroll — custom scrollbar */
  .fg-content-panel::-webkit-scrollbar{width:5px;}
  .fg-content-panel::-webkit-scrollbar-track{background:transparent;}
  .fg-content-panel::-webkit-scrollbar-thumb{background:rgba(249,115,22,0.3);border-radius:3px;}
  .fg-content-panel::-webkit-scrollbar-thumb:hover{background:rgba(249,115,22,0.6);}
  /* Sidebar scroll */
  .fg-sticky::-webkit-scrollbar{width:3px;}
  .fg-sticky::-webkit-scrollbar-track{background:transparent;}
  .fg-sticky::-webkit-scrollbar-thumb{background:rgba(249,115,22,0.2);border-radius:2px;}
  /* Rankings bar */
  .rank-bar{width:80px !important;}
  @media(max-width:480px){
    .rank-bar{display:none !important;}
  }

  /* ── Formula Guide: category glow animations ───────────── */
  @keyframes fgGlowIn{
    0%  {box-shadow:0 0 0 0 var(--fg-glow,${C.amber}00), 0 4px 24px rgba(0,0,0,.15);}
    30% {box-shadow:0 0 0 4px var(--fg-glow,${C.amber}55), 0 4px 24px rgba(0,0,0,.15);}
    70% {box-shadow:0 0 0 3px var(--fg-glow,${C.amber}44), 0 4px 24px rgba(0,0,0,.15);}
    100%{box-shadow:0 0 0 2px var(--fg-glow,${C.amber}33), 0 4px 24px rgba(0,0,0,.15);}
  }
  @keyframes fgContentIn{
    from{opacity:0;transform:translateY(6px);}
    to  {opacity:1;transform:translateY(0);}
  }
  @keyframes fgNavPulse{
    0%  {transform:scale(1);}
    35% {transform:scale(1.22);}
    65% {transform:scale(0.96);}
    100%{transform:scale(1);}
  }
  .fg-content-panel{
    border-radius:12px;padding:28px;min-height:400px;
    transition:border-color .35s ease,box-shadow .35s ease,background .35s ease;
  }
  .fg-content-panel.glow-active{
    animation:fgGlowIn .55s ease forwards;
  }
  .fg-content-body{
    animation:fgContentIn .28s ease both;
  }
  .fg-nav-icon.pulse{
    display:inline-block;
    animation:fgNavPulse .4s ease;
  }
  .fg-breadcrumb{
    display:flex;align-items:center;gap:8px;
    padding:8px 12px 10px;margin-bottom:16px;
    border-radius:8px;font-size:12px;font-weight:700;
    text-transform:uppercase;letter-spacing:.07em;
    border-left:3px solid var(--fg-glow,${C.amber});
    background:linear-gradient(90deg,var(--fg-glow-bg,${C.amberGlow}) 0%,transparent 80%);
    animation:fgContentIn .22s ease both;
  }
  /* Sunlight browse table */
  .browse-tbl{display:grid;grid-template-columns:1fr 70px 70px 70px 90px;gap:0;}
  .browse-tbl-hdr{position:sticky;top:0;z-index:5;}
  /* Formula guide data rows with fixed first col */
  .fg-row-4{display:grid;grid-template-columns:220px 70px 100px 1fr;gap:10px;padding:7px 12px;}
  .fg-row-3a{display:grid;grid-template-columns:220px 60px 1fr;gap:10px;padding:7px 12px;}
  .fg-row-3b{display:grid;grid-template-columns:150px 1fr 1fr;gap:10px;padding:7px 12px;}
  .fg-row-3c{display:grid;grid-template-columns:180px 80px 1fr;gap:10px;padding:7px 12px;}
  .fg-row-3d{display:grid;grid-template-columns:180px 140px 1fr;gap:10px;padding:7px 12px;}
  .fg-row-3e{display:grid;grid-template-columns:160px 120px 1fr;gap:10px;padding:7px 12px;}
  .fg-row-awg{display:grid;grid-template-columns:60px 140px 1fr;gap:10px;padding:7px 12px;}
  /* Nav page tabs */
  .nav-links{display:flex;align-items:center;gap:2px;}
  .nav-label{display:inline;}
  @media(max-width:520px){
    .nav-label{display:none;}
    .nav-links button{padding:5px 8px !important;}
  }
  /* Nav logo size */
  .logo-text{font-size:21px;}

  /* ── 768px — Tablet ────────────────────────────────────── */
  @media(max-width:768px){
    .fg-sidebar{grid-template-columns:1fr !important;}
    .fg-sticky{position:static !important;max-height:none !important;overflow-y:visible !important;}
    .browse-tbl{grid-template-columns:1fr 70px 90px !important;}
    .browse-col-md{display:none !important;}
    .fg-row-4{grid-template-columns:1fr 1fr !important;}
    .fg-row-3a,.fg-row-3b,.fg-row-3c,.fg-row-3d,.fg-row-3e{grid-template-columns:1fr 1fr !important;}
    .fg-row-awg{grid-template-columns:60px 1fr !important;}
  }

  /* ── 640px — Large phone / small tablet ───────────────── */
  @media(max-width:640px){
    .rg2{grid-template-columns:1fr !important;}
    .rg3{grid-template-columns:1fr 1fr !important;}
    .rg4f{grid-template-columns:1fr 1fr !important;}
    .browse-tbl{grid-template-columns:1fr 70px !important;}
    .browse-col-sm{display:none !important;}
    .hero-nav-btn{min-width:85px !important;padding:12px 14px !important;}
    .scp-tab{padding:8px 14px !important;font-size:12px !important;}
    .logo-text{font-size:17px !important;}
  }

  /* ── 480px — Small phone ───────────────────────────────── */
  @media(max-width:480px){
    .rg3{grid-template-columns:1fr !important;}
    .rg4f{grid-template-columns:1fr !important;}
    .hero-nav-btn{min-width:75px !important;padding:10px 10px !important;}
    .hero-nav-btn .hnb-icon{font-size:20px !important;}
    .hero-nav-btn .hnb-label{font-size:11px !important;}
    .scp-tab{padding:8px 12px !important;font-size:11px !important;}
  }
`;

/* ─── Appliance Database ─────────────────────────────────── */
const APPLIANCES_DB = [
  {name:"LED Bulb",power:9,energySaver:true,category:"Lighting"},
  {name:"LED Downlight",power:12,energySaver:true,category:"Lighting"},
  {name:"LED Strip Light (5m)",power:30,energySaver:true,category:"Lighting"},
  {name:"CFL Bulb",power:14,energySaver:true,category:"Lighting"},
  {name:"Incandescent Bulb",power:60,energySaver:false,category:"Lighting"},
  {name:"Halogen Spotlight",power:50,energySaver:false,category:"Lighting"},
  {name:"Fluorescent Tube",power:36,energySaver:false,category:"Lighting"},
  {name:"Refrigerator (Energy Star)",power:100,energySaver:true,category:"Refrigeration"},
  {name:"Refrigerator (Standard)",power:200,energySaver:false,category:"Refrigeration"},
  {name:"Mini Fridge",power:80,energySaver:true,category:"Refrigeration"},
  {name:"Chest Freezer (Energy Star)",power:30,energySaver:true,category:"Refrigeration"},
  {name:"Upright Freezer",power:150,energySaver:false,category:"Refrigeration"},
  {name:"Laptop",power:45,energySaver:true,category:"Computing"},
  {name:"Desktop PC (efficient)",power:65,energySaver:true,category:"Computing"},
  {name:"Desktop PC (standard)",power:200,energySaver:false,category:"Computing"},
  {name:"Gaming PC",power:500,energySaver:false,category:"Computing"},
  {name:"Tablet / iPad",power:10,energySaver:true,category:"Computing"},
  {name:"Smartphone Charger",power:5,energySaver:true,category:"Computing"},
  {name:"Monitor (LED 24\")",power:24,energySaver:true,category:"Computing"},
  {name:"Wi-Fi Router",power:8,energySaver:true,category:"Computing"},
  {name:"LED TV (32\")",power:35,energySaver:true,category:"Entertainment"},
  {name:"LED TV (40\")",power:50,energySaver:true,category:"Entertainment"},
  {name:"LED TV (55\")",power:80,energySaver:true,category:"Entertainment"},
  {name:"LED TV (65\")",power:110,energySaver:false,category:"Entertainment"},
  {name:"Streaming Device",power:4,energySaver:true,category:"Entertainment"},
  {name:"Smart Speaker",power:5,energySaver:true,category:"Entertainment"},
  {name:"Ceiling Fan",power:55,energySaver:true,category:"Cooling"},
  {name:"Ceiling Fan (DC Motor)",power:30,energySaver:true,category:"Cooling"},
  {name:"Box Fan",power:100,energySaver:false,category:"Cooling"},
  {name:"Window AC (ES 5000 BTU)",power:400,energySaver:true,category:"Cooling"},
  {name:"Window AC (5000 BTU)",power:500,energySaver:false,category:"Cooling"},
  {name:"Window AC (10000 BTU)",power:900,energySaver:false,category:"Cooling"},
  {name:"Mini-Split AC – Inverter",power:600,energySaver:true,category:"Cooling"},
  {name:"Swamp Cooler",power:250,energySaver:true,category:"Cooling"},
  {name:"Heat Pump (HVAC)",power:1400,energySaver:true,category:"Heating"},
  {name:"Electric Space Heater",power:1500,energySaver:false,category:"Heating"},
  {name:"Infrared Heater",power:1000,energySaver:true,category:"Heating"},
  {name:"Electric Blanket",power:80,energySaver:true,category:"Heating"},
  {name:"Induction Cooktop (single)",power:1800,energySaver:true,category:"Kitchen"},
  {name:"Electric Stove (full range)",power:2000,energySaver:false,category:"Kitchen"},
  {name:"Microwave",power:1100,energySaver:false,category:"Kitchen"},
  {name:"Toaster",power:850,energySaver:false,category:"Kitchen"},
  {name:"Coffee Maker",power:900,energySaver:false,category:"Kitchen"},
  {name:"Electric Kettle",power:1200,energySaver:false,category:"Kitchen"},
  {name:"Instant Pot",power:700,energySaver:true,category:"Kitchen"},
  {name:"Dishwasher (Energy Star)",power:1200,energySaver:true,category:"Kitchen"},
  {name:"Washing Machine (ES)",power:500,energySaver:true,category:"Laundry"},
  {name:"Washing Machine (Std)",power:1000,energySaver:false,category:"Laundry"},
  {name:"Clothes Dryer (Electric)",power:5000,energySaver:false,category:"Laundry"},
  {name:"Heat Pump Dryer",power:1000,energySaver:true,category:"Laundry"},
  {name:"Water Pump (1/2 HP)",power:400,energySaver:false,category:"Water"},
  {name:"Tankless Water Heater",power:7000,energySaver:true,category:"Water"},
  {name:"Electric Water Heater (Tank)",power:4500,energySaver:false,category:"Water"},
  {name:"Security Camera (PoE)",power:10,energySaver:true,category:"Security"},
  {name:"Smart Doorbell",power:4,energySaver:true,category:"Security"},
  {name:"Pool Pump (Variable Speed)",power:200,energySaver:true,category:"Other"},
  {name:"Pool Pump (Single Speed)",power:1500,energySaver:false,category:"Other"},
  {name:"EV Charger (Level 1 – 120V)",power:1440,energySaver:false,category:"Transport"},
  {name:"EV Charger (Level 2 – 240V)",power:7200,energySaver:false,category:"Transport"},
  {name:"RV AC (13,500 BTU)",power:1500,energySaver:false,category:"RV/Cabin"},
  {name:"RV Water Pump",power:60,energySaver:true,category:"RV/Cabin"},
  {name:"12V Propane Fridge (RV)",power:40,energySaver:true,category:"RV/Cabin"},
  {name:"Cabin LED Lighting Kit",power:24,energySaver:true,category:"RV/Cabin"},
];

/* ─── City Solar Data ────────────────────────────────────── */
const CITY_SUN_DATA = [
  {city:"Phoenix, AZ",country:"USA",continent:"North America",avg:6.5,summer:8.0,winter:4.8,rating:"Excellent",tip:"One of the world's best solar locations with year-round sunshine; monocrystalline panels perform best in intense desert heat"},
  {city:"Tucson, AZ",country:"USA",continent:"North America",avg:6.8,summer:8.2,winter:5.0,rating:"Excellent",tip:"Best solar city in the US by irradiance; azimuth tracking adds 25% over fixed mounts"},
  {city:"Las Vegas, NV",country:"USA",continent:"North America",avg:6.2,summer:8.0,winter:4.5,rating:"Excellent",tip:"Desert climate with very low cloud cover; dust storms require frequent panel cleaning"},
  {city:"Albuquerque, NM",country:"USA",continent:"North America",avg:6.8,summer:8.5,winter:5.2,rating:"Excellent",tip:"High altitude and dry air give exceptional irradiance; best solar ROI in the Mountain West"},
  {city:"Los Angeles, CA",country:"USA",continent:"North America",avg:5.5,summer:7.0,winter:4.0,rating:"Excellent",tip:"Near-perfect solar climate; NEM 3.0 changed feed-in rates \u2014 self-consumption with storage now favoured"},
  {city:"San Diego, CA",country:"USA",continent:"North America",avg:5.6,summer:6.8,winter:4.2,rating:"Excellent",tip:"Consistently mild temperatures keep panel efficiency high year-round"},
  {city:"San Francisco, CA",country:"USA",continent:"North America",avg:5.1,summer:7.5,winter:3.0,rating:"Very Good",tip:"Coastal fog reduces winter morning output; south-facing roofs are essential"},
  {city:"Sacramento, CA",country:"USA",continent:"North America",avg:5.8,summer:8.0,winter:3.5,rating:"Excellent",tip:"Hot valley summers with great irradiance; consider bifacial panels for ground-reflected gain"},
  {city:"Honolulu, HI",country:"USA",continent:"North America",avg:5.8,summer:6.5,winter:5.2,rating:"Excellent",tip:"Trade winds naturally cool panels; Hawaii has the US's highest electricity rates \u2014 solar payback is outstanding"},
  {city:"Denver, CO",country:"USA",continent:"North America",avg:5.2,summer:7.0,winter:3.5,rating:"Very Good",tip:"High altitude increases UV; snow reflection boosts winter output by 10-15%"},
  {city:"Salt Lake City, UT",country:"USA",continent:"North America",avg:5.4,summer:7.5,winter:3.2,rating:"Very Good",tip:"Very sunny with 300+ days of sunshine; winter snow can temporarily shade panels"},
  {city:"Portland, OR",country:"USA",continent:"North America",avg:3.6,summer:6.5,winter:1.2,rating:"Moderate",tip:"Great summer surplus; battery storage essential to bridge dark rainy winters"},
  {city:"Seattle, WA",country:"USA",continent:"North America",avg:3.3,summer:6.0,winter:1.0,rating:"Moderate",tip:"Summer production is excellent; winter is very low \u2014 plan accordingly with generous battery storage"},
  {city:"Boise, ID",country:"USA",continent:"North America",avg:5.0,summer:7.5,winter:2.8,rating:"Very Good",tip:"Sunny high-desert climate with very low humidity; strong net metering policy in Idaho"},
  {city:"Dallas, TX",country:"USA",continent:"North America",avg:5.1,summer:7.0,winter:3.5,rating:"Very Good",tip:"One of the fastest-growing US solar markets; hail-resistant (IEC 61215) panels recommended"},
  {city:"Houston, TX",country:"USA",continent:"North America",avg:5.0,summer:6.5,winter:3.5,rating:"Very Good",tip:"Strong solar resource; hurricane tie-down racking essential for coastal Texas"},
  {city:"San Antonio, TX",country:"USA",continent:"North America",avg:5.3,summer:7.2,winter:3.8,rating:"Very Good",tip:"CPS Energy offers strong incentives; hot summers require high-temperature rated inverters"},
  {city:"Austin, TX",country:"USA",continent:"North America",avg:5.3,summer:7.0,winter:3.8,rating:"Very Good",tip:"Major solar-friendly city; City of Austin provides rebates on top of federal ITC"},
  {city:"El Paso, TX",country:"USA",continent:"North America",avg:6.3,summer:7.5,winter:5.0,rating:"Excellent",tip:"Second sunniest US metro after Tucson; excellent year-round production"},
  {city:"Miami, FL",country:"USA",continent:"North America",avg:5.3,summer:6.5,winter:4.5,rating:"Very Good",tip:"High humidity slightly reduces efficiency; Hurricane-rated racking is mandatory in South Florida"},
  {city:"Orlando, FL",country:"USA",continent:"North America",avg:5.2,summer:6.3,winter:4.2,rating:"Very Good",tip:"Sunshine State; summer afternoon thunderstorms reduce afternoon output"},
  {city:"Tampa, FL",country:"USA",continent:"North America",avg:5.3,summer:6.5,winter:4.0,rating:"Very Good",tip:"Excellent sun resource; lightning protection systems strongly recommended"},
  {city:"Atlanta, GA",country:"USA",continent:"North America",avg:4.8,summer:6.2,winter:3.2,rating:"Very Good",tip:"Solid Southeast solar; Georgia Power net metering available for systems under 10 kW"},
  {city:"Charlotte, NC",country:"USA",continent:"North America",avg:5.0,summer:6.5,winter:3.5,rating:"Very Good",tip:"Duke Energy Carolinas net metering; NC has strong state solar history"},
  {city:"Raleigh, NC",country:"USA",continent:"North America",avg:4.9,summer:6.3,winter:3.3,rating:"Very Good",tip:"Research Triangle growing solar market; frequent tree shading requires careful site analysis"},
  {city:"Nashville, TN",country:"USA",continent:"North America",avg:4.5,summer:6.0,winter:3.0,rating:"Very Good",tip:"Good sun resource; TVA Green Power Providers program available"},
  {city:"New Orleans, LA",country:"USA",continent:"North America",avg:5.0,summer:6.5,winter:3.8,rating:"Very Good",tip:"Excellent sun but hurricane exposure requires Class F3 or greater wind-rated racking"},
  {city:"New York, NY",country:"USA",continent:"North America",avg:4.5,summer:6.0,winter:2.5,rating:"Very Good",tip:"NY-Sun incentives and Con Edison net metering significantly improve payback"},
  {city:"Philadelphia, PA",country:"USA",continent:"North America",avg:4.4,summer:5.8,winter:2.5,rating:"Good",tip:"PECO net metering; SREC market in PA adds revenue on top of electricity savings"},
  {city:"Boston, MA",country:"USA",continent:"North America",avg:4.2,summer:5.8,winter:2.2,rating:"Good",tip:"SMART Program provides fixed 10-year incentive; great payback despite moderate sun"},
  {city:"Washington, DC",country:"USA",continent:"North America",avg:4.5,summer:6.0,winter:2.5,rating:"Very Good",tip:"DC SREC market is one of the most valuable in the US; rooftop space is premium"},
  {city:"Baltimore, MD",country:"USA",continent:"North America",avg:4.4,summer:5.9,winter:2.5,rating:"Good",tip:"Strong SREC market; BGE net metering available"},
  {city:"Chicago, IL",country:"USA",continent:"North America",avg:4.0,summer:5.8,winter:2.0,rating:"Good",tip:"Illinois Climate and Equitable Jobs Act provides strong incentives; size batteries for winter"},
  {city:"Detroit, MI",country:"USA",continent:"North America",avg:3.9,summer:5.8,winter:1.8,rating:"Good",tip:"Great Lakes cloud cover reduces winter output; summer production is solid"},
  {city:"Minneapolis, MN",country:"USA",continent:"North America",avg:4.2,summer:6.5,winter:1.8,rating:"Good",tip:"Cold but sunny; Xcel Energy net metering; solar performs well in cold temps"},
  {city:"Kansas City, MO",country:"USA",continent:"North America",avg:4.8,summer:6.5,winter:2.8,rating:"Very Good",tip:"Central US solar sweet spot; Missouri net metering covers systems up to 100 kW"},
  {city:"Omaha, NE",country:"USA",continent:"North America",avg:4.8,summer:6.5,winter:2.8,rating:"Very Good",tip:"Great Plains sunshine; Nebraska net metering solid for residential"},
  {city:"Indianapolis, IN",country:"USA",continent:"North America",avg:4.2,summer:5.9,winter:2.2,rating:"Good",tip:"Indiana net metering available; cold winters need battery sizing for 2+ days autonomy"},
  {city:"Columbus, OH",country:"USA",continent:"North America",avg:4.1,summer:5.8,winter:2.0,rating:"Good",tip:"Ohio net metering; SREC market adds revenue; overcast winters are the main challenge"},
  {city:"Pittsburgh, PA",country:"USA",continent:"North America",avg:3.8,summer:5.5,winter:1.8,rating:"Good",tip:"One of cloudiest US cities; high SREC values compensate \u2014 payback still achievable"},
  {city:"Louisville, KY",country:"USA",continent:"North America",avg:4.4,summer:6.0,winter:2.5,rating:"Good",tip:"LG&E net metering; good central US solar resource"},
  {city:"Memphis, TN",country:"USA",continent:"North America",avg:4.8,summer:6.5,winter:3.2,rating:"Very Good",tip:"Excellent south-central US solar; TVA program available"},
  {city:"Birmingham, AL",country:"USA",continent:"North America",avg:4.8,summer:6.5,winter:3.2,rating:"Very Good",tip:"Strong Alabama sun; Alabama Power net metering for smaller systems"},
  {city:"Anchorage, AK",country:"USA",continent:"North America",avg:2.8,summer:6.5,winter:0.3,rating:"Low",tip:"Extreme seasonal variation \u2014 summer is outstanding but winter is near zero; pair with generator"},
  {city:"Fargo, ND",country:"USA",continent:"North America",avg:4.3,summer:6.5,winter:1.8,rating:"Good",tip:"Very sunny despite northern latitude; Xcel Energy net metering available"},
  {city:"Billings, MT",country:"USA",continent:"North America",avg:4.9,summer:7.0,winter:2.5,rating:"Very Good",tip:"Northern Great Plains sunshine; NorthWestern Energy net metering"},
  {city:"Cheyenne, WY",country:"USA",continent:"North America",avg:5.5,summer:7.5,winter:3.5,rating:"Excellent",tip:"High-altitude sun is exceptional; Wyoming has no income tax \u2014 ITC is full value"},
  {city:"Toronto, ON",country:"Canada",continent:"North America",avg:3.8,summer:5.5,winter:1.5,rating:"Good",tip:"Ontario Greener Homes grant reduces upfront costs; net metering via local LDC"},
  {city:"Ottawa, ON",country:"Canada",continent:"North America",avg:4.0,summer:5.8,winter:1.5,rating:"Good",tip:"Canada's capital gets more sun than Toronto; cold winters keep panel efficiency high"},
  {city:"Kitchener-Waterloo, ON",country:"Canada",continent:"North America",avg:4.0,summer:5.6,winter:1.4,rating:"Good",tip:"Growing solar market in Ontario; Enova Energy net metering"},
  {city:"Thunder Bay, ON",country:"Canada",continent:"North America",avg:4.2,summer:6.2,winter:1.5,rating:"Good",tip:"Northern Ontario sunshine is better than expected; long summer days are productive"},
  {city:"Montreal, QC",country:"Canada",continent:"North America",avg:3.9,summer:5.8,winter:1.5,rating:"Good",tip:"Hydro-Quebec net metering; cold clear winters can be productive \u2014 keep panels clear of snow"},
  {city:"Quebec City, QC",country:"Canada",continent:"North America",avg:3.8,summer:5.7,winter:1.3,rating:"Good",tip:"Very cold winters keep panel efficiency high; Hydro-Quebec distributed generation program"},
  {city:"Calgary, AB",country:"Canada",continent:"North America",avg:4.5,summer:6.5,winter:2.0,rating:"Very Good",tip:"Chinook winds prevent heavy snow accumulation; Alberta deregulated energy market"},
  {city:"Edmonton, AB",country:"Canada",continent:"North America",avg:4.2,summer:6.2,winter:1.5,rating:"Good",tip:"Cold Alberta winters maintain excellent panel efficiency; strong summer production"},
  {city:"Saskatoon, SK",country:"Canada",continent:"North America",avg:4.5,summer:6.5,winter:1.8,rating:"Very Good",tip:"Prairie sunshine is outstanding; SaskPower net metering available"},
  {city:"Regina, SK",country:"Canada",continent:"North America",avg:4.4,summer:6.5,winter:1.5,rating:"Good",tip:"One of Canada's sunniest cities; prairie flatness means no shading"},
  {city:"Winnipeg, MB",country:"Canada",continent:"North America",avg:4.3,summer:6.5,winter:1.5,rating:"Good",tip:"Cold clear winters boost panel efficiency; Manitoba Hydro net metering"},
  {city:"Vancouver, BC",country:"Canada",continent:"North America",avg:3.4,summer:6.0,winter:1.0,rating:"Moderate",tip:"BC Hydro net metering; Pacific climate means great summer, poor winter solar"},
  {city:"Victoria, BC",country:"Canada",continent:"North America",avg:3.6,summer:6.2,winter:1.2,rating:"Moderate",tip:"Driest BC city; BC Hydro offers net metering \u2014 good summer surplus"},
  {city:"Kelowna, BC",country:"Canada",continent:"North America",avg:4.2,summer:7.0,winter:1.5,rating:"Good",tip:"Okanagan desert microclimate \u2014 one of Canada's best solar locations"},
  {city:"Halifax, NS",country:"Canada",continent:"North America",avg:3.8,summer:5.5,winter:1.5,rating:"Good",tip:"Nova Scotia net metering available; Atlantic coastal climate"},
  {city:"Yellowknife, NT",country:"Canada",continent:"North America",avg:3.8,summer:7.5,winter:0.2,rating:"Good",tip:"Midnight sun makes summer extraordinary; near-zero in winter \u2014 backup generator essential"},
  {city:"Mexico City",country:"Mexico",continent:"North America",avg:5.2,summer:5.8,winter:4.5,rating:"Very Good",tip:"High altitude and low latitude combine for excellent year-round solar; CFE net metering"},
  {city:"Guadalajara",country:"Mexico",continent:"North America",avg:5.5,summer:6.0,winter:5.0,rating:"Excellent",tip:"Known as the City of Eternal Spring; one of Mexico's best solar locations"},
  {city:"Monterrey",country:"Mexico",continent:"North America",avg:5.6,summer:7.0,winter:4.5,rating:"Excellent",tip:"Industrial hub with strong sun; CFE permits solar self-supply contracts"},
  {city:"Cancun",country:"Mexico",continent:"North America",avg:5.3,summer:5.8,winter:5.0,rating:"Very Good",tip:"Tropical zone; excellent sun with some hurricane risk \u2014 use IEC wind-rated racking"},
  {city:"M\u00e9rida",country:"Mexico",continent:"North America",avg:5.8,summer:6.2,winter:5.5,rating:"Excellent",tip:"Hot flat Yucatan \u2014 one of Mexico's highest irradiance cities"},
  {city:"Guatemala City",country:"Guatemala",continent:"North America",avg:5.5,summer:5.8,winter:5.2,rating:"Excellent",tip:"Central American highlands; Guatemalan net metering law supports solar"},
  {city:"San Jos\u00e9",country:"Costa Rica",continent:"North America",avg:4.8,summer:5.2,winter:4.5,rating:"Very Good",tip:"Highly progressive renewable energy nation; good net metering policies"},
  {city:"Panama City",country:"Panama",continent:"North America",avg:5.0,summer:5.5,winter:4.5,rating:"Very Good",tip:"Equatorial sun with wet season; dry season production is excellent"},
  {city:"Havana",country:"Cuba",continent:"North America",avg:5.3,summer:6.2,winter:4.5,rating:"Very Good",tip:"Caribbean sun; Cuba's off-grid solar programs expanding rapidly"},
  {city:"Kingston",country:"Jamaica",continent:"North America",avg:5.4,summer:6.0,winter:5.0,rating:"Very Good",tip:"Strong Caribbean irradiance; Jamaica Public Service net metering available"},
  {city:"S\u00e3o Paulo",country:"Brazil",continent:"South America",avg:4.7,summer:5.5,winter:3.8,rating:"Very Good",tip:"Brazil's net metering framework is excellent; urban shading is the main challenge"},
  {city:"Rio de Janeiro",country:"Brazil",continent:"South America",avg:5.0,summer:5.8,winter:4.2,rating:"Very Good",tip:"Coastal tropical sun; Brazil's ANEEL framework supports distributed generation"},
  {city:"Bras\u00edlia",country:"Brazil",continent:"South America",avg:5.5,summer:6.0,winter:5.0,rating:"Excellent",tip:"High plateau and tropical latitude give outstanding solar; Brazil's fastest-growing solar market"},
  {city:"Fortaleza",country:"Brazil",continent:"South America",avg:6.0,summer:6.5,winter:5.5,rating:"Excellent",tip:"One of the world's best solar locations; near-equatorial with consistent trade winds"},
  {city:"Manaus",country:"Brazil",continent:"South America",avg:4.5,summer:5.0,winter:4.0,rating:"Very Good",tip:"Amazon basin cloud cover reduces output but solar is still viable; strong off-grid demand"},
  {city:"Belo Horizonte",country:"Brazil",continent:"South America",avg:5.2,summer:5.8,winter:4.5,rating:"Very Good",tip:"High irradiance plateau city; strong ANEEL net metering uptake"},
  {city:"Porto Alegre",country:"Brazil",continent:"South America",avg:4.5,summer:6.0,winter:3.0,rating:"Very Good",tip:"Southern Brazil; plan for winter shortfalls \u2014 similar to Buenos Aires climate"},
  {city:"Buenos Aires",country:"Argentina",continent:"South America",avg:4.5,summer:6.5,winter:2.8,rating:"Very Good",tip:"Southern-hemisphere summer (Dec-Feb) is peak production; grid instability makes solar+storage attractive"},
  {city:"Mendoza",country:"Argentina",continent:"South America",avg:5.5,summer:7.5,winter:3.5,rating:"Excellent",tip:"Wine country with phenomenal desert sun; one of South America's best solar locations"},
  {city:"C\u00f3rdoba",country:"Argentina",continent:"South America",avg:5.0,summer:6.5,winter:3.2,rating:"Very Good",tip:"Central Argentina sunshine; growing solar market with improving legislation"},
  {city:"Santiago",country:"Chile",continent:"South America",avg:5.0,summer:7.5,winter:2.8,rating:"Very Good",tip:"Atacama proximity gives Chile world-record irradiance to the north; Santiago is very good"},
  {city:"Antofagasta",country:"Chile",continent:"South America",avg:7.5,summer:8.5,winter:6.5,rating:"Excellent",tip:"Atacama Desert \u2014 highest solar irradiance on Earth; major utility-scale solar hub"},
  {city:"Lima",country:"Peru",continent:"South America",avg:5.2,summer:6.5,winter:4.0,rating:"Very Good",tip:"Coastal Peruvian sun despite coastal fog; inland sites are significantly better"},
  {city:"Bogot\u00e1",country:"Colombia",continent:"South America",avg:4.8,summer:5.2,winter:4.5,rating:"Very Good",tip:"High-altitude equatorial city; consistent production year-round"},
  {city:"Medell\u00edn",country:"Colombia",continent:"South America",avg:4.5,summer:5.0,winter:4.0,rating:"Very Good",tip:"City of Eternal Spring; Colombia UPME net metering law supports residential solar"},
  {city:"Caracas",country:"Venezuela",continent:"South America",avg:5.5,summer:6.0,winter:5.0,rating:"Excellent",tip:"Excellent tropical irradiance; solar+storage critical given frequent grid outages"},
  {city:"Quito",country:"Ecuador",continent:"South America",avg:5.0,summer:5.5,winter:4.5,rating:"Very Good",tip:"Near-equatorial high-altitude city; very consistent production throughout the year"},
  {city:"La Paz",country:"Bolivia",continent:"South America",avg:6.0,summer:6.5,winter:5.5,rating:"Excellent",tip:"Highest capital city in the world; thin atmosphere means exceptional irradiance"},
  {city:"Asunci\u00f3n",country:"Paraguay",continent:"South America",avg:5.5,summer:6.5,winter:4.2,rating:"Excellent",tip:"South American tropical sunshine; strong solar resources"},
  {city:"Montevideo",country:"Uruguay",continent:"South America",avg:4.3,summer:6.0,winter:2.5,rating:"Good",tip:"Uruguay leads South America in renewable energy policy; 98% renewable electricity grid"},
  {city:"London",country:"UK",continent:"Europe",avg:2.8,summer:5.5,winter:0.8,rating:"Low",tip:"UK Smart Export Guarantee pays for exported solar; very good summer surplus"},
  {city:"Manchester",country:"UK",continent:"Europe",avg:2.5,summer:5.0,winter:0.6,rating:"Low",tip:"Size for summer surplus; battery storage essential to bridge winter"},
  {city:"Edinburgh",country:"UK",continent:"Europe",avg:2.3,summer:5.5,winter:0.4,rating:"Low",tip:"Excellent summer days; winter very short on useful solar \u2014 off-grid needs generator backup"},
  {city:"Birmingham, UK",country:"UK",continent:"Europe",avg:2.6,summer:5.2,winter:0.7,rating:"Low",tip:"UK SEG applies; Midlands average irradiance"},
  {city:"Bristol",country:"UK",continent:"Europe",avg:2.9,summer:5.5,winter:0.8,rating:"Low",tip:"South-west England gets slightly more sun than the north; good SEG rates"},
  {city:"Dublin",country:"Ireland",continent:"Europe",avg:2.5,summer:5.0,winter:0.5,rating:"Low",tip:"SEAI grant scheme provides up to 2400 EUR toward residential solar installation"},
  {city:"Paris",country:"France",continent:"Europe",avg:3.4,summer:6.0,winter:1.2,rating:"Moderate",tip:"French MaPrimeR\u00e9nov subsidy available; Southern France gets 5.5 PSH average"},
  {city:"Marseille",country:"France",continent:"Europe",avg:5.0,summer:7.5,winter:2.8,rating:"Very Good",tip:"Mediterranean France has excellent solar; self-consumption incentives strong"},
  {city:"Lyon",country:"France",continent:"Europe",avg:3.8,summer:6.5,winter:1.5,rating:"Good",tip:"Rhone Valley good solar; feed-in tariff available for small systems"},
  {city:"Nice",country:"France",continent:"Europe",avg:5.2,summer:7.8,winter:3.0,rating:"Very Good",tip:"Cote d'Azur exceptional Mediterranean sun with minimal cloud cover"},
  {city:"Toulouse",country:"France",continent:"Europe",avg:4.5,summer:7.0,winter:2.0,rating:"Very Good",tip:"Southern France sunny city; strong solar market"},
  {city:"Berlin",country:"Germany",continent:"Europe",avg:3.2,summer:5.8,winter:0.8,rating:"Moderate",tip:"German Energiewende provides strong battery storage incentives"},
  {city:"Munich",country:"Germany",continent:"Europe",avg:3.5,summer:6.2,winter:1.0,rating:"Moderate",tip:"Bavaria leads Germany in per-capita installations; Alpine reflection boosts winter"},
  {city:"Hamburg",country:"Germany",continent:"Europe",avg:2.8,summer:5.5,winter:0.6,rating:"Low",tip:"North Germany cloudier; strong EEG feed-in despite lower irradiance"},
  {city:"Frankfurt",country:"Germany",continent:"Europe",avg:3.2,summer:5.8,winter:0.8,rating:"Moderate",tip:"Central Germany; EEG self-consumption incentive favours storage-paired systems"},
  {city:"Stuttgart",country:"Germany",continent:"Europe",avg:3.5,summer:6.0,winter:1.0,rating:"Moderate",tip:"Baden-W\u00fcrttemberg has strong solar tradition; EEG applies"},
  {city:"Cologne",country:"Germany",continent:"Europe",avg:3.0,summer:5.5,winter:0.7,rating:"Moderate",tip:"West Germany; EEG tariff makes solar viable despite lower irradiance"},
  {city:"Madrid",country:"Spain",continent:"Europe",avg:5.0,summer:7.5,winter:2.8,rating:"Very Good",tip:"Southern Europe has excellent solar; self-consumption law RD 244/2019"},
  {city:"Barcelona",country:"Spain",continent:"Europe",avg:4.8,summer:7.2,winter:2.6,rating:"Very Good",tip:"Catalan incentives on top of national framework; sea breeze keeps panels cool"},
  {city:"Seville",country:"Spain",continent:"Europe",avg:5.8,summer:8.5,winter:3.5,rating:"Excellent",tip:"Europe's sunniest major city; home to world's largest CSP plants"},
  {city:"Valencia",country:"Spain",continent:"Europe",avg:5.2,summer:7.8,winter:3.0,rating:"Very Good",tip:"Eastern Spain Mediterranean climate; excellent solar resource with sea breeze"},
  {city:"M\u00e1laga",country:"Spain",continent:"Europe",avg:5.5,summer:8.0,winter:3.5,rating:"Excellent",tip:"Costa del Sol solar is exceptional; one of Spain's best residential solar cities"},
  {city:"Rome",country:"Italy",continent:"Europe",avg:4.8,summer:7.0,winter:2.5,rating:"Very Good",tip:"Italian Superbonus transformed the solar market; central Italy excellent sun"},
  {city:"Milan",country:"Italy",continent:"Europe",avg:3.8,summer:6.5,winter:1.5,rating:"Good",tip:"Northern Italy fog reduces winter output; Superbonus drove massive adoption"},
  {city:"Naples",country:"Italy",continent:"Europe",avg:5.0,summer:7.5,winter:3.0,rating:"Very Good",tip:"Southern Italy excellent sun; Campania has some of Italy's best irradiance"},
  {city:"Palermo",country:"Italy",continent:"Europe",avg:5.3,summer:8.0,winter:3.2,rating:"Very Good",tip:"Sicily's capital \u2014 one of Italy's sunniest cities"},
  {city:"Athens",country:"Greece",continent:"Europe",avg:5.3,summer:8.0,winter:3.0,rating:"Very Good",tip:"Greece has excellent solar; net metering and feed-in premium available"},
  {city:"Thessaloniki",country:"Greece",continent:"Europe",avg:4.8,summer:7.5,winter:2.5,rating:"Very Good",tip:"Northern Greece slightly less than Athens but still very good solar resource"},
  {city:"Crete",country:"Greece",continent:"Europe",avg:5.8,summer:8.5,winter:3.5,rating:"Excellent",tip:"Mediterranean island with exceptional irradiance; ideal for solar+storage"},
  {city:"Lisbon",country:"Portugal",continent:"Europe",avg:5.0,summer:7.5,winter:2.8,rating:"Very Good",tip:"SERUP net metering; one of Europe's best solar capitals"},
  {city:"Porto",country:"Portugal",continent:"Europe",avg:4.5,summer:7.0,winter:2.2,rating:"Very Good",tip:"Northern Portugal slightly cloudier than Lisbon but still very good solar"},
  {city:"Amsterdam",country:"Netherlands",continent:"Europe",avg:2.8,summer:5.5,winter:0.6,rating:"Low",tip:"High electricity prices make solar viable despite low sun hours"},
  {city:"Rotterdam",country:"Netherlands",continent:"Europe",avg:2.8,summer:5.3,winter:0.6,rating:"Low",tip:"Dutch net metering transitioning; self-consumption and battery now preferred"},
  {city:"Brussels",country:"Belgium",continent:"Europe",avg:2.9,summer:5.5,winter:0.8,rating:"Low",tip:"Prosumer tariff and federal and regional subsidies available"},
  {city:"Vienna",country:"Austria",continent:"Europe",avg:3.8,summer:6.5,winter:1.2,rating:"Good",tip:"Austrian investment grants available; photovoltaic subsidy system active"},
  {city:"Zurich",country:"Switzerland",continent:"Europe",avg:3.5,summer:6.0,winter:1.0,rating:"Moderate",tip:"Swiss KEV feed-in tariff; quality installations required in Alpine conditions"},
  {city:"Geneva",country:"Switzerland",continent:"Europe",avg:3.7,summer:6.2,winter:1.0,rating:"Moderate",tip:"Lake Geneva valley has good sun; Swiss cantonal incentives on top of federal"},
  {city:"Copenhagen",country:"Denmark",continent:"Europe",avg:2.8,summer:5.8,winter:0.5,rating:"Low",tip:"Flexibility market and strong electricity prices make solar+storage excellent"},
  {city:"Stockholm",country:"Sweden",continent:"Europe",avg:3.0,summer:6.5,winter:0.4,rating:"Moderate",tip:"Swedish ROT deduction and green electricity certificate support solar"},
  {city:"Gothenburg",country:"Sweden",continent:"Europe",avg:2.8,summer:6.0,winter:0.3,rating:"Low",tip:"West coast cloudier; ROT deduction still makes solar financially attractive"},
  {city:"Malm\u00f6",country:"Sweden",continent:"Europe",avg:3.0,summer:6.2,winter:0.5,rating:"Moderate",tip:"Southern Sweden sunnier; Skane has active solar incentive program"},
  {city:"Oslo",country:"Norway",continent:"Europe",avg:2.5,summer:5.8,winter:0.2,rating:"Low",tip:"Norwegian Enova grant supports PV installation; excellent summer production"},
  {city:"Bergen",country:"Norway",continent:"Europe",avg:2.0,summer:5.0,winter:0.1,rating:"Low",tip:"Wettest Norwegian city; summer production viable but winter near zero"},
  {city:"Helsinki",country:"Finland",continent:"Europe",avg:2.8,summer:6.5,winter:0.3,rating:"Low",tip:"Finnish business subsidy available; midnight sun in summer is very productive"},
  {city:"Tampere",country:"Finland",continent:"Europe",avg:2.7,summer:6.2,winter:0.2,rating:"Low",tip:"Finnish solar growing; cold winters actually improve panel efficiency"},
  {city:"Reykjavik",country:"Iceland",continent:"Europe",avg:1.8,summer:4.5,winter:0.1,rating:"Low",tip:"Midnight sun in summer but near-zero in winter; geothermal dominates Iceland's grid"},
  {city:"Warsaw",country:"Poland",continent:"Europe",avg:3.5,summer:6.0,winter:0.8,rating:"Moderate",tip:"Polish M\u00f3j Prad grant program; eastern European solar growing strongly"},
  {city:"Krakow",country:"Poland",continent:"Europe",avg:3.4,summer:5.8,winter:0.8,rating:"Moderate",tip:"Southern Poland sunnier than Warsaw; Polish net metering applies"},
  {city:"Prague",country:"Czech Republic",continent:"Europe",avg:3.4,summer:5.8,winter:0.9,rating:"Moderate",tip:"Czech Republic investment subsidy program; moderate central European resource"},
  {city:"Budapest",country:"Hungary",continent:"Europe",avg:4.0,summer:6.5,winter:1.5,rating:"Good",tip:"Hungarian solar growing; Pannonian Basin has genuinely good sun"},
  {city:"Bucharest",country:"Romania",continent:"Europe",avg:4.2,summer:6.8,winter:1.5,rating:"Good",tip:"Romania strong irradiance; EU funding supports solar"},
  {city:"Sofia",country:"Bulgaria",continent:"Europe",avg:4.3,summer:7.0,winter:1.8,rating:"Good",tip:"Bulgaria has excellent solar in the south; Balkan irradiance is often underestimated"},
  {city:"Belgrade",country:"Serbia",continent:"Europe",avg:4.2,summer:6.8,winter:1.5,rating:"Good",tip:"Serbia prosumer law passed; growing Balkan solar market"},
  {city:"Zagreb",country:"Croatia",continent:"Europe",avg:4.2,summer:7.0,winter:1.5,rating:"Good",tip:"Adriatic coast excellent sun; Croatian HROTE net metering applies"},
  {city:"Ljubljana",country:"Slovenia",continent:"Europe",avg:3.8,summer:6.5,winter:1.2,rating:"Good",tip:"Alpine climate; Slovenian government grants for PV available"},
  {city:"Vilnius",country:"Lithuania",continent:"Europe",avg:3.2,summer:5.8,winter:0.6,rating:"Moderate",tip:"Baltic state solar growing; Lithuanian net metering program active"},
  {city:"Riga",country:"Latvia",continent:"Europe",avg:3.0,summer:5.5,winter:0.5,rating:"Moderate",tip:"Latvian net metering introduced; summer is the key production season"},
  {city:"Tallinn",country:"Estonia",continent:"Europe",avg:3.0,summer:5.8,winter:0.4,rating:"Moderate",tip:"Estonia strong prosumer framework; midnight sun in June is productive"},
  {city:"Kyiv",country:"Ukraine",continent:"Europe",avg:3.8,summer:6.2,winter:1.0,rating:"Good",tip:"Ukraine feed-in tariff historically generous; large solar market"},
  {city:"Moscow",country:"Russia",continent:"Europe",avg:2.8,summer:5.5,winter:0.5,rating:"Low",tip:"Continental climate; summer very productive; winter near zero \u2014 plan carefully"},
  {city:"St. Petersburg",country:"Russia",continent:"Europe",avg:2.5,summer:5.8,winter:0.2,rating:"Low",tip:"Very short winter days; midnight sun in June; Russian net metering framework emerging"},
  {city:"Istanbul",country:"Turkey",continent:"Europe",avg:4.5,summer:7.0,winter:2.5,rating:"Very Good",tip:"Turkey YEKDEM feed-in scheme very active; Bosphorus sunshine reliable year-round"},
  {city:"Ankara",country:"Turkey",continent:"Europe",avg:4.8,summer:7.5,winter:2.8,rating:"Very Good",tip:"Turkish capital has great plateau sun; YEKDEM licensed and unlicensed solar"},
  {city:"Izmir",country:"Turkey",continent:"Europe",avg:5.2,summer:8.0,winter:3.0,rating:"Very Good",tip:"Aegean coast \u2014 Turkey's sunniest major city; excellent for residential solar"},
  {city:"Antalya",country:"Turkey",continent:"Europe",avg:5.5,summer:8.5,winter:3.2,rating:"Excellent",tip:"Turkish Riviera Mediterranean sun; 300+ days of sunshine"},
  {city:"Dubai",country:"UAE",continent:"Middle East",avg:6.8,summer:7.5,winter:6.0,rating:"Excellent",tip:"Year-round high irradiance; weekly dust cleaning essential for sustained performance"},
  {city:"Abu Dhabi",country:"UAE",continent:"Middle East",avg:6.9,summer:7.8,winter:6.0,rating:"Excellent",tip:"Home to Noor Abu Dhabi \u2014 world's largest single-site solar plant; ideal conditions"},
  {city:"Riyadh",country:"Saudi Arabia",continent:"Middle East",avg:7.0,summer:8.0,winter:6.0,rating:"Excellent",tip:"Saudi Green Initiative targets 50% renewable by 2030; exceptional desert irradiance"},
  {city:"Jeddah",country:"Saudi Arabia",continent:"Middle East",avg:6.5,summer:7.5,winter:5.5,rating:"Excellent",tip:"Red Sea coast; NEOM and Vision 2030 driving massive solar expansion"},
  {city:"Muscat",country:"Oman",continent:"Middle East",avg:6.5,summer:7.5,winter:5.5,rating:"Excellent",tip:"Excellent desert resource; Oman promoting solar to diversify from oil"},
  {city:"Doha",country:"Qatar",continent:"Middle East",avg:6.2,summer:7.5,winter:5.0,rating:"Excellent",tip:"Qatar National Vision 2030 expanding solar; excellent desert irradiance"},
  {city:"Kuwait City",country:"Kuwait",continent:"Middle East",avg:6.5,summer:7.8,winter:5.5,rating:"Excellent",tip:"Kuwait 2035 plan targets 15% renewable; exceptional irradiance with minimal cloud"},
  {city:"Amman",country:"Jordan",continent:"Middle East",avg:6.0,summer:8.0,winter:4.0,rating:"Excellent",tip:"Jordan is one of the world's fastest solar-growing nations; net metering since 2012"},
  {city:"Aqaba",country:"Jordan",continent:"Middle East",avg:7.0,summer:9.0,winter:5.5,rating:"Excellent",tip:"Red Sea exceptional irradiance; Jordan NEPCO grid connection"},
  {city:"Beirut",country:"Lebanon",continent:"Middle East",avg:5.5,summer:7.5,winter:3.5,rating:"Excellent",tip:"Lebanese grid unreliability drives huge solar+battery off-grid demand"},
  {city:"Baghdad",country:"Iraq",continent:"Middle East",avg:6.5,summer:8.0,winter:5.0,rating:"Excellent",tip:"Iraq sun is exceptional; solar+storage critical given major grid instability"},
  {city:"Tehran",country:"Iran",continent:"Middle East",avg:5.5,summer:7.5,winter:3.5,rating:"Excellent",tip:"Iranian plateau excellent sun; domestic panel manufacturing growing"},
  {city:"Tel Aviv",country:"Israel",continent:"Middle East",avg:5.5,summer:8.5,winter:3.5,rating:"Excellent",tip:"Israel net metering scheme active; Mediterranean climate with excellent summer sun"},
  {city:"Jerusalem",country:"Israel",continent:"Middle East",avg:5.8,summer:9.0,winter:3.5,rating:"Excellent",tip:"High-altitude Judean plateau gives excellent irradiance; cool winters productive"},
  {city:"Cairo",country:"Egypt",continent:"Africa",avg:6.0,summer:8.0,winter:4.5,rating:"Excellent",tip:"Egypt Feed-In Tariff program active; Benban Solar Park is Africa's largest"},
  {city:"Alexandria",country:"Egypt",continent:"Africa",avg:5.5,summer:7.5,winter:4.0,rating:"Excellent",tip:"Mediterranean coast with great sun; Egyptian net metering available for homes"},
  {city:"Luxor",country:"Egypt",continent:"Africa",avg:7.5,summer:9.0,winter:6.0,rating:"Excellent",tip:"One of the sunniest cities on Earth; Nile Valley irradiance is exceptional"},
  {city:"Aswan",country:"Egypt",continent:"Africa",avg:7.8,summer:9.5,winter:6.5,rating:"Excellent",tip:"World record irradiance levels; site of major desert solar projects"},
  {city:"Tripoli",country:"Libya",continent:"Africa",avg:6.5,summer:8.5,winter:4.5,rating:"Excellent",tip:"Mediterranean North Africa exceptional sun; solar critical with frequent outages"},
  {city:"Tunis",country:"Tunisia",continent:"Africa",avg:5.5,summer:7.5,winter:3.5,rating:"Excellent",tip:"Tunisia PROSOL program supports residential solar since 2004; pioneers in MENA"},
  {city:"Algiers",country:"Algeria",continent:"Africa",avg:5.5,summer:7.5,winter:3.8,rating:"Excellent",tip:"Algeria's solar potential is enormous; National Renewable Energy program active"},
  {city:"Rabat",country:"Morocco",continent:"Africa",avg:5.5,summer:7.5,winter:3.5,rating:"Excellent",tip:"Morocco leads Africa in renewable energy; Noor Ouarzazate is world's largest CSP"},
  {city:"Casablanca",country:"Morocco",continent:"Africa",avg:5.2,summer:7.0,winter:3.5,rating:"Very Good",tip:"Morocco net metering available; Atlantic coast moderates temperatures"},
  {city:"Marrakech",country:"Morocco",continent:"Africa",avg:6.0,summer:8.0,winter:4.5,rating:"Excellent",tip:"Inland Morocco desert sun; close to world-class solar resource in the Atlas region"},
  {city:"Nouakchott",country:"Mauritania",continent:"Africa",avg:6.5,summer:7.0,winter:6.0,rating:"Excellent",tip:"West African desert; Mauritania's solar resources among world's best"},
  {city:"Lagos",country:"Nigeria",continent:"Africa",avg:4.8,summer:5.5,winter:4.2,rating:"Very Good",tip:"Nigeria energy access crisis drives solar+storage demand; frequent grid outages"},
  {city:"Abuja",country:"Nigeria",continent:"Africa",avg:5.2,summer:5.5,winter:4.8,rating:"Very Good",tip:"Nigerian capital; NERC net metering regulations expanding"},
  {city:"Kano",country:"Nigeria",continent:"Africa",avg:6.0,summer:6.5,winter:5.5,rating:"Excellent",tip:"Sahel zone northern Nigeria; exceptional irradiance with minimal cloud cover"},
  {city:"Nairobi",country:"Kenya",continent:"Africa",avg:5.5,summer:6.0,winter:5.0,rating:"Excellent",tip:"East African hub; Kenya leads Africa in geothermal but solar+storage growing rapidly"},
  {city:"Mombasa",country:"Kenya",continent:"Africa",avg:5.8,summer:6.5,winter:5.2,rating:"Excellent",tip:"Coastal Kenya; EPRA net metering framework active"},
  {city:"Addis Ababa",country:"Ethiopia",continent:"Africa",avg:5.5,summer:6.0,winter:5.0,rating:"Excellent",tip:"High-altitude plateau; Ethiopia scaling rural solar electrification programs"},
  {city:"Dar es Salaam",country:"Tanzania",continent:"Africa",avg:6.0,summer:6.5,winter:5.5,rating:"Excellent",tip:"Tanzania coastal sun; off-grid solar critical for rural electrification"},
  {city:"Kampala",country:"Uganda",continent:"Africa",avg:5.5,summer:5.8,winter:5.2,rating:"Excellent",tip:"Near-equatorial; Uganda Electricity Regulatory Authority supports net metering"},
  {city:"Kigali",country:"Rwanda",continent:"Africa",avg:5.2,summer:5.5,winter:5.0,rating:"Very Good",tip:"Rwanda targets 100% renewable by 2030; fast-growing solar market"},
  {city:"Lusaka",country:"Zambia",continent:"Africa",avg:5.8,summer:6.0,winter:5.5,rating:"Excellent",tip:"Zambia plateau sunshine; load-shedding crisis driving solar+storage demand"},
  {city:"Harare",country:"Zimbabwe",continent:"Africa",avg:6.0,summer:6.5,winter:5.5,rating:"Excellent",tip:"Zimbabwe plateau excellent sun; ZESA grid instability making off-grid solar essential"},
  {city:"Johannesburg",country:"South Africa",continent:"Africa",avg:5.5,summer:6.0,winter:5.2,rating:"Excellent",tip:"High-altitude sunshine; Eskom load-shedding makes solar+battery essential"},
  {city:"Cape Town",country:"South Africa",continent:"Africa",avg:5.5,summer:7.5,winter:3.5,rating:"Excellent",tip:"South Africa's best solar city; load-shedding crisis accelerating rooftop solar"},
  {city:"Durban",country:"South Africa",continent:"Africa",avg:5.0,summer:5.5,winter:4.5,rating:"Very Good",tip:"KwaZulu-Natal coast; humid but excellent solar year-round"},
  {city:"Pretoria",country:"South Africa",continent:"Africa",avg:5.7,summer:6.2,winter:5.2,rating:"Excellent",tip:"Excellent plateau irradiance; load-shedding drives rapid solar adoption"},
  {city:"Accra",country:"Ghana",continent:"Africa",avg:5.5,summer:5.8,winter:5.2,rating:"Excellent",tip:"West Africa coastal; Ghana solar market growing steadily"},
  {city:"Dakar",country:"Senegal",continent:"Africa",avg:6.0,summer:6.5,winter:5.5,rating:"Excellent",tip:"Senegal scaling solar rapidly; SENELEC expanding distributed solar"},
  {city:"Bamako",country:"Mali",continent:"Africa",avg:6.5,summer:7.0,winter:6.0,rating:"Excellent",tip:"Sahel sun is world-class; Mali rural solar electrification programs"},
  {city:"Ouagadougou",country:"Burkina Faso",continent:"Africa",avg:6.2,summer:6.5,winter:6.0,rating:"Excellent",tip:"West African Sahel \u2014 exceptional irradiance; solar critical for energy access"},
  {city:"Niamey",country:"Niger",continent:"Africa",avg:7.0,summer:7.5,winter:6.5,rating:"Excellent",tip:"One of the sunniest capitals in the world; Sahel irradiance exceptional"},
  {city:"Khartoum",country:"Sudan",continent:"Africa",avg:7.5,summer:8.5,winter:6.5,rating:"Excellent",tip:"Extremely high irradiance; Sudan solar development accelerating"},
  {city:"Antananarivo",country:"Madagascar",continent:"Africa",avg:5.0,summer:5.5,winter:4.5,rating:"Very Good",tip:"Madagascar highland; solar growing to address rural electrification needs"},
  {city:"Maputo",country:"Mozambique",continent:"Africa",avg:5.8,summer:6.5,winter:5.0,rating:"Excellent",tip:"Southern African coast; strong irradiance and EDM net metering framework"},
  {city:"Luanda",country:"Angola",continent:"Africa",avg:5.5,summer:6.0,winter:5.0,rating:"Excellent",tip:"Angola scaling solar to reduce oil dependency; coastal Atlantic irradiance good"},
  {city:"Kinshasa",country:"DR Congo",continent:"Africa",avg:4.8,summer:5.2,winter:4.5,rating:"Very Good",tip:"Equatorial cloud reduces output but massive rural solar potential across the country"},
  {city:"Abidjan",country:"Ivory Coast",continent:"Africa",avg:5.0,summer:5.5,winter:4.5,rating:"Very Good",tip:"West Africa coastal; Ivory Coast solar market developing"},
  {city:"Lom\u00e9",country:"Togo",continent:"Africa",avg:5.2,summer:5.5,winter:5.0,rating:"Very Good",tip:"Togo coastal West Africa; small but growing solar market"},
  {city:"Cotonou",country:"Benin",continent:"Africa",avg:5.0,summer:5.5,winter:4.8,rating:"Very Good",tip:"Benin coastal; West African sunshine; solar key for rural electrification"},
  {city:"Yaounde",country:"Cameroon",continent:"Africa",avg:4.5,summer:5.0,winter:4.0,rating:"Very Good",tip:"Equatorial highland; Cameroon solar growing; AES Sonel grid connection"},
  {city:"Libreville",country:"Gabon",continent:"Africa",avg:4.5,summer:5.0,winter:4.0,rating:"Very Good",tip:"Equatorial Gulf of Guinea; consistent sun with equatorial cloud factor"},
  {city:"Delhi",country:"India",continent:"Asia",avg:5.4,summer:6.5,winter:4.5,rating:"Very Good",tip:"PM Surya Ghar 300 units free solar scheme; DISCOM net metering across all states"},
  {city:"Mumbai",country:"India",continent:"Asia",avg:5.5,summer:6.0,winter:5.0,rating:"Excellent",tip:"Monsoon Jun-Sep reduces output; strong MAHADISCOM net metering"},
  {city:"Bangalore",country:"India",continent:"Asia",avg:5.5,summer:6.2,winter:5.0,rating:"Excellent",tip:"India's tech capital; Karnataka net metering excellent; mild climate for panels"},
  {city:"Chennai",country:"India",continent:"Asia",avg:5.6,summer:6.5,winter:5.0,rating:"Excellent",tip:"Tamil Nadu leads India in solar capacity; TANGEDCO net metering available"},
  {city:"Hyderabad",country:"India",continent:"Asia",avg:5.8,summer:7.0,winter:5.0,rating:"Excellent",tip:"Telangana has excellent solar policy; flat-roofed buildings ideal for rooftop solar"},
  {city:"Kolkata",country:"India",continent:"Asia",avg:4.8,summer:6.0,winter:4.0,rating:"Very Good",tip:"West Bengal net metering; monsoon season reduces summer output significantly"},
  {city:"Pune",country:"India",continent:"Asia",avg:5.5,summer:6.5,winter:4.8,rating:"Excellent",tip:"Maharashtra solar policy strong; tech park rooftops heavily utilized"},
  {city:"Ahmedabad",country:"India",continent:"Asia",avg:5.8,summer:7.0,winter:5.0,rating:"Excellent",tip:"Gujarat is India's solar leader; one of India's hottest solar cities"},
  {city:"Jaipur",country:"India",continent:"Asia",avg:6.0,summer:7.5,winter:5.0,rating:"Excellent",tip:"Rajasthan has India's best solar resource; Pink City leads northwest India solar"},
  {city:"Jodhpur",country:"India",continent:"Asia",avg:6.5,summer:8.0,winter:5.5,rating:"Excellent",tip:"Thar Desert proximity gives exceptional irradiance; Rajasthan solar hub"},
  {city:"Bhopal",country:"India",continent:"Asia",avg:5.5,summer:7.0,winter:4.5,rating:"Excellent",tip:"Madhya Pradesh solar growing; central India plateau good irradiance"},
  {city:"Bhubaneswar",country:"India",continent:"Asia",avg:5.2,summer:6.5,winter:4.5,rating:"Very Good",tip:"Odisha coastal; growing solar market in eastern India"},
  {city:"Islamabad",country:"Pakistan",continent:"Asia",avg:5.2,summer:6.5,winter:4.0,rating:"Very Good",tip:"Pakistan NEPRA net metering; solar booming due to frequent load-shedding"},
  {city:"Karachi",country:"Pakistan",continent:"Asia",avg:5.8,summer:7.0,winter:5.0,rating:"Excellent",tip:"Pakistan's largest city; coastal sun excellent; HESCO net metering available"},
  {city:"Lahore",country:"Pakistan",continent:"Asia",avg:5.2,summer:6.5,winter:4.2,rating:"Very Good",tip:"Punjab Pakistan; LESCO net metering; load-shedding drives off-grid demand"},
  {city:"Peshawar",country:"Pakistan",continent:"Asia",avg:5.5,summer:7.5,winter:3.5,rating:"Excellent",tip:"Northern Pakistan clear plateau sky; KP government promoting solar"},
  {city:"Quetta",country:"Pakistan",continent:"Asia",avg:6.0,summer:8.0,winter:4.0,rating:"Excellent",tip:"Balochistan plateau high altitude; exceptional sun with desert conditions"},
  {city:"Dhaka",country:"Bangladesh",continent:"Asia",avg:4.8,summer:5.5,winter:4.2,rating:"Very Good",tip:"Bangladesh rural solar off-grid program among world's largest; IDCOL scheme"},
  {city:"Colombo",country:"Sri Lanka",continent:"Asia",avg:5.2,summer:5.8,winter:4.8,rating:"Very Good",tip:"Sri Lanka Net Metering program since 2010; tropical consistent sun year-round"},
  {city:"Kathmandu",country:"Nepal",continent:"Asia",avg:4.8,summer:5.5,winter:4.2,rating:"Very Good",tip:"Nepal remote areas heavily dependent on solar; net metering regulations developing"},
  {city:"Kabul",country:"Afghanistan",continent:"Asia",avg:5.5,summer:7.5,winter:3.5,rating:"Excellent",tip:"High-altitude plateau; off-grid solar essential given grid unreliability"},
  {city:"Beijing",country:"China",continent:"Asia",avg:4.8,summer:6.5,winter:3.0,rating:"Very Good",tip:"Chinese net metering for distributed solar; cold clear winters are productive"},
  {city:"Shanghai",country:"China",continent:"Asia",avg:4.2,summer:5.8,winter:2.5,rating:"Good",tip:"East coast China; fog reduces winter output; strong government incentives"},
  {city:"Guangzhou",country:"China",continent:"Asia",avg:4.5,summer:5.5,winter:3.5,rating:"Very Good",tip:"South China humid; Pearl River Delta solar growing rapidly"},
  {city:"Shenzhen",country:"China",continent:"Asia",avg:4.5,summer:5.5,winter:3.5,rating:"Very Good",tip:"China's innovation hub; Shenzhen distributed solar policy strong"},
  {city:"Chengdu",country:"China",continent:"Asia",avg:3.2,summer:4.5,winter:1.8,rating:"Moderate",tip:"Sichuan Basin foggy; lowest irradiance major city in China \u2014 incentives needed"},
  {city:"Wuhan",country:"China",continent:"Asia",avg:4.0,summer:5.5,winter:2.2,rating:"Good",tip:"Central China; China distributed generation policy applies"},
  {city:"Nanjing",country:"China",continent:"Asia",avg:4.2,summer:5.8,winter:2.5,rating:"Good",tip:"Yangtze Delta; Chinese DG net metering applies"},
  {city:"Xi'an",country:"China",continent:"Asia",avg:4.5,summer:6.5,winter:2.5,rating:"Very Good",tip:"Shaanxi plateau; China's ancient capital growing in solar installations"},
  {city:"Urumqi",country:"China",continent:"Asia",avg:5.2,summer:7.5,winter:2.5,rating:"Very Good",tip:"Xinjiang desert sun; extreme cold winters \u2014 cold actually helps panel efficiency"},
  {city:"Lhasa",country:"China",continent:"Asia",avg:7.0,summer:8.0,winter:5.5,rating:"Excellent",tip:"Tibetan plateau \u2014 world's highest city; thin atmosphere gives exceptional irradiance"},
  {city:"Harbin",country:"China",continent:"Asia",avg:4.2,summer:6.8,winter:1.5,rating:"Good",tip:"Manchurian northeast; extreme cold improves panel efficiency in winter"},
  {city:"Kunming",country:"China",continent:"Asia",avg:5.0,summer:6.0,winter:4.5,rating:"Very Good",tip:"China's Spring City; Yunnan plateau excellent solar with mild year-round climate"},
  {city:"Chongqing",country:"China",continent:"Asia",avg:3.0,summer:4.2,winter:1.5,rating:"Moderate",tip:"Sichuan Basin cloud; solar challenging but government mandates push adoption"},
  {city:"Qingdao",country:"China",continent:"Asia",avg:4.5,summer:6.0,winter:2.5,rating:"Very Good",tip:"Shandong coast; Chinese distributed generation policy"},
  {city:"Tokyo",country:"Japan",continent:"Asia",avg:4.2,summer:5.2,winter:3.0,rating:"Good",tip:"Japan FIT rate subsidizes grid-tied solar; typhoon-rated mounting essential"},
  {city:"Osaka",country:"Japan",continent:"Asia",avg:4.3,summer:5.5,winter:3.0,rating:"Good",tip:"Kansai region; Japanese FIT system covers 10-year self-consumption premium"},
  {city:"Nagoya",country:"Japan",continent:"Asia",avg:4.2,summer:5.5,winter:2.8,rating:"Good",tip:"Chubu region; Toyota homeland rapidly electrifying with solar"},
  {city:"Fukuoka",country:"Japan",continent:"Asia",avg:4.2,summer:5.5,winter:2.8,rating:"Good",tip:"Kyushu; Japan FIT applies; Kyushu grid curtailment of surplus solar now an issue"},
  {city:"Sapporo",country:"Japan",continent:"Asia",avg:3.5,summer:5.5,winter:1.5,rating:"Moderate",tip:"Hokkaido; cold climate helps efficiency; heavy snow requires robust racking"},
  {city:"Seoul",country:"South Korea",continent:"Asia",avg:3.8,summer:5.5,winter:2.0,rating:"Good",tip:"Korean RPS drives commercial solar; net metering available"},
  {city:"Busan",country:"South Korea",continent:"Asia",avg:4.0,summer:5.8,winter:2.2,rating:"Good",tip:"South Korea coastal; Korean net metering prosumer rules active"},
  {city:"Taipei",country:"Taiwan",continent:"Asia",avg:3.8,summer:4.8,winter:2.8,rating:"Good",tip:"Taiwan FIT program active; typhoon-rated racking mandatory"},
  {city:"Kaohsiung",country:"Taiwan",continent:"Asia",avg:4.5,summer:5.5,winter:3.5,rating:"Very Good",tip:"Southern Taiwan much sunnier than Taipei; Taiwan solar expanding rapidly"},
  {city:"Hong Kong",country:"Hong Kong SAR",continent:"Asia",avg:4.2,summer:5.5,winter:3.0,rating:"Good",tip:"Hong Kong Feed-In Tariff since 2018; limited rooftop space on high-rises"},
  {city:"Ulaanbaatar",country:"Mongolia",continent:"Asia",avg:4.5,summer:7.0,winter:1.5,rating:"Very Good",tip:"Extreme continental climate; excellent summer; grid-solar growing for urban areas"},
  {city:"Singapore",country:"Singapore",continent:"Asia",avg:4.5,summer:4.5,winter:4.5,rating:"Very Good",tip:"Near-equator gives consistent year-round production; SolarNova program supports rooftop solar"},
  {city:"Bangkok",country:"Thailand",continent:"Asia",avg:5.0,summer:5.5,winter:4.5,rating:"Very Good",tip:"Thailand FiT program; consistent tropical sun year-round"},
  {city:"Chiang Mai",country:"Thailand",continent:"Asia",avg:5.2,summer:6.0,winter:4.5,rating:"Very Good",tip:"Northern Thailand; smoke season in March can reduce output; good solar resource"},
  {city:"Ho Chi Minh City",country:"Vietnam",continent:"Asia",avg:5.2,summer:5.5,winter:5.0,rating:"Very Good",tip:"Vietnam FiT drove explosive solar growth 2018-2021; evenly distributed irradiance"},
  {city:"Hanoi",country:"Vietnam",continent:"Asia",avg:4.2,summer:5.0,winter:3.5,rating:"Good",tip:"Northern Vietnam cloudier; winter fog reduces output; Vietnam net metering developing"},
  {city:"Phnom Penh",country:"Cambodia",continent:"Asia",avg:5.2,summer:5.5,winter:4.8,rating:"Very Good",tip:"Cambodia solar growing; rural electrification via solar is government priority"},
  {city:"Kuala Lumpur",country:"Malaysia",continent:"Asia",avg:4.5,summer:5.0,winter:4.0,rating:"Very Good",tip:"Malaysia NEM Rakyat program; consistent equatorial sun"},
  {city:"Penang",country:"Malaysia",continent:"Asia",avg:4.5,summer:5.0,winter:4.2,rating:"Very Good",tip:"Malaysian island; NEM 3.0 supports rooftop solar"},
  {city:"Manila",country:"Philippines",continent:"Asia",avg:5.0,summer:5.8,winter:4.5,rating:"Very Good",tip:"Philippine net metering law; typhoon risk means cyclone-rated racking essential"},
  {city:"Cebu",country:"Philippines",continent:"Asia",avg:5.2,summer:6.0,winter:4.5,rating:"Very Good",tip:"Visayas region; excellent sun; typhoon racking required"},
  {city:"Davao",country:"Philippines",continent:"Asia",avg:5.0,summer:5.5,winter:4.5,rating:"Very Good",tip:"Mindanao; less typhoon risk than north; Philippine NEM applies"},
  {city:"Jakarta",country:"Indonesia",continent:"Asia",avg:4.8,summer:5.2,winter:4.5,rating:"Very Good",tip:"Indonesian PLTS rooftop program; humid equatorial climate year-round"},
  {city:"Surabaya",country:"Indonesia",continent:"Asia",avg:5.0,summer:5.5,winter:4.5,rating:"Very Good",tip:"East Java; Indonesia RUPTL plan includes major solar expansion"},
  {city:"Bali",country:"Indonesia",continent:"Asia",avg:5.0,summer:5.5,winter:4.5,rating:"Very Good",tip:"Indonesian island; Bali targets 100% renewable tourism by 2050"},
  {city:"Medan",country:"Indonesia",continent:"Asia",avg:4.5,summer:5.0,winter:4.0,rating:"Very Good",tip:"North Sumatra; equatorial cloud moderates peak output; consistent production"},
  {city:"Yangon",country:"Myanmar",continent:"Asia",avg:5.0,summer:5.5,winter:4.5,rating:"Very Good",tip:"Myanmar solar growing; rural electrification via solar is essential"},
  {city:"Vientiane",country:"Laos",continent:"Asia",avg:5.0,summer:5.5,winter:4.5,rating:"Very Good",tip:"Laos Mekong sunshine; solar growing as complement to hydroelectric"},
  {city:"Almaty",country:"Kazakhstan",continent:"Asia",avg:4.8,summer:7.0,winter:2.0,rating:"Very Good",tip:"Kazakhstan steppe sunshine; renewables law supports distributed solar"},
  {city:"Astana",country:"Kazakhstan",continent:"Asia",avg:4.5,summer:7.0,winter:1.5,rating:"Very Good",tip:"Extremely cold winters but very sunny; panel efficiency excellent in cold"},
  {city:"Tashkent",country:"Uzbekistan",continent:"Asia",avg:5.5,summer:8.0,winter:3.0,rating:"Excellent",tip:"Uzbekistan scaling solar rapidly; semi-arid climate with exceptional summer sun"},
  {city:"Baku",country:"Azerbaijan",continent:"Asia",avg:4.8,summer:7.0,winter:2.5,rating:"Very Good",tip:"Caspian coast; Azerbaijan renewable energy law supports net metering"},
  {city:"Tbilisi",country:"Georgia (country)",continent:"Asia",avg:4.5,summer:7.0,winter:2.0,rating:"Very Good",tip:"Caucasus capital; Georgia net metering law active since 2016"},
  {city:"Yerevan",country:"Armenia",continent:"Asia",avg:5.0,summer:8.0,winter:2.5,rating:"Very Good",tip:"Armenian plateau excellent summer; cold winters but clear sky"},
  {city:"Sydney",country:"Australia",continent:"Oceania",avg:4.9,summer:6.5,winter:3.5,rating:"Very Good",tip:"Australia SRES small-scale technology certificates available; strong market"},
  {city:"Melbourne",country:"Australia",continent:"Oceania",avg:4.4,summer:7.0,winter:2.2,rating:"Good",tip:"Victoria solar rebate available; plan for shorter winter days"},
  {city:"Brisbane",country:"Australia",continent:"Oceania",avg:5.5,summer:6.5,winter:4.5,rating:"Excellent",tip:"Queensland's solar is world-class; state government solar incentives"},
  {city:"Perth",country:"Australia",continent:"Oceania",avg:5.8,summer:7.5,winter:4.0,rating:"Excellent",tip:"One of Australia's sunniest capitals; Synergy net metering scheme"},
  {city:"Adelaide",country:"Australia",continent:"Oceania",avg:5.3,summer:7.5,winter:3.2,rating:"Very Good",tip:"South Australia world-leader in grid battery storage; VPP programs active"},
  {city:"Darwin",country:"Australia",continent:"Oceania",avg:6.5,summer:7.0,winter:6.0,rating:"Excellent",tip:"Tropical Australia; wet season clouds reduce summer output; dry season exceptional"},
  {city:"Canberra",country:"Australia",continent:"Oceania",avg:5.0,summer:7.0,winter:3.0,rating:"Very Good",tip:"Australia's capital; ACT Next Generation Energy Storage Program"},
  {city:"Hobart",country:"Australia",continent:"Oceania",avg:3.8,summer:6.0,winter:1.8,rating:"Good",tip:"Southern Tasmania lowest sun in Australia; Hydro dominant but solar growing"},
  {city:"Alice Springs",country:"Australia",continent:"Oceania",avg:7.0,summer:8.5,winter:5.5,rating:"Excellent",tip:"Centre of Australia; exceptional desert irradiance; major off-grid solar hub"},
  {city:"Cairns",country:"Australia",continent:"Oceania",avg:5.5,summer:6.0,winter:5.0,rating:"Excellent",tip:"Tropical far north Queensland; wet season wet but dry season excellent"},
  {city:"Auckland",country:"New Zealand",continent:"Oceania",avg:4.6,summer:6.5,winter:2.5,rating:"Very Good",tip:"NZ Electricity Authority Distributed Generation rules; good market"},
  {city:"Wellington",country:"New Zealand",continent:"Oceania",avg:4.2,summer:6.0,winter:2.0,rating:"Good",tip:"Windy capital; wind reduces soiling but marine salt needs more frequent cleaning"},
  {city:"Christchurch",country:"New Zealand",continent:"Oceania",avg:4.4,summer:6.5,winter:2.2,rating:"Good",tip:"South Island; NZ net metering; sunny and well-suited for residential solar"},
  {city:"Suva",country:"Fiji",continent:"Oceania",avg:4.5,summer:5.0,winter:4.0,rating:"Very Good",tip:"Fiji targets 100% renewable by 2030; off-grid solar for outer islands critical"},
  {city:"Port Moresby",country:"Papua New Guinea",continent:"Oceania",avg:4.8,summer:5.2,winter:4.5,rating:"Very Good",tip:"PNG off-grid solar critical; equatorial climate with wet season considerations"}
];
/* ─── Glossary ───────────────────────────────────────────── */
const GLOSSARY = {
  "Net Metering":"A billing arrangement where solar owners earn credits for excess electricity fed back to the grid. When your panels produce more than you use, the surplus flows to the grid and your account receives credits, reducing future bills. Net metering effectively uses the grid as a free battery for grid-tied systems.",
  "MPPT vs PWM":"MPPT (Maximum Power Point Tracking) and PWM (Pulse Width Modulation) are charge controller types. MPPT converts excess panel voltage to usable current, recovering 25–30% more energy than PWM. PWM simply switches rapidly to regulate charge. MPPT is recommended for most systems, especially when panel voltage significantly exceeds battery voltage.",
  "Depth of Discharge":"DoD is the percentage of battery capacity used from full charge. A 100Ah battery discharged to 60Ah is at 60% DoD. Lithium (LiFePO4) batteries safely reach 80–90% DoD; lead-acid should stay at 50% maximum. Deeper discharge below these limits accelerates degradation and shortens battery life.",
  "Grid-Tied System":"A solar system connected to the utility grid. Excess energy is sold back via net metering; shortfalls are drawn from the grid. No batteries required (unless adding backup). Most common for residential solar — lowest upfront cost and simplest design.",
  "Off-Grid System":"A fully independent solar system requiring batteries for nighttime and cloudy-day energy. Must be carefully sized to provide 100% of energy needs year-round. Used in remote locations or where grid connection is cost-prohibitive.",
  "Inverter":"Converts DC electricity from solar/batteries to AC power (120/240V) used by household appliances. Pure sine wave inverters work with all devices. Must handle continuous load AND motor startup surge currents (2–3× rated load).",
  "Amp-Hour (Ah)":"Battery capacity unit: 1 amp flowing for 1 hour. A 100Ah battery at 12V stores 1,200Wh (1.2kWh). Convert: Wh = Ah × Voltage. Ah ratings are typically at the 20-hour discharge rate (C20).",
  "Peak Sun Hours":"Hours per day equivalent to 1,000 W/m² irradiance. A 5 PSH location receives total daily solar energy equal to 5 hours of full-intensity sunlight. This is NOT the same as hours of daylight — it's a measure of total daily solar energy.",
  "Mono vs Poly Panels":"Monocrystalline panels (18–22% efficiency) use single-crystal silicon — higher efficiency, higher cost. Polycrystalline panels (15–17%) use multi-crystal silicon — slightly lower efficiency but cheaper. Modern monocrystalline (PERC, TOPCon) is the current industry standard.",
  "STC Rating":"Standard Test Conditions: 1,000 W/m² irradiance, 25°C cell temp, 1.5 air mass. Real-world output is typically 75–85% of STC due to heat, soiling, and angle losses. Always use 80–85% efficiency in calculations.",
  "Phantom Load":"Standby power drawn by devices plugged in but not actively used — TVs, chargers, set-top boxes draw 2–20W when 'off'. Can total 1–3 kWh/day in a typical home and should be included in load calculations.",
  "LiFePO4":"Lithium Iron Phosphate — the safest lithium battery chemistry for solar. Offers 80–90% DoD, 2,000–6,000+ cycles (vs 300–500 for lead-acid), faster charge rates, no thermal runaway risk. Higher upfront cost but lower lifetime cost per kWh.",
  "Voltage Drop":"Reduction in voltage as current flows through wire. Wastes energy as heat; can damage equipment. NEC recommends maximum 3% drop for solar DC runs. Longer runs need larger wire (lower AWG number) to maintain this limit.",
  "String vs Parallel Wiring":"Series (string) wiring increases voltage; parallel wiring increases current. MPPT controllers can handle higher string voltages efficiently. Partial shading hurts strings more than parallel wiring. Microinverters/optimizers mitigate shading on string systems.",
  "Battery C-Rate":"Charge/discharge rate relative to capacity. C/10 means charging/discharging in 10 hours (gentle). C/2 is faster. LiFePO4 can sustain 1C safely. Lead-acid prefers C/10 charging. High C-rates generate heat and reduce lifespan in sensitive chemistries.",
  /* ─ FAQ ─ */
  "How many solar panels do I need?":"Start with the Total Load Calculator. A typical US home uses 25–30 kWh/day and needs 20–30 panels (400W each) with 5 peak sun hours. The exact number depends on your daily consumption, local sun hours, and system efficiency (typically 80–85%).",
  "MPPT vs PWM — which is better?":"MPPT (Maximum Power Point Tracking) is the clear winner for most systems — it converts excess panel voltage into usable charging current, recovering 25–30% more energy than PWM. PWM simply switches to regulate charging. Use MPPT whenever your panel voltage significantly exceeds battery voltage, especially with 24V/48V systems.",
  "Is solar worth it for an RV or van?":"Absolutely. A modest 400W system (2×200W panels) with 100Ah LiFePO4 battery runs LED lighting, a laptop, phone charging, a 12V fan, and a small fridge for an average day. The investment typically pays back in 2–4 years vs camping with a generator.",
  "How long do solar batteries last?":"LiFePO4 (lithium iron phosphate): 2,000–6,000+ cycles at 80% DoD — typically 10–15 years. AGM lead-acid: 300–500 cycles at 50% DoD — typically 3–5 years. LiFePO4 has a higher upfront cost but lower lifetime cost per kWh cycled.",
  "What size inverter do I need?":"Your inverter's continuous rating should be at least 20% higher than your continuous load. For motor loads (fridges, AC, pumps), the surge rating should handle 2–3× the motor's running wattage. Use the Inverter Sizing Calculator for exact sizing.",
  "Do solar panels work on cloudy days?":"Yes, but at reduced output — typically 10–25% of rated power on overcast days. Your system will generate useful power most cloudy days; just much less than on sunny days. This is why battery storage (1–3 days of autonomy) is important for off-grid systems.",
  "Can I go fully off-grid with solar?":"Yes, with proper sizing. Off-grid systems require: (1) Panels to generate enough daily energy, (2) Battery storage for nights and cloudy days, (3) A generator or oversized array for extended cloudy periods. The Off-Grid Journey walks you through each step.",
  "What maintenance do solar panels need?":"Very little. Clean with a soft brush and water every 3–6 months. Inspect mounting hardware annually. Check connections for corrosion. Monitor output — a sudden 20%+ drop often indicates a problem. Panels typically carry 25-year performance warranties.",
  "How does net metering work?":"Grid-tied solar feeds excess daytime electricity back to the utility grid, accumulating credits. At night you draw from the grid using those credits. At billing time you pay only the net difference. Most states and countries require utilities to offer net metering; compensation rates vary.",
  "What's the best battery type for solar?":"LiFePO4 (lithium iron phosphate) is currently the best choice for most applications: 80–90% usable capacity vs 50% for lead-acid, 2,000–6,000+ cycle life, no maintenance, no off-gassing, and stable chemistry. Cost is $400–$800/kWh installed.",
  "How do I size a battery for backup power?":"Use the Battery Bank Sizer. Formula: Ah = (Daily Wh × Autonomy Days) ÷ (Voltage × DoD%). Example: 2,000 Wh/day × 2 days ÷ (24V × 0.85 DoD) = 196 Ah. For emergency backup focus on essential loads only — lights, phone, WiFi, a small fan.",
};

/* ─── Journey Sequences ──────────────────────────────────── */
const JOURNEYS = [
  {id:"offgrid",icon:"tent",title:"Off-Grid System",desc:"Size a complete independent solar system",color:C.green,
    steps:[
      {calcId:"load",note:"List every appliance and daily usage hours"},
      {calcId:"battery",note:"Size battery bank for days of autonomy"},
      {calcId:"panels",note:"Calculate panels to recharge batteries daily"},
      {calcId:"ctrl",note:"Select an MPPT charge controller"},
      {calcId:"inv",note:"Choose inverter for your continuous and surge loads"},
      {calcId:"cable",note:"Ensure safe wiring throughout the system"},
      {calcId:"roi",note:"Understand your long-term investment return"},
      {calcId:"runtime",note:"Check how long your battery will power essential loads"},
      {calcId:"co2",note:"Calculate your system's environmental impact"},
    ]},
  {id:"emergency",icon:"torch",title:"Emergency Backup",desc:"Backup power to keep essentials running during outages",color:C.amber,
    steps:[
      {calcId:"load",note:"Identify essential appliances for outage scenarios"},
      {calcId:"battery",note:"Size battery for desired backup duration"},
      {calcId:"panels",note:"Add panels to recharge batteries each day"},
      {calcId:"inv",note:"Size inverter for backup load requirements"},
      {calcId:"cost",note:"Get a ballpark system cost estimate"},
      {calcId:"runtime",note:"Calculate exactly how long your battery will last during an outage"},
      {calcId:"gensizing",note:"Consider a backup generator for extended outages"},
    ]},
  {id:"rv",icon:"van",title:"RV / Van / Boat",desc:"Mobile solar power for life on the road or water",color:C.sky,
    steps:[
      {calcId:"load",note:"List mobile appliances and daily usage hours"},
      {calcId:"battery",note:"Size compact battery for 1–2 days autonomy"},
      {calcId:"panels",note:"Calculate rooftop panel requirements"},
      {calcId:"ctrl",note:"Select MPPT controller for your array"},
      {calcId:"cable",note:"Safe wiring is critical in mobile systems"},
      {calcId:"chargetime",note:"Know how fast your array charges your battery"},
    ]},
  {id:"gridtied",icon:"house",title:"Grid-Tied Home",desc:"Reduce electricity bills with a grid-connected system",color:C.purple,
    steps:[
      {calcId:"load",note:"Calculate your home's daily energy consumption"},
      {calcId:"panels",note:"Size your grid-tied array to match consumption"},
      {calcId:"tilt",note:"Optimize panel angle for maximum annual production"},
      {calcId:"annual",note:"Forecast your system's yearly energy output"},
      {calcId:"roi",note:"Calculate your payback period and 25-year ROI"},
    ]},
  {id:"curious",icon:"search",title:"Just Exploring",desc:"Learn solar basics and see what's possible",color:C.orange,
    steps:[
      {calcId:"load",note:"Start by understanding your energy consumption"},
      {calcId:"panels",note:"See how many panels you'd need"},
      {calcId:"tilt",note:"Learn how panel angle affects output"},
      {calcId:"annual",note:"Estimate how much energy you could generate"},
      {calcId:"cost",note:"Get a rough sense of what solar costs"},
      {calcId:"co2",note:"Discover your potential environmental impact"},
    ]},
];

/* ─── Calculator Config ──────────────────────────────────── */
const ALL_CALCS = [
  {id:"load",icon:"zap",title:"Total Load Calculator",desc:"Calculate daily energy usage and peak power",group:"core"},
  {id:"battery",icon:"battery",title:"Battery Bank Sizer",desc:"Find the right battery capacity (Ah/kWh)",group:"core"},
  {id:"panels",icon:"panel",title:"Solar Panels Needed",desc:"Estimate the required number of solar panels",group:"core"},
  {id:"ctrl",icon:"plug",title:"Charge Controller Sizer",desc:"Determine the correct controller amperage",group:"core"},
  {id:"inv",icon:"inverter",title:"Inverter Sizing",desc:"Find the right inverter wattage",group:"core"},
  {id:"tilt",icon:"angle",title:"Panel Tilt & Orientation",desc:"Optimize panel angle and direction",group:"performance"},
  {id:"layout",icon:"house",title:"Rooftop Layout Planner",desc:"Visualize panel layout on your roof",group:"performance"},
  {id:"annual",icon:"chart",title:"Annual Energy Production",desc:"Forecast your system's yearly energy output",group:"performance"},
  {id:"chargetime",icon:"chargeTime",title:"Battery Charge Time",desc:"Calculate battery charging time from solar",group:"performance"},
  {id:"cable",icon:"cable",title:"Cable Gauge (AWG)",desc:"Find the correct wire size for your system",group:"performance"},
  {id:"sunlight",icon:"globe",title:"Sunlight Hours & Location",desc:"Peak sun hours for your location",group:"performance"},
  {id:"power",icon:"bulb",title:"What Can My Panels Power?",desc:"See what your system can realistically run",group:"performance"},
  {id:"roi",icon:"roi",title:"Payback & ROI Estimator",desc:"Calculate your solar investment's return",group:"financial"},
  {id:"cost",icon:"dollar",title:"Basic System Cost Estimator",desc:"Get a ballpark equipment cost estimate",group:"financial"},
  {id:"runtime",icon:"runtime",title:"Battery Runtime Calculator",desc:"How long will your battery power your load?",group:"financial"},
  {id:"co2",icon:"co2",title:"CO₂ Offset Estimator",desc:"Your system's environmental impact and carbon savings",group:"financial"},
  {id:"gensizing",icon:"generator",title:"Generator Sizing Guide",desc:"Right-size a backup generator for your loads",group:"financial"},
];

/* ─── Cross-Calc Shared Data Map ─────────────────────────── */
const SHARED_MAP = {
  runtime:[{fromCalc:"battery",label:"Battery (kWh) from Battery Calc",srcKey:"battKwh",myKey:"kwh",unit:"kWh"},{fromCalc:"load",label:"Peak power from Load Calc",srcKey:"peakW",myKey:"load",unit:"W"}],
  co2:[{fromCalc:"annual",label:"Annual production from Annual Calc",srcKey:"annualKwh",myKey:"annualKwh",unit:"kWh"},{fromCalc:"panels",label:"Array watts from Panels Calc",srcKey:"arrayW",myKey:"arrayW",unit:"W"}],
  battery:[{fromCalc:"load",label:"Daily Energy from Load Calc",srcKey:"dailyWh",myKey:"wh",unit:"Wh"}],
  panels: [{fromCalc:"load",label:"Daily Energy from Load Calc",srcKey:"dailyWh",myKey:"wh",unit:"Wh"},
            {fromCalc:"battery",label:"Battery (kWh) from Battery Calc",srcKey:"battKwh",myKey:"battKwh",unit:"kWh"}],
  ctrl:  [{fromCalc:"panels",label:"Panel count from Panels Calc",srcKey:"numPanels",myKey:"n",unit:""},
           {fromCalc:"panels",label:"Panel watts from Panels Calc",srcKey:"panelW",myKey:"pw",unit:"W"}],
  inv:   [{fromCalc:"load",label:"Peak power from Load Calc",srcKey:"peakW",myKey:"peak",unit:"W"}],
  annual:[{fromCalc:"panels",label:"Panel count from Panels Calc",srcKey:"numPanels",myKey:"panels",unit:""}],
  chargetime:[{fromCalc:"battery",label:"Battery (kWh) from Battery Calc",srcKey:"battKwh",myKey:"kwh",unit:"kWh"},
              {fromCalc:"panels",label:"Array watts from Panels Calc",srcKey:"arrayW",myKey:"arrayW",unit:"W"}],
  roi:   [{fromCalc:"annual",label:"Annual kWh from Annual Production",srcKey:"annualKwh",myKey:"annKwh",unit:"kWh"}],
};

/* ══════════════════════════════════════════════════════════
   STORAGE UTILITIES + AES-256-GCM ENCRYPTION
   Uses the browser's native Web Crypto API — no library.
   When encryption is enabled, all project data is encrypted
   with a user passphrase before it ever touches localStorage.
   The passphrase is NEVER stored — only held in memory.
══════════════════════════════════════════════════════════ */

/* ── Crypto helpers ───────────────────────────────────────── */
const Crypto = {
  // Derive a 256-bit AES-GCM key from a passphrase using PBKDF2
  async deriveKey(passphrase, salt) {
    const enc = new TextEncoder();
    const raw = await crypto.subtle.importKey(
      "raw", enc.encode(passphrase), {name:"PBKDF2"}, false, ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
      {name:"PBKDF2", salt, iterations:310000, hash:"SHA-256"},
      raw, {name:"AES-GCM", length:256}, false, ["encrypt","decrypt"]
    );
  },

  // Encrypt data → base64 string (salt[16] + iv[12] + ciphertext)
  async encrypt(data, passphrase) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv   = crypto.getRandomValues(new Uint8Array(12));
    const key  = await Crypto.deriveKey(passphrase, salt);
    const enc  = new TextEncoder();
    const ct   = await crypto.subtle.encrypt({name:"AES-GCM", iv}, key, enc.encode(JSON.stringify(data)));
    const buf  = new Uint8Array(16 + 12 + ct.byteLength);
    buf.set(salt, 0); buf.set(iv, 16); buf.set(new Uint8Array(ct), 28);
    return btoa(String.fromCharCode(...buf));
  },

  // Decrypt base64 string → original data (throws if wrong passphrase)
  async decrypt(b64, passphrase) {
    const buf  = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const salt = buf.slice(0,16), iv = buf.slice(16,28), ct = buf.slice(28);
    const key  = await Crypto.deriveKey(passphrase, salt);
    const dec  = new TextDecoder();
    const pt   = await crypto.subtle.decrypt({name:"AES-GCM", iv}, key, ct);
    return JSON.parse(dec.decode(pt));
  },

  // Test if a string looks like encrypted data (base64 of at least 44 bytes)
  isEncrypted(v) {
    try { return typeof v === "string" && atob(v).length >= 44; } catch { return false; }
  },
};

/* ── Encryption session state (in-memory only, never persisted) ─ */
const EncState = {
  enabled: false,
  passphrase: null,
  set(pass) { this.enabled = true;  this.passphrase = pass; },
  clear()   { this.enabled = false; this.passphrase = null; },
};

/* ── Storage — wraps localStorage/window.storage with optional encryption ─ */
const Storage = {
  async load(key) {
    try {
      let raw = null;
      if (window.storage) {
        try { const r = await window.storage.get(key); raw = r ? r.value : null; }
        catch { raw = null; } // window.storage throws on missing keys
      } else {
        raw = localStorage.getItem(key);
      }
      if (!raw) return null;
      if (EncState.enabled && EncState.passphrase && Crypto.isEncrypted(raw)) {
        try { return await Crypto.decrypt(raw, EncState.passphrase); }
        catch { throw new Error("WRONG_PASSPHRASE"); }
      }
      return JSON.parse(raw);
    } catch(e) {
      if (e.message === "WRONG_PASSPHRASE") throw e;
      return null; // any other error — return null, never freeze
    }
  },
  async save(key, data) {
    try {
      let v;
      if (EncState.enabled && EncState.passphrase) {
        v = await Crypto.encrypt(data, EncState.passphrase);
      } else {
        v = JSON.stringify(data);
      }
      if (window.storage) { await window.storage.set(key, v); return; }
      localStorage.setItem(key, v);
    } catch(e) { console.warn("Storage error:", e); }
  },
};



/* ══════════════════════════════════════════════════════════
   SVG ICON SYSTEM  — flat multi-colour, transparent bg
   viewBox 0 0 24 24  |  Usage: <Icon id="zap" size={28} />
══════════════════════════════════════════════════════════ */
const ICON_DEFS = {

zap:`<defs><linearGradient id="zap-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>
<polygon points="13,2 3,14 12,14 11,22 21,10 12,10" fill="url(#zap-a)" stroke="#F59E0B" stroke-width="0.3" stroke-linejoin="round"/>
<circle cx="19" cy="19" r="3" fill="#FDE04740"/>
<circle cx="19" cy="19" r="1.4" fill="#FDE047"/>`,

battery:`<defs><linearGradient id="bat-a" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#4ADE80"/><stop offset="100%" stop-color="#22C55E"/></linearGradient></defs>
<rect x="2" y="7.5" width="18" height="9" rx="2.5" fill="none" stroke="#22C55E" stroke-width="1.6"/>
<path d="M22 10.8v2.4" stroke="#22C55E" stroke-width="2" stroke-linecap="round"/>
<rect x="4" y="9.5" width="9" height="5" rx="1.2" fill="url(#bat-a)"/>
<path d="M9 12h1M9.5 11v2" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`,

panel:`<defs><linearGradient id="pan-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3B82F6"/><stop offset="100%" stop-color="#1D4ED8"/></linearGradient><linearGradient id="pan-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>
<rect x="2" y="8" width="20" height="11" rx="1.5" fill="url(#pan-a)"/>
<line x1="2" y1="13.5" x2="22" y2="13.5" stroke="#93C5FD" stroke-width="0.8"/>
<line x1="9" y1="8" x2="9" y2="19" stroke="#93C5FD" stroke-width="0.8"/>
<line x1="15.5" y1="8" x2="15.5" y2="19" stroke="#93C5FD" stroke-width="0.8"/>
<circle cx="19" cy="5" r="3.2" fill="url(#pan-b)"/>
<g stroke="#FDE047" stroke-width="1.2" stroke-linecap="round" opacity="0.8">
  <line x1="19" y1="0.5" x2="19" y2="1.6"/><line x1="22.8" y1="1.8" x2="22" y2="2.6"/><line x1="23.5" y1="5" x2="22.4" y2="5"/>
</g>`,

plug:`<defs><linearGradient id="plg-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FB923C"/><stop offset="100%" stop-color="#EA580C"/></linearGradient></defs>
<path d="M8 3v4M16 3v4" stroke="#FB923C" stroke-width="2" stroke-linecap="round"/>
<rect x="7" y="7" width="10" height="8" rx="2" fill="url(#plg-a)"/>
<path d="M12 15v3" stroke="#EA580C" stroke-width="2" stroke-linecap="round"/>
<circle cx="12" cy="20" r="2" fill="none" stroke="#FB923C" stroke-width="1.5"/>
<circle cx="9.5" cy="11.5" r="1" fill="#FFF" opacity="0.6"/>
<circle cx="14.5" cy="11.5" r="1" fill="#FFF" opacity="0.6"/>`,

inverter:`<defs><linearGradient id="inv-a" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#C084FC"/><stop offset="100%" stop-color="#A855F7"/></linearGradient></defs>
<rect x="2" y="6" width="20" height="12" rx="2.5" fill="#1E0A30" stroke="#7E22CE" stroke-width="1.2"/>
<path d="M5 12 Q6.5 8.5 8 12 Q9.5 15.5 11 12 Q12.5 8.5 14 12 Q15.5 15.5 17 12 Q18.5 8.5 19 12" fill="none" stroke="url(#inv-a)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="5" y="20" width="5" height="1.8" rx="0.9" fill="#7E22CE" opacity="0.6"/>
<rect x="14" y="20" width="5" height="1.8" rx="0.9" fill="#A855F7" opacity="0.6"/>`,

angle:`<defs><linearGradient id="ang-a" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#22D3EE"/><stop offset="100%" stop-color="#06B6D4"/></linearGradient></defs>
<line x1="3" y1="21" x2="21" y2="21" stroke="#164E63" stroke-width="1.5" stroke-linecap="round"/>
<line x1="21" y1="21" x2="21" y2="5" stroke="#164E63" stroke-width="1.5" stroke-linecap="round"/>
<line x1="3" y1="21" x2="17" y2="5" stroke="url(#ang-a)" stroke-width="2.2" stroke-linecap="round"/>
<path d="M21 15 A7 7 0 0 0 15.2 21" fill="none" stroke="#22D3EE" stroke-width="1.4" stroke-dasharray="2 1.5" opacity="0.7"/>
<text x="14.5" y="18.5" font-size="4.5" font-family="monospace" font-weight="bold" fill="#22D3EE">θ</text>
<circle cx="3" cy="21" r="1.5" fill="#22D3EE"/>`,

chargeTime:`<defs><linearGradient id="ct-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F472B6"/><stop offset="100%" stop-color="#EC4899"/></linearGradient></defs>
<circle cx="12" cy="12" r="9.5" fill="none" stroke="#831843" stroke-width="1.4"/>
<path d="M12 5 A7 7 0 0 1 19 12" stroke="url(#ct-a)" stroke-width="2.5" stroke-linecap="round" fill="none"/>
<line x1="12" y1="12" x2="12" y2="6.5" stroke="url(#ct-a)" stroke-width="2" stroke-linecap="round"/>
<line x1="12" y1="12" x2="16" y2="14.5" stroke="#F9A8D4" stroke-width="1.8" stroke-linecap="round"/>
<circle cx="12" cy="12" r="1.8" fill="#F472B6"/>`,

cable:`<defs><linearGradient id="cab-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FB923C"/><stop offset="100%" stop-color="#F97316"/></linearGradient></defs>
<circle cx="7" cy="9" r="3.5" fill="none" stroke="url(#cab-a)" stroke-width="2"/>
<circle cx="17" cy="15" r="3.5" fill="none" stroke="url(#cab-a)" stroke-width="2"/>
<path d="M10 9 C14 9 12 15 15 15" fill="none" stroke="#F97316" stroke-width="2.2" stroke-linecap="round"/>
<line x1="5.5" y1="7" x2="5.5" y2="11" stroke="#FDE047" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>
<line x1="18.5" y1="13" x2="18.5" y2="17" stroke="#FDE047" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>`,

globe:`<defs><linearGradient id="glb-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0284C7"/></linearGradient><linearGradient id="glb-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F97316"/></linearGradient></defs>
<circle cx="11" cy="13" r="9" fill="none" stroke="url(#glb-a)" stroke-width="1.5"/>
<line x1="2" y1="13" x2="20" y2="13" stroke="#38BDF8" stroke-width="1" opacity="0.5"/>
<path d="M11 4 Q15 9 15 13 Q15 17 11 22 Q7 17 7 13 Q7 9 11 4" fill="none" stroke="#38BDF8" stroke-width="1" opacity="0.5"/>
<circle cx="19.5" cy="5" r="3.5" fill="url(#glb-b)"/>
<g stroke="#FDE047" stroke-width="1.2" stroke-linecap="round" opacity="0.85">
  <line x1="19.5" y1="0.5" x2="19.5" y2="1.6"/><line x1="19.5" y1="8.4" x2="19.5" y2="9.5"/>
  <line x1="15" y1="5" x2="16.1" y2="5"/><line x1="22.9" y1="5" x2="24" y2="5"/>
</g>`,

bulb:`<defs><radialGradient id="blb-a" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="#FEF08A"/><stop offset="70%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B"/></radialGradient></defs>
<circle cx="12" cy="10" r="5.5" fill="url(#blb-a)" opacity="0.25"/>
<path d="M9.2 10 a2.8 2.8 0 1 1 5.6 0 c0 1.8 -0.9 3 -1.4 3.8 h-2.8 C10.1 13 9.2 11.8 9.2 10z" fill="url(#blb-a)"/>
<line x1="10.5" y1="13.8" x2="13.5" y2="13.8" stroke="#F59E0B" stroke-width="1.2" stroke-linecap="round"/>
<line x1="11" y1="15.3" x2="13" y2="15.3" stroke="#F59E0B" stroke-width="1.2" stroke-linecap="round"/>
<g stroke="#FDE047" stroke-width="1.4" stroke-linecap="round" opacity="0.6">
  <line x1="12" y1="4" x2="12" y2="5.5"/><line x1="7" y1="5.5" x2="8" y2="6.5"/><line x1="17" y1="5.5" x2="16" y2="6.5"/>
  <line x1="5.5" y1="10" x2="7" y2="10"/><line x1="17" y1="10" x2="18.5" y2="10"/>
</g>`,

chart:`<defs><linearGradient id="cht-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#86EFAC"/><stop offset="100%" stop-color="#22C55E"/></linearGradient><linearGradient id="cht-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7DD3FC"/><stop offset="100%" stop-color="#0EA5E9"/></linearGradient><linearGradient id="cht-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>
<line x1="3" y1="20" x2="21" y2="20" stroke="#374151" stroke-width="1.5" stroke-linecap="round"/>
<rect x="4" y="14" width="4" height="6" rx="1" fill="url(#cht-c)"/>
<rect x="10" y="9" width="4" height="11" rx="1" fill="url(#cht-b)"/>
<rect x="16" y="4" width="4" height="16" rx="1" fill="url(#cht-a)"/>`,

roi:`<defs><linearGradient id="roi-a" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#4ADE80"/><stop offset="100%" stop-color="#22C55E"/></linearGradient></defs>
<circle cx="12" cy="12" r="9.5" fill="none" stroke="#166534" stroke-width="1.4"/>
<line x1="12" y1="2.5" x2="12" y2="21.5" stroke="#166534" stroke-width="1"/>
<path d="M6 15 Q8 10.5 10.5 12 Q13 13.5 15.5 9.5 Q17.5 6.5 19 8.5" fill="none" stroke="url(#roi-a)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
<polyline points="16.5,6.5 19,8.5 17,11" fill="none" stroke="#4ADE80" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<text x="12" y="7.2" text-anchor="middle" font-size="3.5" font-family="monospace" font-weight="bold" fill="#4ADE80" opacity="0.8">ROI</text>`,

tag:`<defs><linearGradient id="tag-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>
<path d="M3 3 L14 3 L21 10 L14 17 L3 17 Z" fill="url(#tag-a)"/>
<circle cx="7.5" cy="10" r="2" fill="#0F0900"/>
<path d="M17 20 L21 24" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" opacity="0.55"/>`,

house:`<defs><linearGradient id="hs-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#818CF8"/><stop offset="100%" stop-color="#6366F1"/></linearGradient><linearGradient id="hs-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1E40AF"/><stop offset="100%" stop-color="#1D4ED8"/></linearGradient><linearGradient id="hs-c" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F97316"/></linearGradient></defs>
<polygon points="12,2 2,10 5,10 5,21 19,21 19,10 22,10" fill="url(#hs-a)"/>
<rect x="8" y="11" width="8" height="5" rx="0.8" fill="url(#hs-b)"/>
<line x1="8" y1="13.5" x2="16" y2="13.5" stroke="#93C5FD" stroke-width="0.7" opacity="0.7"/>
<line x1="12" y1="11" x2="12" y2="16" stroke="#93C5FD" stroke-width="0.7" opacity="0.7"/>
<circle cx="20" cy="4" r="2.5" fill="url(#hs-c)"/>`,

question:`<defs><radialGradient id="q-a" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#A78BFA"/><stop offset="100%" stop-color="#7C3AED"/></radialGradient></defs>
<circle cx="12" cy="12" r="9.5" fill="url(#q-a)" opacity="0.18"/>
<circle cx="12" cy="12" r="9.5" fill="none" stroke="url(#q-a)" stroke-width="1.5"/>
<path d="M9 9.5 a3 3 0 1 1 5 2.2 c-.5.6 -2 1.4 -2 2.8" fill="none" stroke="#A78BFA" stroke-width="2" stroke-linecap="round"/>
<circle cx="12" cy="17.5" r="1.3" fill="#A78BFA"/>`,

folder:`<defs><linearGradient id="fld-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FDE68A"/><stop offset="100%" stop-color="#FCD34D"/></linearGradient><linearGradient id="fld-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FCD34D"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>
<path d="M2 7 Q2 5 4 5 L9 5 L11 8 L20 8 Q22 8 22 10 L22 19 Q22 21 20 21 L4 21 Q2 21 2 19 Z" fill="url(#fld-b)"/>
<rect x="2" y="10" width="20" height="11" rx="1.5" fill="url(#fld-a)"/>
<line x1="7" y1="15" x2="17" y2="15" stroke="#B45309" stroke-width="1.3" stroke-linecap="round" opacity="0.6"/>
<line x1="7" y1="18" x2="13" y2="18" stroke="#B45309" stroke-width="1.3" stroke-linecap="round" opacity="0.45"/>`,

calculator:`<defs><linearGradient id="calc-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0EA5E9"/></linearGradient></defs>
<rect x="4" y="2" width="16" height="20" rx="2.5" fill="#0C1A2E" stroke="url(#calc-a)" stroke-width="1.2"/>
<rect x="6" y="4" width="12" height="5" rx="1.2" fill="url(#calc-a)" opacity="0.8"/>
<text x="12" y="8.2" text-anchor="middle" font-size="3.5" font-family="monospace" font-weight="bold" fill="#0C1A2E">kWh</text>
<g fill="#38BDF8" opacity="0.85">
  <rect x="6.5" y="12" width="3" height="2.5" rx="0.7"/><rect x="10.5" y="12" width="3" height="2.5" rx="0.7"/><rect x="14.5" y="12" width="3" height="2.5" rx="0.7"/>
  <rect x="6.5" y="16.5" width="3" height="2.5" rx="0.7"/><rect x="10.5" y="16.5" width="7" height="2.5" rx="0.7"/>
</g>`,

rocket:`<defs><linearGradient id="rkt-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F9A8D4"/><stop offset="100%" stop-color="#EC4899"/></linearGradient><linearGradient id="rkt-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F97316"/></linearGradient></defs>
<path d="M12 2 C8 2 6 7 6 12 L9 12 L9 17 L15 17 L15 12 L18 12 C18 7 16 2 12 2Z" fill="url(#rkt-a)"/>
<circle cx="12" cy="8" r="2.5" fill="#FFF" opacity="0.7"/>
<path d="M6 17 L4 21 L8 19.5 Z" fill="#9D174D" opacity="0.8"/>
<path d="M18 17 L20 21 L16 19.5 Z" fill="#9D174D" opacity="0.8"/>
<path d="M9.5 17 Q10.5 21 12 22.5 Q13.5 21 14.5 17" fill="url(#rkt-b)" opacity="0.9"/>`,

search:`<defs><linearGradient id="src-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34D399"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs>
<circle cx="11" cy="11" r="7" fill="none" stroke="url(#src-a)" stroke-width="2"/>
<circle cx="11" cy="11" r="3" fill="#059669" opacity="0.3"/>
<line x1="16.5" y1="16.5" x2="21.5" y2="21.5" stroke="url(#src-a)" stroke-width="2.5" stroke-linecap="round"/>`,

book:`<defs><linearGradient id="bk-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FB7185"/><stop offset="100%" stop-color="#E11D48"/></linearGradient></defs>
<rect x="5" y="2" width="15" height="19" rx="1.5" fill="url(#bk-a)"/>
<rect x="5" y="2" width="4" height="19" rx="1" fill="#9F1239"/>
<line x1="12" y1="7" x2="17" y2="7" stroke="#FECDD3" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
<line x1="12" y1="10.5" x2="17" y2="10.5" stroke="#FECDD3" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>
<line x1="12" y1="14" x2="17" y2="14" stroke="#FECDD3" stroke-width="1.2" stroke-linecap="round" opacity="0.4"/>`,

sunHorizon:`<defs><radialGradient id="shr-a" cx="50%" cy="70%" r="60%"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F97316"/></radialGradient></defs>
<rect x="0" y="0" width="24" height="24" fill="#0C4A6E" opacity="0.35"/>
<path d="M2 17 A10 10 0 0 1 22 17" fill="url(#shr-a)" opacity="0.95"/>
<line x1="2" y1="17" x2="22" y2="17" stroke="#FED7AA" stroke-width="1.5" stroke-linecap="round"/>
<line x1="2" y1="20.5" x2="22" y2="20.5" stroke="#FED7AA" stroke-width="1" stroke-linecap="round" opacity="0.35"/>
<g stroke="#FDE047" stroke-width="1.3" stroke-linecap="round" opacity="0.7">
  <line x1="12" y1="4" x2="12" y2="6"/><line x1="6" y1="6.5" x2="7.2" y2="7.7"/>
  <line x1="18" y1="6.5" x2="16.8" y2="7.7"/><line x1="3" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="21" y2="12"/>
</g>`,

checkCircle:`<defs><linearGradient id="cc-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4ADE80"/><stop offset="100%" stop-color="#16A34A"/></linearGradient></defs>
<circle cx="12" cy="12" r="9.5" fill="url(#cc-a)" opacity="0.2"/>
<circle cx="12" cy="12" r="9.5" fill="none" stroke="url(#cc-a)" stroke-width="1.8"/>
<polyline points="7.5,12 11,15.5 16.5,9" fill="none" stroke="#4ADE80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,

warn:`<defs><linearGradient id="wrn-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>
<polygon points="12,2.5 1.5,20.5 22.5,20.5" fill="url(#wrn-a)" opacity="0.2" stroke="url(#wrn-a)" stroke-width="1.5" stroke-linejoin="round"/>
<line x1="12" y1="9" x2="12" y2="15" stroke="#FDE047" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="12" cy="18.5" r="1.4" fill="#FDE047"/>`,

lock:`<defs><linearGradient id="lk-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#94A3B8"/><stop offset="100%" stop-color="#64748B"/></linearGradient></defs>
<rect x="5" y="11" width="14" height="10" rx="2.5" fill="#1E293B" stroke="url(#lk-a)" stroke-width="1.4"/>
<path d="M8 11V8 a4 4 0 0 1 8 0v3" fill="none" stroke="url(#lk-a)" stroke-width="1.8" stroke-linecap="round"/>
<circle cx="12" cy="16" r="2" fill="#38BDF8" opacity="0.85"/>
<line x1="12" y1="18" x2="12" y2="19.5" stroke="#38BDF8" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>`,

save:`<defs><linearGradient id="sv-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0284C7"/></linearGradient></defs>
<path d="M3 5 Q3 3 5 3 L16 3 L21 8 L21 19 Q21 21 19 21 L5 21 Q3 21 3 19 Z" fill="#0C1A2E" stroke="url(#sv-a)" stroke-width="1.3"/>
<rect x="8" y="3" width="8" height="5" rx="0.8" fill="url(#sv-a)" opacity="0.7"/>
<rect x="6" y="13" width="12" height="7" rx="1" fill="none" stroke="url(#sv-a)" stroke-width="1.2"/>
<line x1="9" y1="16.5" x2="15" y2="16.5" stroke="#38BDF8" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>`,

download:`<defs><linearGradient id="dl-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34D399"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs>
<line x1="12" y1="3" x2="12" y2="15" stroke="url(#dl-a)" stroke-width="2.2" stroke-linecap="round"/>
<polyline points="7,11 12,16 17,11" fill="none" stroke="url(#dl-a)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="4" y="18" width="16" height="3" rx="1.5" fill="url(#dl-a)" opacity="0.5"/>`,

share:`<defs><linearGradient id="shr2-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#A78BFA"/><stop offset="100%" stop-color="#7C3AED"/></linearGradient></defs>
<circle cx="18" cy="5" r="3" fill="url(#shr2-a)"/>
<circle cx="6" cy="12" r="3" fill="url(#shr2-a)"/>
<circle cx="18" cy="19" r="3" fill="url(#shr2-a)"/>
<line x1="8.8" y1="10.7" x2="15.2" y2="6.3" stroke="#A78BFA" stroke-width="1.7" stroke-linecap="round"/>
<line x1="8.8" y1="13.3" x2="15.2" y2="17.7" stroke="#A78BFA" stroke-width="1.7" stroke-linecap="round"/>`,

print:`<defs><linearGradient id="prt-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#94A3B8"/><stop offset="100%" stop-color="#475569"/></linearGradient></defs>
<rect x="7" y="2" width="10" height="7" rx="1" fill="#1E293B" stroke="url(#prt-a)" stroke-width="1.1"/>
<rect x="3" y="9" width="18" height="9" rx="2" fill="url(#prt-a)"/>
<rect x="7" y="14" width="10" height="7" rx="1" fill="#1E293B" stroke="#64748B" stroke-width="1"/>
<circle cx="18" cy="13" r="1.5" fill="#22D3EE"/>`,

trash:`<defs><linearGradient id="tr-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F87171"/><stop offset="100%" stop-color="#DC2626"/></linearGradient></defs>
<line x1="3" y1="7" x2="21" y2="7" stroke="url(#tr-a)" stroke-width="1.8" stroke-linecap="round"/>
<path d="M8 7 L9 19 Q9 21 11 21 L13 21 Q15 21 15 19 L16 7" fill="url(#tr-a)" opacity="0.75"/>
<path d="M10 4 Q10 2.5 12 2.5 Q14 2.5 14 4 L14 7 L10 7 Z" fill="#F87171" opacity="0.7"/>`,

phone:`<defs><linearGradient id="ph-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34D399"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs>
<rect x="7" y="2" width="10" height="20" rx="2.5" fill="#0C1F12" stroke="url(#ph-a)" stroke-width="1.4"/>
<rect x="9" y="5" width="6" height="11" rx="0.8" fill="#081510"/>
<circle cx="12" cy="19.5" r="1.4" fill="#34D399" opacity="0.75"/>`,

mail:`<defs><linearGradient id="ml-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0284C7"/></linearGradient></defs>
<rect x="2" y="5" width="20" height="14" rx="2" fill="#0C1A2E" stroke="url(#ml-a)" stroke-width="1.3"/>
<polyline points="2,5 12,13 22,5" fill="none" stroke="url(#ml-a)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,

recycle:`<defs><linearGradient id="rec-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4ADE80"/><stop offset="100%" stop-color="#15803D"/></linearGradient></defs>
<path d="M12 3 L16 10 L14 10 Q14.5 15 18 17 L20 14 L22 20 L16 20 Q14 22 12 22 Q10 22 8 20 L2 20 L4 14 L6 17 Q9.5 15 10 10 L8 10 Z" fill="url(#rec-a)" opacity="0.9"/>`,

savings:`<defs><radialGradient id="sav-a" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#EAB308"/></radialGradient></defs>
<circle cx="12" cy="12" r="9" fill="url(#sav-a)" opacity="0.2" stroke="url(#sav-a)" stroke-width="1.4"/>
<text x="12" y="10.5" text-anchor="middle" font-size="8" font-family="monospace" font-weight="bold" fill="#FDE047">$</text>
<path d="M8 16 Q10 12 12 14 Q14 16 16 12" fill="none" stroke="#4ADE80" stroke-width="1.8" stroke-linecap="round"/>
<polyline points="14,10 16,12 14,14" fill="none" stroke="#4ADE80" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`,

wrench:`<defs><linearGradient id="wr-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#94A3B8"/><stop offset="100%" stop-color="#475569"/></linearGradient></defs>
<path d="M20 4 A5 5 0 0 1 15.5 12 L5 21 A2.5 2.5 0 0 0 8.5 21 A2.5 2.5 0 0 0 11 18.5 L17 9 A5 5 0 0 1 20 4Z" fill="url(#wr-a)"/>
<circle cx="19.5" cy="6" r="1.5" fill="#CBD5E1" opacity="0.7"/>`,

leaf:`<defs><radialGradient id="lf-a" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="#86EFAC"/><stop offset="100%" stop-color="#16A34A"/></radialGradient></defs>
<path d="M5 21 C5 21 7 8 17 4 C24 2 24 11 18 15 C12 19 8 18 5 21Z" fill="url(#lf-a)"/>
<path d="M5 21 L13.5 13" stroke="#BBF7D0" stroke-width="1.4" stroke-linecap="round"/>`,

van:`<defs><linearGradient id="van-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0284C7"/></linearGradient><linearGradient id="van-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1E40AF"/><stop offset="100%" stop-color="#1D4ED8"/></linearGradient></defs>
<rect x="1" y="8" width="22" height="11" rx="2.5" fill="url(#van-a)"/>
<rect x="1" y="6" width="12" height="3" rx="1.5" fill="#0369A1" opacity="0.9"/>
<rect x="3" y="9" width="18" height="5" rx="0.8" fill="url(#van-b)"/>
<line x1="3" y1="11.5" x2="21" y2="11.5" stroke="#60A5FA" stroke-width="0.7" opacity="0.7"/>
<line x1="10" y1="9" x2="10" y2="14" stroke="#60A5FA" stroke-width="0.7" opacity="0.7"/>
<line x1="16" y1="9" x2="16" y2="14" stroke="#60A5FA" stroke-width="0.7" opacity="0.7"/>
<circle cx="6" cy="19" r="2.5" fill="#0C1A2E" stroke="#38BDF8" stroke-width="1.4"/>
<circle cx="18" cy="19" r="2.5" fill="#0C1A2E" stroke="#38BDF8" stroke-width="1.4"/>`,

tent:`<defs><linearGradient id="tnt-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4ADE80"/><stop offset="100%" stop-color="#15803D"/></linearGradient></defs>
<rect x="0" y="12" width="24" height="12" fill="#0C4A6E" opacity="0.3"/>
<polygon points="12,3 1,21 23,21" fill="url(#tnt-a)" opacity="0.9"/>
<polygon points="12,3 6,21 18,21" fill="#14532D"/>
<line x1="1" y1="21" x2="23" y2="21" stroke="#22C55E" stroke-width="1.4" stroke-linecap="round"/>
<circle cx="20" cy="6" r="2.5" fill="#FDE047" opacity="0.85"/>`,

torch:`<defs><radialGradient id="tch-a" cx="50%" cy="25%" r="70%"><stop offset="0%" stop-color="#FEF08A"/><stop offset="50%" stop-color="#F97316"/><stop offset="100%" stop-color="#DC2626" stop-opacity="0.4"/></radialGradient></defs>
<rect x="10" y="15" width="4" height="8" rx="1.5" fill="#78350F"/>
<rect x="9.5" y="13.5" width="5" height="2" rx="0.8" fill="#92400E"/>
<path d="M9 14 C9 8 11 4 12 3 C13 4 15 8 15 14 Z" fill="url(#tch-a)"/>
<circle cx="12" cy="9" r="2" fill="#FEF9C3" opacity="0.55"/>`,

microscope:`<defs><linearGradient id="mic-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#E879F9"/><stop offset="100%" stop-color="#A21CAF"/></linearGradient></defs>
<rect x="10" y="2" width="5" height="11" rx="1.5" fill="url(#mic-a)" opacity="0.9"/>
<circle cx="12.5" cy="5.5" r="2.5" fill="#F0ABFC" opacity="0.45"/>
<circle cx="12.5" cy="16" r="3.5" fill="none" stroke="url(#mic-a)" stroke-width="1.8"/>
<line x1="3" y1="22" x2="22" y2="22" stroke="#E879F9" stroke-width="1.8" stroke-linecap="round"/>
<line x1="12.5" y1="19.5" x2="12.5" y2="22" stroke="#E879F9" stroke-width="1.5" stroke-linecap="round"/>`,

settings:`<defs><linearGradient id="set-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#A78BFA"/><stop offset="100%" stop-color="#7C3AED"/></linearGradient></defs>
<circle cx="12" cy="12" r="3.5" fill="none" stroke="url(#set-a)" stroke-width="2"/>
<path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5.1 5.1l1.8 1.8M17.1 17.1l1.8 1.8M18.9 5.1l-1.8 1.8M6.9 17.1l-1.8 1.8" stroke="url(#set-a)" stroke-width="1.8" stroke-linecap="round"/>`,

calendar:`<defs><linearGradient id="cal-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FB923C"/><stop offset="100%" stop-color="#EA580C"/></linearGradient></defs>
<rect x="2" y="5" width="20" height="17" rx="2.5" fill="#1C0A00" stroke="#C2410C" stroke-width="1.2"/>
<rect x="2" y="5" width="20" height="6" rx="2.5" fill="url(#cal-a)"/>
<rect x="2" y="8" width="20" height="3" fill="#9A3412"/>
<line x1="7" y1="3" x2="7" y2="8" stroke="#FDE047" stroke-width="2" stroke-linecap="round"/>
<line x1="17" y1="3" x2="17" y2="8" stroke="#FDE047" stroke-width="2" stroke-linecap="round"/>
<g fill="#FB923C" opacity="0.8">
  <circle cx="7" cy="15" r="1.3"/><circle cx="12" cy="15" r="1.3"/><circle cx="17" cy="15" r="1.3"/>
  <circle cx="7" cy="19.5" r="1.3"/><circle cx="12" cy="19.5" r="1.3"/>
</g>`,

key:`<defs><linearGradient id="key-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#CA8A04"/></linearGradient></defs>
<circle cx="9" cy="9" r="5.5" fill="none" stroke="url(#key-a)" stroke-width="2"/>
<circle cx="9" cy="9" r="2" fill="#FDE047" opacity="0.3"/>
<line x1="13" y1="13" x2="22" y2="22" stroke="url(#key-a)" stroke-width="2.5" stroke-linecap="round"/>
<line x1="18" y1="18" x2="18" y2="21" stroke="#FDE047" stroke-width="1.8" stroke-linecap="round"/>
<line x1="20.5" y1="20" x2="20.5" y2="23" stroke="#FDE047" stroke-width="1.8" stroke-linecap="round"/>`,

clipboard:`<defs><linearGradient id="cb-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0284C7"/></linearGradient></defs>
<rect x="4" y="4" width="16" height="17" rx="2" fill="#0C1A2E" stroke="url(#cb-a)" stroke-width="1.2"/>
<rect x="8.5" y="2" width="7" height="5" rx="1.5" fill="url(#cb-a)"/>
<line x1="7" y1="12" x2="17" y2="12" stroke="#38BDF8" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
<line x1="7" y1="15.5" x2="17" y2="15.5" stroke="#38BDF8" stroke-width="1.4" stroke-linecap="round" opacity="0.5"/>
<line x1="7" y1="19" x2="13" y2="19" stroke="#38BDF8" stroke-width="1.4" stroke-linecap="round" opacity="0.4"/>`,

cookie:`<defs><radialGradient id="coo-a" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#FDE68A"/><stop offset="100%" stop-color="#D97706"/></radialGradient></defs>
<circle cx="12" cy="12" r="9" fill="url(#coo-a)"/>
<circle cx="8.5" cy="9" r="1.3" fill="#92400E"/>
<circle cx="15" cy="7.5" r="1.3" fill="#92400E"/>
<circle cx="10" cy="14.5" r="1.3" fill="#92400E"/>
<circle cx="16" cy="13.5" r="1.3" fill="#92400E"/>
<circle cx="13" cy="17.5" r="1.3" fill="#92400E"/>`,

user:`<defs><linearGradient id="usr-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#94A3B8"/><stop offset="100%" stop-color="#475569"/></linearGradient></defs>
<circle cx="12" cy="8" r="4.5" fill="url(#usr-a)"/>
<path d="M3.5 21 Q3.5 14 12 14 Q20.5 14 20.5 21" fill="url(#usr-a)" opacity="0.75"/>`,

child:`<defs><linearGradient id="chl-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#86EFAC"/><stop offset="100%" stop-color="#22C55E"/></linearGradient></defs>
<circle cx="12" cy="6" r="4" fill="url(#chl-a)"/>
<path d="M8.5 21v-5.5l-2.5-4.5h12l-2.5 4.5v5.5" fill="url(#chl-a)" opacity="0.8"/>`,

ban:`<defs><linearGradient id="ban-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F87171"/><stop offset="100%" stop-color="#DC2626"/></linearGradient></defs>
<circle cx="12" cy="12" r="9.5" fill="none" stroke="url(#ban-a)" stroke-width="2"/>
<line x1="5.5" y1="5.5" x2="18.5" y2="18.5" stroke="url(#ban-a)" stroke-width="2.2" stroke-linecap="round"/>`,

snowflake:`<defs><linearGradient id="snf-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#BAE6FD"/><stop offset="100%" stop-color="#0EA5E9"/></linearGradient></defs>
<g stroke="url(#snf-a)" stroke-width="1.8" stroke-linecap="round">
  <line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/>
  <line x1="5.5" y1="5.5" x2="18.5" y2="18.5"/><line x1="18.5" y1="5.5" x2="5.5" y2="18.5"/>
</g>
<circle cx="12" cy="12" r="2.8" fill="#BAE6FD"/>`,

wind:`<defs><linearGradient id="wnd-a" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#7DD3FC"/><stop offset="100%" stop-color="#0EA5E9"/></linearGradient></defs>
<path d="M3 8.5 Q10 8.5 12 6.5 A3.5 3.5 0 1 1 17 11" fill="none" stroke="url(#wnd-a)" stroke-width="2" stroke-linecap="round"/>
<path d="M3 13 Q16 13 18 11 A2.5 2.5 0 1 1 21 15" fill="none" stroke="#38BDF8" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
<path d="M3 17.5 Q13 17.5 15 19.5 A2.5 2.5 0 1 0 19 16" fill="none" stroke="#7DD3FC" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>`,

star:`<defs><linearGradient id="str-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>
<polygon points="12,2 15.1,8.9 22.5,9.3 17,14.1 18.8,21.5 12,17.7 5.2,21.5 7,14.1 1.5,9.3 8.9,8.9" fill="url(#str-a)"/>`,

trophy:`<defs><linearGradient id="trp-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#CA8A04"/></linearGradient></defs>
<path d="M7 3 L17 3 L17 13 Q17 19 12 21 Q7 19 7 13 Z" fill="url(#trp-a)"/>
<path d="M7 6 L4 6 A3 3 0 0 0 7 9" fill="none" stroke="#FDE047" stroke-width="1.8" stroke-linecap="round"/>
<path d="M17 6 L20 6 A3 3 0 0 1 17 9" fill="none" stroke="#FDE047" stroke-width="1.8" stroke-linecap="round"/>
<line x1="12" y1="21" x2="12" y2="23" stroke="#CA8A04" stroke-width="1.8" stroke-linecap="round"/>
<line x1="8.5" y1="23" x2="15.5" y2="23" stroke="#CA8A04" stroke-width="1.8" stroke-linecap="round"/>`,

edit:`<defs><linearGradient id="edt-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>
<path d="M17 3 A2.5 2.5 0 0 1 21 7 L9.5 18.5 L4 20 L5.5 14.5 Z" fill="url(#edt-a)" opacity="0.9"/>
<line x1="14.5" y1="5.5" x2="18.5" y2="9.5" stroke="#FEF9C3" stroke-width="0.9" opacity="0.5"/>`,

trendUp:`<defs><linearGradient id="tu-a" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#4ADE80"/><stop offset="100%" stop-color="#22C55E"/></linearGradient></defs>
<polyline points="2,22 9,15 14,19 22,7" fill="none" stroke="url(#tu-a)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
<polyline points="17,7 22,7 22,12" fill="none" stroke="#4ADE80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,

compass:`<defs><linearGradient id="cmp-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F87171"/><stop offset="100%" stop-color="#DC2626"/></linearGradient></defs>
<circle cx="12" cy="12" r="9.5" fill="none" stroke="#374151" stroke-width="1.4"/>
<polygon points="12,4 14,12 12,11 10,12" fill="url(#cmp-a)"/>
<polygon points="12,20 10,12 12,13 14,12" fill="#94A3B8"/>
<circle cx="12" cy="12" r="1.8" fill="#E5E7EB"/>`,

grid:`<defs><linearGradient id="grd-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#818CF8"/><stop offset="100%" stop-color="#6366F1"/></linearGradient></defs>
<g fill="url(#grd-a)" opacity="0.9">
  <rect x="2" y="2" width="9" height="9" rx="1.5"/>
  <rect x="13" y="2" width="9" height="9" rx="1.5"/>
  <rect x="2" y="13" width="9" height="9" rx="1.5"/>
  <rect x="13" y="13" width="9" height="9" rx="1.5"/>
</g>`,

updown:`<defs><linearGradient id="ud-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38BDF8"/><stop offset="50%" stop-color="#818CF8"/><stop offset="100%" stop-color="#A855F7"/></linearGradient></defs>
<line x1="12" y1="2" x2="12" y2="22" stroke="url(#ud-a)" stroke-width="1.8" stroke-linecap="round"/>
<polyline points="8,8 12,2 16,8" fill="none" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<polyline points="8,16 12,22 16,16" fill="none" stroke="#A855F7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,

info:`<defs><radialGradient id="inf-a" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0284C7"/></radialGradient></defs>
<circle cx="12" cy="12" r="9.5" fill="url(#inf-a)" opacity="0.15"/>
<circle cx="12" cy="12" r="9.5" fill="none" stroke="url(#inf-a)" stroke-width="1.8"/>
<line x1="12" y1="11" x2="12" y2="17" stroke="#38BDF8" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="12" cy="8" r="1.5" fill="#38BDF8"/>`,

shield:`<defs><linearGradient id="shld-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4ADE80"/><stop offset="100%" stop-color="#166534"/></linearGradient></defs>
<path d="M12 2 L21 6 L21 13 Q21 19 12 22 Q3 19 3 13 L3 6 Z" fill="url(#shld-a)" opacity="0.2"/>
<path d="M12 2 L21 6 L21 13 Q21 19 12 22 Q3 19 3 13 L3 6 Z" fill="none" stroke="url(#shld-a)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="8,12.5 11,15.5 16.5,10" fill="none" stroke="#4ADE80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,

flame:`<defs><radialGradient id="flm-a" cx="50%" cy="30%" r="70%"><stop offset="0%" stop-color="#FEF08A"/><stop offset="40%" stop-color="#F97316"/><stop offset="100%" stop-color="#DC2626" stop-opacity="0.5"/></radialGradient></defs>
<path d="M12 2 C8 6 7 10 9 14 C7 12 7 10 8 8 C5 11 5 17 9 20 C11 21.5 14 22 15 22 C18 22 20 19 20 16 C20 13 18 10 15 8 C16 11 15.5 13 14 14 C16 9 14 4 12 2Z" fill="url(#flm-a)"/>`,

map:`<defs><linearGradient id="map-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0284C7"/></linearGradient><linearGradient id="map-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F97316"/></linearGradient></defs>
<polygon points="1,5.5 8,3 16,6.5 23,4 23,18.5 16,21 8,17.5 1,20" fill="#0C1A2E" stroke="url(#map-a)" stroke-width="1.2" stroke-linejoin="round"/>
<line x1="8" y1="3" x2="8" y2="17.5" stroke="#38BDF8" stroke-width="0.8" opacity="0.5"/>
<line x1="16" y1="6.5" x2="16" y2="21" stroke="#38BDF8" stroke-width="0.8" opacity="0.5"/>
<path d="M15 10 Q15 14 12 14 Q9 14 9 10 A3 3 0 0 1 15 10Z" fill="url(#map-b)" opacity="0.9"/>
<circle cx="12" cy="10" r="1.2" fill="#0C1A2E"/>`,

medal:`<defs><radialGradient id="mdl-a" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#D97706"/></radialGradient></defs>
<circle cx="12" cy="16" r="7" fill="url(#mdl-a)" opacity="0.9"/>
<circle cx="12" cy="16" r="5" fill="none" stroke="#FEF9C3" stroke-width="0.8" opacity="0.5"/>
<text x="12" y="19.5" text-anchor="middle" font-size="7" font-family="monospace" font-weight="bold" fill="#92400E">1</text>
<line x1="9.5" y1="9" x2="7" y2="3" stroke="#F59E0B" stroke-width="1.8" stroke-linecap="round"/>
<line x1="14.5" y1="9" x2="17" y2="3" stroke="#F59E0B" stroke-width="1.8" stroke-linecap="round"/>`,

bubbles:`<defs><radialGradient id="bbl-a" cx="40%" cy="40%" r="60%"><stop offset="0%" stop-color="#7DD3FC"/><stop offset="100%" stop-color="#0284C7"/></radialGradient></defs>
<circle cx="10" cy="15" r="6" fill="url(#bbl-a)" opacity="0.75"/>
<circle cx="18.5" cy="10.5" r="4" fill="#38BDF8" opacity="0.55"/>
<circle cx="17" cy="20" r="2.5" fill="#BAE6FD" opacity="0.5"/>`,

windmill:`<defs><linearGradient id="wm-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7DD3FC"/><stop offset="100%" stop-color="#0284C7"/></linearGradient><linearGradient id="wm-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#64748B"/><stop offset="100%" stop-color="#475569"/></linearGradient></defs>
<rect x="11" y="14" width="2" height="9" rx="1" fill="url(#wm-b)"/>
<circle cx="12" cy="13" r="2" fill="url(#wm-a)"/>
<path d="M12 11 Q11 7 8 5 Q9 8 11 11Z" fill="url(#wm-a)" opacity="0.9"/>
<path d="M12 11 Q16 10 18 7 Q15 9 13 11Z" fill="url(#wm-a)" opacity="0.9"/>
<path d="M12 15 Q8 16 6 19 Q9 17 12 15Z" fill="url(#wm-a)" opacity="0.9"/>
<line x1="6" y1="23" x2="18" y2="23" stroke="#475569" stroke-width="1.5" stroke-linecap="round"/>`,

dollar:`<defs><radialGradient id="dl-a" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#EAB308"/></radialGradient></defs>
<circle cx="12" cy="12" r="10" fill="url(#dl-a)" opacity="0.18"/>
<circle cx="12" cy="12" r="10" fill="none" stroke="url(#dl-a)" stroke-width="1.5"/>
<line x1="12" y1="3" x2="12" y2="21" stroke="#EAB308" stroke-width="1.5" stroke-linecap="round"/>
<path d="M15.5 7.5 Q15.5 5.5 12 5.5 Q8.5 5.5 8.5 8.5 Q8.5 11 12 12 Q15.5 13 15.5 16 Q15.5 18.5 12 18.5 Q8.5 18.5 8.5 16.5" fill="none" stroke="#EAB308" stroke-width="2" stroke-linecap="round"/>`,

oilDrop:`<defs><linearGradient id="od-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#94A3B8"/><stop offset="100%" stop-color="#475569"/></linearGradient><linearGradient id="od-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7DD3FC"/><stop offset="70%" stop-color="#0EA5E9"/><stop offset="100%" stop-color="#0284C7"/></linearGradient></defs>
<path d="M12 3 C12 3 6 9 6 14 A6 6 0 0 0 18 14 C18 9 12 3 12 3Z" fill="url(#od-b)"/>
<path d="M9 15 Q9 12 12 10" fill="none" stroke="#BAE6FD" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>
<circle cx="9.5" cy="17" r="1" fill="#BAE6FD" opacity="0.45"/>`,

co2:`<defs><linearGradient id="co2-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4ADE80"/><stop offset="100%" stop-color="#16A34A"/></linearGradient></defs>
<circle cx="12" cy="12" r="10" fill="url(#co2-a)" opacity="0.15"/>
<circle cx="12" cy="12" r="10" fill="none" stroke="url(#co2-a)" stroke-width="1.5"/>
<text x="12" y="10" text-anchor="middle" font-size="5" font-family="monospace" font-weight="700" fill="#4ADE80">CO₂</text>
<path d="M7 15 Q9 11 12 13 Q15 15 17 11" fill="none" stroke="#4ADE80" stroke-width="2" stroke-linecap="round"/>
<polyline points="15,9 17,11 15,13" fill="none" stroke="#4ADE80" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,

runtime:`<defs><linearGradient id="rt-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F472B6"/><stop offset="100%" stop-color="#EC4899"/></linearGradient></defs>
<circle cx="12" cy="12" r="9.5" fill="none" stroke="#831843" stroke-width="1.4"/>
<path d="M12 5 A7 7 0 0 1 19 12" stroke="url(#rt-a)" stroke-width="3" stroke-linecap="round" fill="none"/>
<rect x="9" y="9" width="6" height="6" rx="1" fill="url(#rt-a)" opacity="0.8"/>
<line x1="12" y1="9" x2="12" y2="6.5" stroke="url(#rt-a)" stroke-width="1.8" stroke-linecap="round"/>
<line x1="14" y1="10" x2="15.5" y2="8.5" stroke="#F9A8D4" stroke-width="1.3" stroke-linecap="round"/>`,

generator:`<defs><linearGradient id="gen-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#94A3B8"/><stop offset="100%" stop-color="#475569"/></linearGradient><linearGradient id="gen-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>
<rect x="3" y="9" width="18" height="11" rx="2" fill="url(#gen-a)"/>
<rect x="5" y="11" width="5" height="7" rx="1" fill="#1E293B"/>
<circle cx="15" cy="14.5" r="3" fill="none" stroke="url(#gen-b)" stroke-width="1.5"/>
<circle cx="15" cy="14.5" r="1.2" fill="#FDE047"/>
<line x1="15" y1="11.5" x2="15" y2="9" stroke="url(#gen-b)" stroke-width="1.5" stroke-linecap="round"/>
<line x1="6" y1="9" x2="7" y2="6" stroke="#64748B" stroke-width="1.5" stroke-linecap="round"/>
<line x1="7" y1="6" x2="13" y2="6" stroke="#64748B" stroke-width="1.5" stroke-linecap="round"/>`,

sun:`<defs><radialGradient id="sun-a" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FEF08A"/><stop offset="50%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B"/></radialGradient></defs>
<circle cx="12" cy="12" r="4.5" fill="url(#sun-a)"/>
<g stroke="#FDE047" stroke-width="1.8" stroke-linecap="round" opacity="0.9">
  <line x1="12" y1="2"    x2="12" y2="4.5"/>
  <line x1="12" y1="19.5" x2="12" y2="22"/>
  <line x1="2"  y1="12"   x2="4.5" y2="12"/>
  <line x1="19.5" y1="12" x2="22" y2="12"/>
  <line x1="4.9" y1="4.9"   x2="6.7" y2="6.7"/>
  <line x1="17.3" y1="17.3" x2="19.1" y2="19.1"/>
  <line x1="19.1" y1="4.9"  x2="17.3" y2="6.7"/>
  <line x1="6.7"  y1="17.3" x2="4.9"  y2="19.1"/>
</g>`,

compass2:`<defs><linearGradient id="cmp-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#A78BFA"/><stop offset="100%" stop-color="#7C3AED"/></linearGradient></defs>
<circle cx="12" cy="12" r="9.5" fill="none" stroke="url(#cmp-a)" stroke-width="1.4"/>
<circle cx="12" cy="12" r="1.5" fill="#A78BFA"/>
<polygon points="12,4 14,12 12,10 10,12" fill="#EF4444" opacity="0.9"/>
<polygon points="12,20 14,12 12,14 10,12" fill="#A78BFA" opacity="0.7"/>
<line x1="4" y1="12" x2="6" y2="12" stroke="#A78BFA" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>
<line x1="18" y1="12" x2="20" y2="12" stroke="#A78BFA" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>`,

cable2:`<defs><linearGradient id="cbl2-a" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#FB923C"/><stop offset="100%" stop-color="#F97316"/></linearGradient></defs>
<path d="M4 8 Q4 4 8 4 L16 4 Q20 4 20 8 L20 10 Q20 12 18 12 L6 12 Q4 12 4 14 L4 16 Q4 20 8 20 L16 20" fill="none" stroke="url(#cbl2-a)" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="4" cy="8" r="2" fill="#FB923C"/>
<circle cx="16" cy="20" r="2" fill="#FB923C"/>`,

tileGrid:`<defs><linearGradient id="tg-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#818CF8"/><stop offset="100%" stop-color="#6366F1"/></linearGradient></defs>
<rect x="2" y="2" width="8" height="8" rx="1.5" fill="url(#tg-a)" opacity="0.9"/>
<rect x="14" y="2" width="8" height="8" rx="1.5" fill="url(#tg-a)" opacity="0.7"/>
<rect x="2" y="14" width="8" height="8" rx="1.5" fill="url(#tg-a)" opacity="0.7"/>
<rect x="14" y="14" width="8" height="8" rx="1.5" fill="url(#tg-a)" opacity="0.5"/>`,
};

/* ── Icon component: 24×24 viewBox, transparent background ── */
const Icon = ({id, size=24, color, className="", style={}}) => {
  const paths = ICON_DEFS[id];
  if(!paths) return <span style={{fontSize:size*0.8,lineHeight:1,...style}} className={className}>{id}</span>;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none"
      style={{display:"inline-block",flexShrink:0,verticalAlign:"middle",...style}}
      className={className} aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <g dangerouslySetInnerHTML={{__html:paths}}/>
    </svg>
  );
};

/* ── LogoMark: sun overlapping a solar panel — clean & bold ── */
const LogoMark = ({size=34}) => (
  <svg viewBox="0 0 200 200" width={size} height={size}
    style={{display:"block",flexShrink:0}} aria-label="Solar Calculator Pros">
    <defs>
      <radialGradient id="lm-bg" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#7c2d12"/>
        <stop offset="100%" stopColor="#1c0d00"/>
      </radialGradient>
      <radialGradient id="lm-sun" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fef08a"/>
        <stop offset="55%" stopColor="#fbbf24"/>
        <stop offset="100%" stopColor="#f97316"/>
      </radialGradient>
    </defs>
    <rect width="200" height="200" rx="44" fill="url(#lm-bg)"/>
    {/* outer glow ring — breathes */}
    <circle className="lm-glow" cx="100" cy="96" r="72" fill="#f97316" opacity="0.07"/>
    {/* primary rays — slow clockwise spin */}
    <g className="lm-rays-primary" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" opacity="0.65">
      <line x1="100" y1="14" x2="100" y2="26"/>
      <line x1="100" y1="166" x2="100" y2="178"/>
      <line x1="18" y1="96" x2="30" y2="96"/>
      <line x1="170" y1="96" x2="182" y2="96"/>
      <line x1="36" y1="32" x2="44" y2="44"/>
      <line x1="156" y1="148" x2="164" y2="160"/>
      <line x1="164" y1="32" x2="156" y2="44"/>
      <line x1="36" y1="160" x2="44" y2="148"/>
    </g>
    {/* secondary rays — slow counter-clockwise spin */}
    <g className="lm-rays-secondary" stroke="#fde047" strokeWidth="2" strokeLinecap="round" opacity="0.35">
      <line x1="100" y1="20" x2="100" y2="28"/>
      <line x1="156" y1="40" x2="150" y2="48"/>
      <line x1="172" y1="96" x2="164" y2="96"/>
      <line x1="156" y1="152" x2="150" y2="144"/>
      <line x1="44" y1="152" x2="50" y2="144"/>
      <line x1="28" y1="96" x2="36" y2="96"/>
      <line x1="44" y1="40" x2="50" y2="48"/>
    </g>
    {/* sun disc — gentle pulse */}
    <circle className="lm-sun" cx="100" cy="96" r="54" fill="url(#lm-sun)"/>
    {/* lightning bolt — periodic flash */}
    <polygon className="lm-bolt" points="110,42 78,96 101,96 90,150 122,90 99,90" fill="#1c0d00" opacity="0.82"/>
  </svg>
);


/* ══════════════════════════════════════════════════════════
   UI PRIMITIVES
══════════════════════════════════════════════════════════ */
const Btn = ({children,onClick,variant="primary",sm,disabled,full,style={}}) => {
  const base={display:"inline-flex",alignItems:"center",justifyContent:"center",gap:6,
    padding:sm?"6px 14px":"10px 24px",borderRadius:6,border:"none",
    cursor:disabled?"not-allowed":"pointer",fontSize:sm?12:14,fontWeight:600,
    fontFamily:"'Barlow',sans-serif",transition:"all .18s",opacity:disabled?.55:1,
    width:full?"100%":"auto",letterSpacing:".03em",
    minHeight:sm?32:44,boxSizing:"border-box",...style};
  const vs={primary:{background:C.amber,color:"#ffffff"},
    outline:{background:"transparent",color:C.amber,border:`1px solid ${C.amber}`},
    sky:{background:"transparent",color:C.sky,border:`1px solid ${C.sky}`},
    ghost:{background:C.cardAlt,color:C.mutedLight,border:`1px solid ${C.border}`},
    green:{background:"transparent",color:C.green,border:`1px solid ${C.green}`},
    red:{background:"transparent",color:C.red,border:`1px solid ${C.red}`}};
  return <button style={{...base,...vs[variant]}} onClick={onClick} disabled={disabled}>{children}</button>;
};

const Inp = (props) => (
  <input {...props} style={{width:"100%",background:C.card,border:`1px solid ${C.border}`,
    color:C.text,padding:"8px 12px",borderRadius:6,fontSize:14,minHeight:44,
    fontFamily:"'Barlow',sans-serif",transition:"border-color .2s",...props.style}}
    onFocus={e=>{e.target.style.borderColor=C.amber;props.onFocus?.(e);}}
    onBlur={e=>{e.target.style.borderColor=C.border;props.onBlur?.(e);}} />
);

const Sel = ({children,...props}) => (
  <select {...props} style={{width:"100%",background:C.card,border:`1px solid ${C.border}`,
    color:C.text,padding:"8px 12px",borderRadius:6,fontSize:14,minHeight:44,
    fontFamily:"'Barlow',sans-serif",cursor:"pointer",...props.style}}>{children}</select>
);

const Fld = ({label,hint,children}) => (
  <div style={{marginBottom:14}}>
    {label&&<div style={{fontSize:11,color:C.muted,marginBottom:5,fontWeight:600,textTransform:"uppercase",letterSpacing:".06em"}}>{label}</div>}
    {children}
    {hint&&<div style={{fontSize:11,color:C.muted,marginTop:4}}>{hint}</div>}
  </div>
);

const ResBox = ({label,value,unit,primary,color}) => (
  <div style={{background:primary?C.amberGlow:C.cardAlt,border:`1px solid ${primary?C.amber:C.border}`,
    borderRadius:8,padding:"12px 16px",marginBottom:8,boxSizing:"border-box"}}>
    <div style={{fontSize:10,color:C.muted,marginBottom:3,textTransform:"uppercase",letterSpacing:".07em"}}>{label}</div>
    <div style={{fontSize:primary?22:20,fontFamily:"'JetBrains Mono',monospace",color:color||(primary?C.amber:C.sky),fontWeight:500}}>
      {value}{unit&&<span style={{fontSize:12,fontFamily:"'Barlow',sans-serif",color:C.muted,marginLeft:6}}>{unit}</span>}
    </div>
  </div>
);

const CalcH3 = ({icon,title}) => (
  <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:22,fontWeight:700,color:C.amber,
    margin:"0 0 18px",display:"flex",alignItems:"center",gap:8}}>
    <Icon id={icon} size={22} color={C.amber}/> {title}
  </h3>
);

const PowerSaverBadge = () => (
  <span style={{display:"inline-flex",alignItems:"center",gap:3,background:`${C.sky}22`,
    border:`1px solid ${C.sky}66`,color:C.sky,fontSize:9,fontWeight:700,padding:"2px 6px",
    borderRadius:10,textTransform:"uppercase",letterSpacing:".06em",whiteSpace:"nowrap"}}>
    ⚡ Power Saver
  </span>
);

/* ─── Toast ──────────────────────────────────────────────── */
function Toast({msg,onDone}) {
  useEffect(()=>{const t=setTimeout(onDone,2800);return()=>clearTimeout(t);},[]);
  return <div className="toast">✓ {msg}</div>;
}

/* ─── Appliance Autocomplete ─────────────────────────────── */
function ApplianceInput({value,onChange,onSelect}) {
  const [open,setOpen]=useState(false);
  const [focused,setFocused]=useState(false);
  const wrapRef=useRef(null);
  const suggestions=value.trim().length>0?APPLIANCES_DB.filter(a=>a.name.toLowerCase().includes(value.toLowerCase())).slice(0,8):[];
  useEffect(()=>{const h=e=>{if(wrapRef.current&&!wrapRef.current.contains(e.target))setOpen(false);};document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);},[]);
  const cat2icon=c=>({Lighting:"💡",Refrigeration:"🧊",Computing:"💻",Entertainment:"📺",Cooling:"❄️",Heating:"🔥",Kitchen:"🍳",Laundry:"👕",Water:"💧",Security:"🔒",Transport:"🚗","RV/Cabin":"🚐"}[c]||"⚙️");
  return (
    <div ref={wrapRef} style={{position:"relative"}}>
      <input value={value} onChange={e=>{onChange(e.target.value);setOpen(true);}}
        onFocus={()=>{setFocused(true);setOpen(true);}} onBlur={()=>setFocused(false)}
        placeholder="e.g. Refrigerator, LED Bulb..."
        style={{width:"100%",background:C.card,border:`1px solid ${focused?C.amber:C.border}`,
          color:C.text,padding:"8px 12px",borderRadius:6,fontSize:14,fontFamily:"'Barlow',sans-serif"}}/>
      {open&&suggestions.length>0&&(
        <div style={{position:"absolute",top:"calc(100% + 2px)",left:0,right:0,zIndex:200,
          background:C.card,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden",boxShadow:"0 8px 32px rgba(0,0,0,0.25)"}}>
          {suggestions.map((a,i)=>(
            <div key={i} className="suggest-item" onMouseDown={()=>{onSelect(a);setOpen(false);}}
              style={{display:"flex",alignItems:"center",justifyContent:"space-between",
                padding:"8px 12px",cursor:"pointer",borderBottom:i<suggestions.length-1?`1px solid ${C.border}33`:"none"}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontSize:12}}>{cat2icon(a.category)}</span>
                <span style={{fontSize:13,color:C.text}}>{a.name}</span>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                {a.energySaver&&<PowerSaverBadge/>}
                <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:C.amber}}>{a.power}W</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Shared Data Banner ─────────────────────────────────── */
function SharedDataBanner({items,onApply}) {
  if(!items||items.length===0)return null;
  return (
    <div style={{background:`${C.green}11`,border:`1px solid ${C.green}44`,borderRadius:8,
      padding:"10px 14px",marginBottom:14,display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
      <div style={{fontSize:13,color:C.mutedLight}}>
        🔗 <strong style={{color:C.green}}>Available from previous calculator:</strong>{" "}
        {items.map(i=><span key={i.label} style={{color:C.text}}>{i.label}: <strong style={{color:C.sky,fontFamily:"'JetBrains Mono'"}}>{i.value}{i.unit}</strong>{" "}</span>)}
      </div>
      <Btn onClick={onApply} variant="green" sm>↓ Use These Values</Btn>
    </div>
  );
}

/* ─── Save to Project Modal ──────────────────────────────── */
function SaveToProjectModal({projects,onSave,onClose,calcId,calcTitle,result}) {
  const [selected,setSelected]=useState(null);
  const [newName,setNewName]=useState("");
  const [creating,setCreating]=useState(projects.length===0);
  const canCreate=projects.length<3;

  const handleSave=()=>{
    if(creating){
      if(!newName.trim())return;
      onSave({type:"new",name:newName.trim(),calcId,calcTitle,result});
    } else if(selected!==null){
      onSave({type:"existing",projectId:selected,calcId,calcTitle,result});
    }
  };

  return (
    <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:24,width:"100%",maxWidth:420}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <h3 style={{margin:0,fontFamily:"'Barlow Condensed',sans-serif",fontSize:20,fontWeight:700,color:C.amber}}>
            💾 Save to Project
          </h3>
          <button onClick={onClose} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:18}}>×</button>
        </div>
        <div style={{fontSize:13,color:C.mutedLight,marginBottom:16}}>
          Saving: <strong style={{color:C.text}}>{calcTitle}</strong>
        </div>

        {!creating&&projects.length>0&&(
          <>
            <div style={{fontSize:11,color:C.muted,marginBottom:8,fontWeight:600,textTransform:"uppercase"}}>Select Project</div>
            {projects.map(p=>(
              <div key={p.id} onClick={()=>setSelected(p.id)}
                style={{padding:"10px 14px",borderRadius:8,marginBottom:6,cursor:"pointer",
                  border:`1px solid ${selected===p.id?C.amber:C.border}`,
                  background:selected===p.id?C.amberGlow:C.cardAlt}}>
                <div style={{color:C.text,fontWeight:600,fontSize:14}}>{p.name}</div>
                <div style={{color:C.muted,fontSize:12}}>{p.cards.length} saved result{p.cards.length!==1?"s":""}</div>
              </div>
            ))}
            {canCreate&&<button onClick={()=>setCreating(true)} style={{background:"none",border:"none",color:C.sky,cursor:"pointer",fontSize:13,padding:"4px 0",marginTop:4}}>+ Create New Project</button>}
          </>
        )}

        {creating&&(
          <Fld label="New Project Name">
            <Inp value={newName} onChange={e=>setNewName(e.target.value)} placeholder="e.g. My Home Solar System"
              onKeyDown={e=>e.key==="Enter"&&handleSave()} />
          </Fld>
        )}
        {!canCreate&&!creating&&<div style={{fontSize:12,color:C.muted,marginBottom:8}}>3 projects active — delete one to free a slot, or upgrade to Pro for unlimited projects.</div>}

        <div style={{display:"flex",gap:8,marginTop:16}}>
          <Btn onClick={handleSave} full disabled={creating?!newName.trim():selected===null}>Save Result</Btn>
          <Btn onClick={onClose} variant="ghost">Cancel</Btn>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   CALCULATOR COMPONENTS
══════════════════════════════════════════════════════════ */

function CalcWrapper({children,calcId,result,projects,onSaveToProject}) {
  const [saveModal,setSaveModal]=useState(false);
  const [overrideConfirm,setOverrideConfirm]=useState(false);
  const {journeyMode,journeyProject,onJourneySave}=useContext(JourneyCtx);
  const meta=ALL_CALCS.find(c=>c.id===calcId);

  // Has this calculator already been saved to the current journey project?
  const alreadySaved=journeyMode&&!!journeyProject?.cards.some(c=>c.calcId===calcId);

  // Dismiss any stale override prompt whenever the user re-runs the calculator
  useEffect(()=>{ setOverrideConfirm(false); },[result]);

  const handleJourneyClick=()=>{
    if(alreadySaved){
      // Revisiting an already-saved step: require explicit confirmation before overriding
      setOverrideConfirm(true);
    } else {
      // First time saving this calculator in this journey session: save immediately
      onJourneySave({calcId,calcTitle:meta?.title||calcId,result});
    }
  };

  const confirmOverride=()=>{
    onJourneySave({calcId,calcTitle:meta?.title||calcId,result});
    setOverrideConfirm(false);
  };

  return (
    <div>
      {children}

      {/* Override confirmation — shown only when revisiting an already-saved step */}
      {overrideConfirm&&(
        <div style={{marginTop:14,background:`${C.amber}15`,border:`1px solid ${C.amber}55`,borderRadius:8,padding:"14px 16px"}}>
          <div style={{fontSize:13,color:C.text,marginBottom:10,lineHeight:1.65}}>
            ⚠️ <strong style={{color:C.amber}}>{meta?.title}</strong> is already saved in this journey.
            Saving again will replace the existing entry — one entry per calculator per journey session.
          </div>
          <div style={{display:"flex",gap:8}}>
            <Btn onClick={confirmOverride} variant="outline" sm>Yes, Replace Entry</Btn>
            <Btn onClick={()=>setOverrideConfirm(false)} variant="ghost" sm>Keep Existing</Btn>
          </div>
        </div>
      )}

      {result&&!overrideConfirm&&(
        <div style={{marginTop:16,display:"flex",justifyContent:"flex-end",gap:8,flexWrap:"wrap"}}>
          {journeyMode?(
            // In journey mode: always use journey save flow regardless of whether project exists yet
            <Btn onClick={handleJourneyClick}
              variant={alreadySaved?"sky":"green"} sm>
              {alreadySaved?"↩ Saved — Replace Entry?":"💾 Save to Journey"}
            </Btn>
          ):(
            // Normal mode: use the project picker modal
            <Btn onClick={()=>setSaveModal(true)} variant="green" sm>💾 Save to Project</Btn>
          )}
        </div>
      )}

      {saveModal&&(
        <SaveToProjectModal projects={projects} calcId={calcId} calcTitle={meta?.title||calcId}
          result={result} onSave={(data)=>{onSaveToProject(data);setSaveModal(false);}}
          onClose={()=>setSaveModal(false)} />
      )}
    </div>
  );
}

/* ─── Total Load Calculator ──────────────────────────────── */
function TotalLoadCalc({projects,onSaveToProject,onSharedOutput}) {
  const [name,setName]=useState("");const [power,setPower]=useState("");const [qty,setQty]=useState(1);
  const [hours,setHours]=useState(4);const [isES,setIsES]=useState(false);
  const [appliances,setAppliances]=useState([
    {name:"LED Bulb",power:9,qty:8,hours:6,energySaver:true},
    {name:"Laptop",power:45,qty:1,hours:8,energySaver:true},
    {name:"Refrigerator (Standard)",power:200,qty:1,hours:8,energySaver:false},
  ]);
  const [results,setResults]=useState(null);

  const add=()=>{
    if(!name.trim()||!power)return;
    setAppliances(a=>[...a,{name,power:+power,qty:+qty,hours:+hours,energySaver:isES}]);
    setName("");setPower("");setQty(1);setHours(4);setIsES(false);
  };
  const calc=()=>{
    let wh=0,peak=0;
    appliances.forEach(a=>{wh+=a.power*a.qty*a.hours;peak+=a.power*a.qty;});
    const r={wh:Math.round(wh),peak:Math.round(peak),kwh:(wh/1000).toFixed(3),
      details:{type:'table',title:'Appliance Load List',
        cols:['Appliance','W','Qty','Hrs/Day','Wh/Day'],
        rows:appliances.map(a=>[`${a.name}${a.energySaver?' ⚡':''}`,a.power,a.qty,a.hours,Math.round(a.power*a.qty*a.hours)])}};
    setResults(r);
    onSharedOutput("load",{dailyWh:Math.round(wh),peakW:Math.round(peak)});
  };

  return (
    <CalcWrapper calcId="load" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="zap" title="Total Load Calculator"/>
      <div style={{background:C.cardAlt,border:`1px solid ${C.border}`,borderRadius:8,padding:16,marginBottom:14}}>
        <div style={{fontSize:11,color:C.muted,marginBottom:10,fontWeight:600,textTransform:"uppercase"}}>Add Appliance</div>
        <div className="rg4f" style={{display:"grid",gridTemplateColumns:"2fr 1fr 80px 80px",gap:8,alignItems:"end",marginBottom:10}}>
          <Fld label="Appliance (type to search)"><ApplianceInput value={name} onChange={v=>{setName(v);setIsES(false);}} onSelect={a=>{setName(a.name);setPower(a.power);setIsES(a.energySaver);}}/></Fld>
          <Fld label="Power (W)"><Inp type="number" value={power} min={0} onChange={e=>setPower(e.target.value)} placeholder="Watts"/></Fld>
          <Fld label="Qty"><Inp type="number" value={qty} min={1} max={100} onChange={e=>setQty(e.target.value)}/></Fld>
          <Fld label="Hrs/Day"><Inp type="number" value={hours} min={0} max={24} step="0.5" onChange={e=>setHours(e.target.value)}/></Fld>
        </div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10}}>
          <label style={{display:"flex",alignItems:"center",gap:6,cursor:"pointer",fontSize:13,color:C.mutedLight}}>
            <input type="checkbox" checked={isES} onChange={e=>setIsES(e.target.checked)} style={{accentColor:C.sky,width:14,height:14}}/>
            Mark as energy-efficient
          </label>
          <Btn onClick={add} sm disabled={!name.trim()||!power}>+ Add Appliance</Btn>
        </div>
      </div>
      {appliances.length>0&&(
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden",marginBottom:14}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
            <thead><tr style={{borderBottom:`1px solid ${C.border}`}}>
              {["Appliance","W","Qty","Hrs","Wh/Day",""].map(h=>(
                <th key={h} style={{padding:"8px 10px",textAlign:"left",color:C.muted,fontWeight:600,fontSize:10,textTransform:"uppercase"}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>{appliances.map((a,i)=>(
              <tr key={i} style={{borderBottom:`1px solid ${C.border}22`}}>
                <td style={{padding:"8px 10px"}}><div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
                  <span style={{color:C.text}}>{a.name}</span>{a.energySaver&&<PowerSaverBadge/>}
                </div></td>
                <td style={{padding:"8px 10px",color:C.mutedLight,fontFamily:"'JetBrains Mono'",fontSize:12}}>{a.power}</td>
                <td style={{padding:"8px 10px",color:C.mutedLight}}>{a.qty}</td>
                <td style={{padding:"8px 10px",color:C.mutedLight}}>{a.hours}</td>
                <td style={{padding:"8px 10px",color:C.sky,fontFamily:"'JetBrains Mono'",fontSize:12,fontWeight:500}}>{(a.power*a.qty*a.hours).toLocaleString()}</td>
                <td style={{padding:"8px 6px"}}><button onClick={()=>setAppliances(ap=>ap.filter((_,j)=>j!==i))} style={{background:"none",border:"none",color:C.red,cursor:"pointer",fontSize:16}}>×</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <Btn onClick={calc} full>⚡ Calculate Total Load & Peak Power</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
            <ResBox label="Daily Energy Consumption" value={results.wh.toLocaleString()} unit="Wh/day" primary/>
            <ResBox label="Daily Energy (kWh)" value={results.kwh} unit="kWh/day"/>
            <ResBox label="Estimated Peak Power" value={results.peak.toLocaleString()} unit="W"/>
          </div>
          <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"10px 14px",marginTop:6,fontSize:12,color:C.mutedLight,lineHeight:1.6}}>
            💡 Peak power assumes all appliances run simultaneously. Actual peak is typically 40–70% of this. Use full value for conservative inverter sizing.
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── Battery Bank Sizer ─────────────────────────────────── */
function BatteryBankCalc({projects,onSaveToProject,sharedOutputs,onSharedOutput}) {
  const [wh,setWh]=useState(3000);const [days,setDays]=useState(2);
  const [volt,setVolt]=useState(24);const [type,setType]=useState("lithium");const [dod,setDod]=useState(85);
  const [results,setResults]=useState(null);
  const shared=SHARED_MAP.battery?.filter(m=>sharedOutputs[m.fromCalc]?.[m.srcKey]!=null).map(m=>({...m,value:sharedOutputs[m.fromCalc][m.srcKey]}));
  const applyShared=()=>{shared.forEach(m=>{if(m.myKey==="wh")setWh(m.value);});};
  const calc=()=>{
    const dd=dod/100;const ah=(wh*days)/(volt*dd);const kwh=(ah*volt/1000).toFixed(2);
    const std=[50,100,150,200,250,300,400,500,600,800,1000];
    const rec=std.find(s=>s>=ah)??Math.ceil(ah/100)*100;
    const r={ah:ah.toFixed(1),kwh,rec,totalWh:Math.round(wh*days),
      details:{type:'params',rows:[
        ['Daily Energy',`${Number(wh).toLocaleString()} Wh`],
        ['Autonomy',`${days} days`],
        ['System Voltage',`${volt}V`],
        ['Battery Chemistry',type==='lithium'?'Lithium (LiFePO4)':'Lead Acid (AGM/Gel)'],
        ['Depth of Discharge',`${dod}%`],
      ]}};
    setResults(r);onSharedOutput("battery",{battAh:+ah.toFixed(1),battKwh:+kwh});
  };
  return (
    <CalcWrapper calcId="battery" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="battery" title="Battery Bank Sizer"/>
      <SharedDataBanner items={shared.map(m=>({label:m.label,value:m.value,unit:m.unit}))} onApply={applyShared}/>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Fld label="Daily Energy (Wh)" hint="From Total Load Calculator"><Inp type="number" value={wh} onChange={e=>setWh(e.target.value)}/></Fld>
        <Fld label="Autonomy (Days without sun)"><Inp type="number" value={days} min={1} max={14} onChange={e=>setDays(e.target.value)}/></Fld>
        <Fld label="Battery Bank Voltage"><Sel value={volt} onChange={e=>setVolt(+e.target.value)}>{[12,24,36,48].map(v=><option key={v} value={v}>{v}V</option>)}</Sel></Fld>
        <Fld label="Battery Chemistry"><Sel value={type} onChange={e=>{setType(e.target.value);setDod(e.target.value==="lithium"?85:50);}}>
          <option value="lithium">Lithium (LiFePO4) — DoD up to 80–90%</option>
          <option value="lead">Lead Acid (AGM/Gel) — DoD ~50%</option>
        </Sel></Fld>
        <Fld label={`Depth of Discharge: ${dod}%`} hint="Lithium ≤ 80–90% | Lead Acid ≤ 50%">
          <Inp type="range" min={10} max={100} step={5} value={dod} onChange={e=>setDod(+e.target.value)} style={{padding:0,height:20,accentColor:C.amber}}/>
        </Fld>
      </div>
      <Btn onClick={calc} full>🔋 Calculate Battery Size</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:10,fontSize:12,color:C.mutedLight}}>
            {results.totalWh.toLocaleString()} Wh ÷ ({volt}V × {dod}%) = <strong style={{color:C.amber}}>{results.ah} Ah</strong>
          </div>
          <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
            <ResBox label="Required Capacity" value={results.ah} unit="Ah" primary/>
            <ResBox label="Total Energy Storage" value={results.kwh} unit="kWh"/>
            <ResBox label="Recommended Bank ≥" value={results.rec} unit="Ah"/>
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── Solar Panels Needed ────────────────────────────────── */
function SolarPanelsCalc({projects,onSaveToProject,sharedOutputs,onSharedOutput}) {
  const [wh,setWh]=useState(3000);
  const [panelW,setPanelW]=useState(400);
  const [sun,setSun]=useState(5);
  const eff=85; // Fixed at industry-standard 85% (wiring, inverter, temp, soiling)
  const [includeBatt,setIncludeBatt]=useState(false);
  const [battKwh,setBattKwh]=useState(5);
  const [battUnit,setBattUnit]=useState("kwh");   // "kwh" | "ah"
  const [battAhVal,setBattAhVal]=useState(200);   // Ah input value
  const [battVolt,setBattVolt]=useState(24);       // system voltage for Ah→kWh
  const [ctrlType,setCtrlType]=useState("mppt");
  const [results,setResults]=useState(null);

  // Derive battKwh from whichever unit mode is active
  const resolvedBattKwh = battUnit==="ah"
    ? (battAhVal * battVolt) / 1000
    : battKwh;

  const shared=SHARED_MAP.panels?.filter(m=>sharedOutputs[m.fromCalc]?.[m.srcKey]!=null).map(m=>({...m,value:sharedOutputs[m.fromCalc][m.srcKey]}));
  const applyShared=()=>{shared.forEach(m=>{if(m.myKey==="wh")setWh(m.value);if(m.myKey==="battKwh"){setBattKwh(m.value);setIncludeBatt(true);}});};

  const calc=()=>{
    const sysEff=eff/100;
    const ctrlEff=ctrlType==="mppt"?0.95:0.75;

    // ── Load panels ──
    const rawLoad=wh/(panelW*sun*sysEff);
    const loadPanels=Math.ceil(rawLoad);

    // ── Battery panels (optional) ──
    // Sized so the battery can fully charge within one day's PSH window
    // Formula: battPanels = ceil(battWh ÷ (panelW × PSH × ctrlEff))
    let battPanels=0, rawBatt=0, chargeTime=null;
    if(includeBatt&&resolvedBattKwh>0){
      rawBatt=(resolvedBattKwh*1000)/(panelW*sun*ctrlEff);
      battPanels=Math.ceil(rawBatt);

      // ── Charge time from the combined array ──
      // With totalPanels × panelW generating power, effective charging wattage
      // is array × ctrlEff. Time to charge = battWh ÷ effectiveW (in PSH units)
      const totalForCharge=(loadPanels+battPanels)*panelW;
      const effectiveW=totalForCharge*ctrlEff;
      const hrs=(resolvedBattKwh*1000)/effectiveW;
      const calDays=Math.ceil(hrs/sun);
      chargeTime={
        effectiveW:Math.round(effectiveW),
        hrs:hrs.toFixed(2),
        calDays,
        ctrlEff:(ctrlEff*100).toFixed(0),
        ctrlType,
        rawBatt:rawBatt.toFixed(2),
        battPanels,
      };
    }

    const total=loadPanels+battPanels;
    const arrayW=total*panelW;
    const dailyKwh=(arrayW*sun*sysEff/1000).toFixed(2);

    const r={
      loadPanels, battPanels, total, totalW:arrayW, dailyKwh,
      rawLoad:rawLoad.toFixed(2), numPanels:total, panelW:+panelW, arrayW, chargeTime,
      details:{type:'params',rows:[
        ['Daily Energy Need',`${Number(wh).toLocaleString()} Wh`],
        ['Panel Wattage',`${panelW}W`],
        ['Peak Sun Hours',`${sun} hrs/day`],
        ['System Efficiency',`${eff}%`],
        ['Load Panels',`${loadPanels} panels`],
        ...(includeBatt&&battKwh>0?[
          ['Battery to Charge',`${resolvedBattKwh.toFixed(2)} kWh (${(resolvedBattKwh*1000).toLocaleString()} Wh)`],
          ['Controller Type',`${ctrlType.toUpperCase()} (${(ctrlEff*100).toFixed(0)}% eff.)`],
          ['Battery Panels',`${battPanels} panels`],
          ['Total Panels',`${total} panels (${loadPanels} load + ${battPanels} battery)`],
          ['Est. Charge Time',`${chargeTime?.hrs} PSH (${chargeTime?.calDays} calendar day${chargeTime?.calDays!==1?'s':''})`],
        ]:[
          ['Total Panels',`${total} panels`],
        ]),
      ]},
    };
    setResults(r);
    onSharedOutput("panels",{numPanels:total,panelW:+panelW,arrayW,dailyKwh:+dailyKwh});
  };

  const showBattSection=includeBatt&&battKwh>0;

  return (
    <CalcWrapper calcId="panels" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="panel" title="Solar Panels Needed"/>
      <SharedDataBanner items={shared.map(m=>({label:m.label,value:m.value,unit:m.unit}))} onApply={applyShared}/>


      {/* ── Section 1: Load inputs ── */}
      <div style={{fontSize:11,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:".06em",marginBottom:8}}>① Load Sizing</div>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:8}}>
        <Fld label="Daily Energy Need (Wh)" hint="From Total Load Calculator"><Inp type="number" value={wh} min={1} onChange={e=>setWh(e.target.value)}/></Fld>
        <Fld label="Panel Wattage (W STC)"><Inp type="number" value={panelW} min={10} onChange={e=>setPanelW(e.target.value)}/></Fld>
        <Fld label="Peak Sun Hours / Day" hint="Use Sunlight Hours Analyzer for your location"><Inp type="number" value={sun} step="0.5" min={0.5} max={12} onChange={e=>setSun(e.target.value)}/></Fld>
        <div style={{display:"flex",flexDirection:"column",justifyContent:"flex-end"}}>
          <div style={{background:`${C.amber}11`,border:`1px solid ${C.amber}33`,borderRadius:6,padding:"8px 10px",fontSize:11,color:C.mutedLight,lineHeight:1.6}}>
            System efficiency fixed at <strong style={{color:C.amber}}>85%</strong> — industry standard accounting for wiring losses, inverter conversion, temperature derating, and soiling.
          </div>
        </div>
      </div>

      {/* ── Section 2: Battery charging (optional toggle) ── */}
      <div style={{border:`1px solid ${includeBatt?C.sky:C.border}`,borderRadius:8,padding:14,marginBottom:14,background:includeBatt?`${C.sky}08`:"transparent",transition:"all .2s"}}>
        <label style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer",marginBottom:includeBatt?14:0}}>
          <input type="checkbox" checked={includeBatt} onChange={e=>setIncludeBatt(e.target.checked)}
            style={{accentColor:C.sky,width:16,height:16}}/>
          <div>
            <div style={{fontSize:13,fontWeight:600,color:includeBatt?C.sky:C.mutedLight}}>② Include Battery Charging</div>
            <div style={{fontSize:11,color:C.muted}}>Size extra panels to fully charge a battery bank within one day, and estimate charge time</div>
          </div>
        </label>
        {includeBatt&&(
          <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Fld label="Battery Capacity to Charge" hint="Full bank capacity, not partial charge">
              {/* Unit toggle */}
              <div style={{display:"flex",gap:4,marginBottom:6}}>
                {["kwh","ah"].map(u=>(
                  <button key={u} onClick={()=>setBattUnit(u)}
                    style={{padding:"3px 10px",borderRadius:4,border:`1px solid ${battUnit===u?C.sky:C.border}`,
                      background:battUnit===u?`${C.sky}18`:"transparent",
                      color:battUnit===u?C.sky:C.muted,fontSize:11,fontWeight:700,
                      fontFamily:"'Barlow',sans-serif",cursor:"pointer",textTransform:"uppercase"}}>
                    {u==="kwh"?"kWh":"Ah"}
                  </button>
                ))}
              </div>
              {battUnit==="kwh"?(
                <Inp type="number" value={battKwh} step="0.1" min={0.1}
                  onChange={e=>setBattKwh(+e.target.value)} placeholder="e.g. 5"/>
              ):(
                <div style={{display:"flex",gap:6}}>
                  <Inp type="number" value={battAhVal} step="10" min={1}
                    onChange={e=>setBattAhVal(+e.target.value)} placeholder="e.g. 200"
                    style={{flex:1}}/>
                  <Sel value={battVolt} onChange={e=>setBattVolt(+e.target.value)}
                    style={{width:70,flexShrink:0}}>
                    {[12,24,36,48].map(v=><option key={v} value={v}>{v}V</option>)}
                  </Sel>
                </div>
              )}
              {battUnit==="ah"&&<div style={{fontSize:11,color:C.sky,marginTop:4}}>
                = {resolvedBattKwh.toFixed(2)} kWh ({battAhVal}Ah × {battVolt}V)
              </div>}
            </Fld>
            <Fld label="Charge Controller Type" hint="MPPT recovers 25–30% more energy than PWM">
              <Sel value={ctrlType} onChange={e=>setCtrlType(e.target.value)}>
                <option value="mppt">MPPT (~95% overall efficiency)</option>
                <option value="pwm">PWM (~75% overall efficiency)</option>
              </Sel>
            </Fld>
          </div>
        )}
      </div>

      <Btn onClick={calc} full>🪟 Calculate Panels &amp; Charge Time</Btn>

      {results&&(
        <div style={{marginTop:16,display:"flex",flexDirection:"column",gap:10}}>

          {/* ── Panel count formula trace ── */}
          <div style={{background:`${C.sky}0d`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",fontSize:12,color:C.mutedLight,lineHeight:1.7}}>
            <div>Load: {wh.toLocaleString()} ÷ ({panelW} × {sun} × {eff}%) = {results.rawLoad} → <strong style={{color:C.amber}}>{results.loadPanels} panel{results.loadPanels!==1?"s":""}</strong></div>
            {results.chargeTime&&(
              <div>Battery: {(resolvedBattKwh*1000).toLocaleString()} ÷ ({panelW} × {sun} × {results.chargeTime.ctrlEff}%) = {results.chargeTime.rawBatt} → <strong style={{color:C.sky}}>{results.chargeTime.battPanels} panel{results.chargeTime.battPanels!==1?"s":""}</strong></div>
            )}
          </div>

          {/* ── Summary boxes ── */}
          <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
            <ResBox label="Total Panels Needed" value={results.total} unit="panels" primary/>
            <ResBox label="Array Peak Power" value={results.totalW.toLocaleString()} unit="Wp"/>
            <ResBox label="Est. Daily Generation" value={results.dailyKwh} unit="kWh/day"/>
          </div>

          {/* ── Panel breakdown pill ── */}
          {results.battPanels>0&&(
            <div style={{background:C.amberGlow,border:`1px solid ${C.amber}44`,borderRadius:6,padding:"10px 14px",fontSize:13,color:C.mutedLight}}>
              <strong style={{color:C.amber}}>{results.total} panels total</strong>
              {" = "}
              <strong style={{color:C.text}}>{results.loadPanels}</strong> for load
              {" + "}
              <strong style={{color:C.sky}}>{results.battPanels}</strong> for battery charging
            </div>
          )}

          {/* ── Charge time section ── */}
          {results.chargeTime&&(
            <div style={{background:`${C.sky}0d`,border:`1px solid ${C.sky}44`,borderRadius:8,padding:14}}>
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:10}}>
                <span>⏱️</span>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:15,fontWeight:700,color:C.sky,textTransform:"uppercase",letterSpacing:".04em"}}>Estimated Charge Time</div>
              </div>
              <div style={{background:`${C.sky}08`,border:`1px solid ${C.sky}22`,borderRadius:6,padding:"8px 12px",marginBottom:10,fontSize:12,color:C.mutedLight,lineHeight:1.65}}>
                {results.totalW.toLocaleString()}W array × {results.chargeTime.ctrlEff}% ({results.chargeTime.ctrlType.toUpperCase()})
                = <strong style={{color:C.sky}}>{results.chargeTime.effectiveW.toLocaleString()}W effective</strong>
                &nbsp;→ {(battKwh*1000).toLocaleString()} Wh ÷ {results.chargeTime.effectiveW.toLocaleString()}W
                = <strong style={{color:C.amber}}>{results.chargeTime.hrs} peak sun hrs</strong>
              </div>
              <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
                <ResBox label="Effective Charging Power" value={results.chargeTime.effectiveW.toLocaleString()} unit="W"/>
                <ResBox label="PSH to Full Charge" value={results.chargeTime.hrs} unit="hrs" primary/>
                <ResBox label="Calendar Days" value={results.chargeTime.calDays} unit={results.chargeTime.calDays===1?"day":"days"}/>
              </div>
              {Number(results.chargeTime.hrs)<=Number(sun)?(
                <div style={{background:`${C.green}15`,border:`1px solid ${C.green}44`,borderRadius:6,padding:"8px 12px",marginTop:8,fontSize:12,color:C.green}}>
                  ✅ Battery will fully recharge within one day's available sun ({sun} PSH). Panel sizing is correct.
                </div>
              ):(
                <div style={{background:`${C.amber}15`,border:`1px solid ${C.amber}44`,borderRadius:6,padding:"8px 12px",marginTop:8,fontSize:12,color:C.amber}}>
                  ⚠️ Charge time ({results.chargeTime.hrs} hrs) exceeds daily PSH ({sun} hrs). This should not occur with correct sizing — check that battery kWh and PSH values are accurate.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── Charge Controller Sizer ────────────────────────────── */
function ChargeControllerCalc({projects,onSaveToProject,sharedOutputs,onSharedOutput}) {
  const [n,setN]=useState(6);const [pw,setPw]=useState(400);const [volt,setVolt]=useState(24);const [results,setResults]=useState(null);
  const shared=SHARED_MAP.ctrl?.filter(m=>sharedOutputs[m.fromCalc]?.[m.srcKey]!=null).map(m=>({...m,value:sharedOutputs[m.fromCalc][m.srcKey]}));
  const applyShared=()=>{shared.forEach(m=>{if(m.myKey==="n")setN(m.value);if(m.myKey==="pw")setPw(m.value);});};
  const calc=()=>{
    const isc=(n*pw)/volt;const wm=isc*1.25;
    const std=[10,20,30,40,60,80,100,150,200];
    const rec=std.find(s=>s>=wm)??Math.ceil(wm/10)*10;
    const r={isc:isc.toFixed(1),withMargin:wm.toFixed(1),rec,totalW:n*pw,
      details:{type:'params',rows:[
        ['Number of Panels',`${n}`],
        ['Panel Wattage',`${pw}W`],
        ['Battery Voltage',`${volt}V`],
        ['Total Array Power',`${n*pw}W`],
      ]}};
    setResults(r);onSharedOutput("ctrl",{controllerA:rec});
  };
  return (
    <CalcWrapper calcId="ctrl" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="plug" title="Charge Controller Sizer"/>
      <SharedDataBanner items={shared.map(m=>({label:m.label,value:m.value,unit:m.unit}))} onApply={applyShared}/>
      <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:14,fontSize:12,color:C.mutedLight}}>
        Formula (NEC): <span style={{fontFamily:"'JetBrains Mono'",color:C.sky}}>(Array_W ÷ Battery_V) × 1.25 safety margin</span>
      </div>
      <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
        <Fld label="Number of Panels"><Inp type="number" value={n} min={1} onChange={e=>setN(e.target.value)}/></Fld>
        <Fld label="Panel Wattage (W)"><Inp type="number" value={pw} onChange={e=>setPw(e.target.value)}/></Fld>
        <Fld label="Battery Bank Voltage"><Sel value={volt} onChange={e=>setVolt(+e.target.value)}>{[12,24,36,48].map(v=><option key={v} value={v}>{v}V</option>)}</Sel></Fld>
      </div>
      <Btn onClick={calc} full>🔌 Calculate Controller Size</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:10,fontSize:12,color:C.mutedLight}}>
            {results.totalW}W ÷ {volt}V = {results.isc}A × 1.25 = <strong style={{color:C.amber}}>{results.withMargin}A minimum</strong>
          </div>
          <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
            <ResBox label="Array Power" value={(n*pw).toLocaleString()} unit="W"/>
            <ResBox label="Min Amps (× 1.25 NEC)" value={results.withMargin} unit="A"/>
            <ResBox label="Recommended Controller" value={`${results.rec}A`} primary/>
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── Inverter Sizing ────────────────────────────────────── */
function InverterCalc({projects,onSaveToProject,sharedOutputs,onSharedOutput}) {
  const [cont,setCont]=useState(1500);const [peak,setPeak]=useState(3000);const [surge,setSurge]=useState(2);const [results,setResults]=useState(null);
  const shared=SHARED_MAP.inv?.filter(m=>sharedOutputs[m.fromCalc]?.[m.srcKey]!=null).map(m=>({...m,value:sharedOutputs[m.fromCalc][m.srcKey]}));
  const applyShared=()=>{shared.forEach(m=>{if(m.myKey==="peak"){setPeak(m.value);setCont(Math.round(m.value*0.6));}});};
  const calc=()=>{
    const cr=cont*1.2;const sr=peak*surge;const minSize=Math.max(cr,sr);
    const std=[500,1000,1500,2000,3000,4000,5000,6000,8000,10000,12000];
    const size=std.find(s=>s>=minSize)??Math.ceil(minSize/1000)*1000;
    const surgeLabel={1:"None",1.5:"Small motors",2:"Refrigerators/common",2.5:"Pumps/AC units",3:"Heavy-duty motors"};
    const r={contReq:Math.round(cr),surgeReq:Math.round(sr),minSize:Math.round(minSize),size,
      details:{type:'params',rows:[
        ['Continuous Load',`${Number(cont).toLocaleString()}W`],
        ['Peak Load',`${Number(peak).toLocaleString()}W`],
        ['Surge Multiplier',`${surge}× (${surgeLabel[surge]||surge+'×'})`],
      ]}};
    setResults(r);onSharedOutput("inv",{inverterW:size});
  };
  return (
    <CalcWrapper calcId="inv" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="inverter" title="Inverter Sizing Calculator"/>
      <SharedDataBanner items={shared.map(m=>({label:m.label,value:m.value,unit:m.unit}))} onApply={applyShared}/>
      <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:14,fontSize:12,color:C.mutedLight}}>
        Cont ≥ <span style={{fontFamily:"'JetBrains Mono'",color:C.sky}}>Load × 1.2</span> | Surge ≥ <span style={{fontFamily:"'JetBrains Mono'",color:C.sky}}>Peak × Surge Factor</span>
      </div>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Fld label="Continuous Load (W)"><Inp type="number" value={cont} onChange={e=>setCont(e.target.value)}/></Fld>
        <Fld label="Peak Load (W)" hint="Including motor startup surges"><Inp type="number" value={peak} onChange={e=>setPeak(e.target.value)}/></Fld>
        <Fld label="Surge Multiplier">
          <Sel value={surge} onChange={e=>setSurge(+e.target.value)}>
            <option value={1}>1× — No motor loads</option>
            <option value={1.5}>1.5× — Small efficient motors</option>
            <option value={2}>2× — Refrigerators, common appliances</option>
            <option value={2.5}>2.5× — Larger pumps, AC units</option>
            <option value={3}>3× — Heavy-duty motors</option>
          </Sel>
        </Fld>
      </div>
      <Btn onClick={calc} full>🔃 Calculate Inverter Size</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:10,fontSize:12,color:C.mutedLight}}>
            Cont: {cont}W×1.2={results.contReq}W | Surge: {peak}W×{surge}={results.surgeReq}W → <strong style={{color:C.amber}}>Need ≥ {results.minSize.toLocaleString()}W</strong>
          </div>
          <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
            <ResBox label="Continuous Req." value={results.contReq.toLocaleString()} unit="W"/>
            <ResBox label="Surge Requirement" value={results.surgeReq.toLocaleString()} unit="W"/>
            <ResBox label="Recommended Inverter" value={`${results.size.toLocaleString()}W`} primary/>
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── Panel Tilt ─────────────────────────────────────────── */
function PanelTiltCalc({projects,onSaveToProject,onSharedOutput}) {
  const [lat,setLat]=useState(45);const [goal,setGoal]=useState("yearround");const [results,setResults]=useState(null);
  const calc=()=>{
    const al=Math.abs(+lat);const hemi=+lat>=0?"Northern":"Southern";const orient=+lat>=0?"South":"North";
    let tilt,desc;
    if(goal==="yearround"){tilt=al;desc="Balanced year-round production — angle matches your latitude.";}
    else if(goal==="winter"){tilt=Math.min(al+15,75);desc="Steeper tilt captures low-angle winter sun (max 75° for wind safety).";}
    else{tilt=Math.max(al-15,5);desc="Shallower tilt captures high summer sun (min 5° for rain self-cleaning).";}
    const goalLabel={yearround:'Year-Round',winter:'Maximize Winter',summer:'Maximize Summer'};
    const r={tilt:tilt.toFixed(1),orient,hemi,desc,absLat:al.toFixed(1),
      details:{type:'params',rows:[
        ['Latitude',`${lat}°`],
        ['Hemisphere',hemi],
        ['Orientation Goal',goalLabel[goal]||goal],
        ['Face Direction',orient],
      ]}};
    setResults(r);onSharedOutput("tilt",{tiltDeg:+tilt.toFixed(1),orientation:orient});
  };
  return (
    <CalcWrapper calcId="tilt" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="angle" title="Panel Tilt & Orientation Optimizer"/>
      <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:14,fontSize:12,color:C.mutedLight}}>
        Year-round: <span style={{fontFamily:"'JetBrains Mono'",color:C.sky}}>tilt = |latitude|</span> | Winter: <span style={{fontFamily:"'JetBrains Mono'",color:C.sky}}>|lat| + 15°</span> | Summer: <span style={{fontFamily:"'JetBrains Mono'",color:C.sky}}>|lat| − 15°</span>
      </div>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Fld label="Your Latitude (°)" hint="Positive = Northern Hemisphere (e.g. NY = 40.7°)"><Inp type="number" value={lat} min={-90} max={90} step="0.5" onChange={e=>setLat(e.target.value)}/></Fld>
        <Fld label="Optimization Goal"><Sel value={goal} onChange={e=>setGoal(e.target.value)}>
          <option value="yearround">Best Year-Round Performance</option>
          <option value="winter">Maximize Winter Production</option>
          <option value="summer">Maximize Summer Production</option>
        </Sel></Fld>
      </div>
      <Btn onClick={calc} full>📐 Get Recommendation</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:8}}>
            <ResBox label="Recommended Tilt Angle" value={`${results.tilt}°`} primary/>
            <ResBox label="Panel Orientation" value={`Face ${results.orient}`}/>
          </div>
          <div style={{background:C.amberGlow,border:`1px solid ${C.amber}44`,borderRadius:6,padding:10,fontSize:13,color:C.mutedLight}}>
            💡 {results.desc} ({results.hemi} Hemisphere, lat {results.absLat}°)
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── Annual Energy Production ───────────────────────────── */
function AnnualProductionCalc({projects,onSaveToProject,sharedOutputs,onSharedOutput}) {
  const [panels,setPanels]=useState(10);const [pw,setPw]=useState(400);const [sun,setSun]=useState(5);const [eff,setEff]=useState(80);const [results,setResults]=useState(null);
  const shared=SHARED_MAP.annual?.filter(m=>sharedOutputs[m.fromCalc]?.[m.srcKey]!=null).map(m=>({...m,value:sharedOutputs[m.fromCalc][m.srcKey]}));
  const applyShared=()=>{shared.forEach(m=>{if(m.myKey==="panels")setPanels(m.value);});};
  const calc=()=>{
    const daily=panels*pw*sun*(eff/100)/1000;
    const annual=daily*365;const monthly=daily*30.4167;
    const r={daily:daily.toFixed(3),monthly:monthly.toFixed(1),annual:annual.toFixed(0),peakW:panels*pw,annualKwh:+annual.toFixed(0),
      details:{type:'params',rows:[
        ['Number of Panels',`${panels}`],
        ['Panel Wattage',`${pw}W`],
        ['Peak Sun Hours',`${sun} hrs/day`],
        ['System Efficiency',`${eff}%`],
        ['Array Peak Power',`${panels*pw}W`],
      ]}};
    setResults(r);onSharedOutput("annual",{annualKwh:+annual.toFixed(0),dailyKwh:+daily.toFixed(3)});
  };
  return (
    <CalcWrapper calcId="annual" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="chart" title="Annual Energy Production Estimator"/>
      <SharedDataBanner items={shared.map(m=>({label:m.label,value:m.value,unit:m.unit}))} onApply={applyShared}/>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Fld label="Number of Panels"><Inp type="number" value={panels} min={1} onChange={e=>setPanels(e.target.value)}/></Fld>
        <Fld label="Panel Wattage (W STC)"><Inp type="number" value={pw} onChange={e=>setPw(e.target.value)}/></Fld>
        <Fld label="Peak Sun Hours / Day"><Inp type="number" value={sun} step="0.5" min={0.5} onChange={e=>setSun(e.target.value)}/></Fld>
        <Fld label={`System Efficiency: ${eff}%`} hint="Typical 75–85%">
          <Inp type="range" min={50} max={98} step={1} value={eff} onChange={e=>setEff(+e.target.value)} style={{padding:0,height:20,accentColor:C.amber}}/>
        </Fld>
      </div>
      <Btn onClick={calc} full>📊 Estimate Annual Production</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:10,fontSize:12,color:C.mutedLight}}>
            {panels} × {pw}W × {sun}PSH × {eff}% = <strong style={{color:C.amber}}>{results.daily} kWh/day</strong>
          </div>
          <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
            <ResBox label="Daily Production" value={results.daily} unit="kWh/day"/>
            <ResBox label="Monthly Estimate" value={Number(results.monthly).toLocaleString()} unit="kWh/mo"/>
            <ResBox label="Annual Production" value={Number(results.annual).toLocaleString()} unit="kWh/yr" primary/>
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── Battery Charge Time ────────────────────────────────── */
function BatteryChargeTimeCalc({projects,onSaveToProject,sharedOutputs,onSharedOutput}) {
  const [kwh,setKwh]=useState(5);const [arrayW,setArrayW]=useState(2000);const [ctrl,setCtrl]=useState("mppt");const [sun,setSun]=useState(5);const [results,setResults]=useState(null);
  const shared=SHARED_MAP.chargetime?.filter(m=>sharedOutputs[m.fromCalc]?.[m.srcKey]!=null).map(m=>({...m,value:sharedOutputs[m.fromCalc][m.srcKey]}));
  const applyShared=()=>{shared.forEach(m=>{if(m.myKey==="kwh")setKwh(m.value);if(m.myKey==="arrayW")setArrayW(m.value);});};
  const calc=()=>{
    const ce=ctrl==="mppt"?0.95:0.75;const ew=arrayW*ce;
    const hrs=(kwh*1000)/ew;const calDays=Math.ceil(hrs/sun);
    const r={effectiveW:ew.toFixed(0),hrs:hrs.toFixed(2),calDays,pct:(ce*100).toFixed(0),
      details:{type:'params',rows:[
        ['Battery Capacity',`${kwh} kWh (${(kwh*1000).toLocaleString()} Wh)`],
        ['Total Array Power',`${Number(arrayW).toLocaleString()}W`],
        ['Controller Type',ctrl.toUpperCase()],
        ['Controller Efficiency',`${(ce*100).toFixed(0)}%`],
        ['Peak Sun Hours',`${sun} hrs/day`],
      ]}};
    setResults(r);
  };
  return (
    <CalcWrapper calcId="chargetime" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="chargeTime" title="Battery Charge Time Estimator"/>
      <SharedDataBanner items={shared.map(m=>({label:m.label,value:m.value,unit:m.unit}))} onApply={applyShared}/>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Fld label="Battery Capacity (kWh)"><Inp type="number" value={kwh} step="0.1" min={0.1} onChange={e=>setKwh(e.target.value)}/></Fld>
        <Fld label="Total Array Power (W)"><Inp type="number" value={arrayW} onChange={e=>setArrayW(e.target.value)}/></Fld>
        <Fld label="Charge Controller Type"><Sel value={ctrl} onChange={e=>setCtrl(e.target.value)}>
          <option value="mppt">MPPT (~95% overall efficiency)</option>
          <option value="pwm">PWM (~75% overall efficiency)</option>
        </Sel></Fld>
        <Fld label="Peak Sun Hours / Day"><Inp type="number" value={sun} step="0.5" min={0.5} onChange={e=>setSun(e.target.value)}/></Fld>
      </div>
      <Btn onClick={calc} full>⏱️ Estimate Charge Time</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:10,fontSize:12,color:C.mutedLight}}>
            {arrayW}W × {results.pct}% = {results.effectiveW}W → {(kwh*1000).toLocaleString()}Wh ÷ {results.effectiveW}W = <strong style={{color:C.amber}}>{results.hrs} PSH</strong>
          </div>
          <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
            <ResBox label="Effective Charging Power" value={results.effectiveW} unit="W"/>
            <ResBox label="Peak Sun Hours Needed" value={results.hrs} unit="hrs" primary/>
            <ResBox label="Calendar Days" value={results.calDays} unit="days"/>
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── Cable Gauge ────────────────────────────────────────── */
function CableGaugeCalc({projects,onSaveToProject,onSharedOutput}) {
  const [volt,setVolt]=useState(24);const [amps,setAmps]=useState(30);const [len,setLen]=useState(15);const [drop,setDrop]=useState(3);const [results,setResults]=useState(null);
  const AWG=[{awg:"AWG 14",cm:4110,ampacity:15},{awg:"AWG 12",cm:6530,ampacity:20},{awg:"AWG 10",cm:10380,ampacity:30},{awg:"AWG 8",cm:16510,ampacity:40},{awg:"AWG 6",cm:26250,ampacity:65},{awg:"AWG 4",cm:41740,ampacity:85},{awg:"AWG 2",cm:66360,ampacity:115},{awg:"AWG 1/0",cm:105600,ampacity:150},{awg:"AWG 2/0",cm:133100,ampacity:175},{awg:"AWG 3/0",cm:167800,ampacity:200},{awg:"AWG 4/0",cm:211600,ampacity:230}];
  const calc=()=>{
    const vda=volt*(drop/100);const reqCM=(10.75*2*len*amps)/vda;
    // Voltage-drop constraint: find smallest AWG whose CM >= reqCM
    const vdIdx=AWG.findIndex(a=>a.cm>=reqCM);
    // Ampacity constraint (NEC 310.14 — hard safety requirement): smallest AWG whose ampacity >= amps
    const ampIdx=AWG.findIndex(a=>a.ampacity>=amps);
    // Take the MORE CONSERVATIVE (larger conductor) of the two constraints
    const bindingIdx=Math.max(vdIdx<0?AWG.length:vdIdx, ampIdx<0?AWG.length:ampIdx);
    const match=bindingIdx<AWG.length?AWG[bindingIdx]:null;
    const ampBinding=ampIdx>vdIdx&&ampIdx>=0;
    const r={vda:vda.toFixed(3),reqCM:reqCM.toFixed(0),gauge:match?match.awg:"Larger than AWG 4/0",ampacity:match?.ampacity??"—",
      note:match&&ampBinding?`ℹ️ Sizing driven by ampacity (NEC 310.14): ${amps}A load requires ${match.awg} (${match.ampacity}A rated). Voltage drop alone would permit a smaller conductor, but ampacity is a safety floor that cannot be compromised.`:null,
      details:{type:'params',rows:[
        ['System Voltage',`${volt}V`],
        ['Max Current',`${amps}A`],
        ['One-Way Length',`${len} ft`],
        ['Voltage Drop Limit',`${drop}% = max ${vda.toFixed(3)}V`],
        ['Required CM (V-drop)',`${Number(reqCM.toFixed(0)).toLocaleString()} circular mils`],
        ['Binding Constraint',ampBinding?'Ampacity (NEC 310.14)':'Voltage Drop'],
      ]}};
    setResults(r);
  };
  return (
    <CalcWrapper calcId="cable" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="cable" title="Cable Gauge Calculator (AWG)"/>
      <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:14,fontSize:12,color:C.mutedLight}}>
        Formula (copper): <span style={{fontFamily:"'JetBrains Mono'",color:C.sky}}>CM = (10.75 × 2 × length_ft × amps) ÷ V_drop</span>
      </div>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Fld label="System Voltage"><Sel value={volt} onChange={e=>setVolt(+e.target.value)}>{[12,24,48].map(v=><option key={v} value={v}>{v}V</option>)}</Sel></Fld>
        <Fld label="Max Current (A)"><Inp type="number" value={amps} min={1} onChange={e=>setAmps(e.target.value)}/></Fld>
        <Fld label="One-Way Cable Length (ft)"><Inp type="number" value={len} min={1} onChange={e=>setLen(e.target.value)}/></Fld>
        <Fld label="Acceptable Voltage Drop"><Sel value={drop} onChange={e=>setDrop(+e.target.value)}>
          <option value={2}>2% — Critical solar loads</option>
          <option value={3}>3% — Standard solar (NEC)</option>
          <option value={5}>5% — Non-critical loads</option>
        </Sel></Fld>
      </div>
      <Btn onClick={calc} full>🔗 Calculate Cable Gauge</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:10,fontSize:12,color:C.mutedLight}}>
            V drop allowed: {volt}V×{drop}%={results.vda}V | Required: {Number(results.reqCM).toLocaleString()} CM
          </div>
          <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
            <ResBox label="Max V Drop Allowed" value={results.vda} unit="V"/>
            <ResBox label="Ampacity Rating" value={results.ampacity} unit="A"/>
            <ResBox label="Recommended Gauge" value={results.gauge} primary/>
          </div>
          {results.note&&<div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}44`,borderRadius:6,padding:10,fontSize:13,color:C.sky,marginTop:8}}>{results.note}</div>}
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── Payback & ROI ──────────────────────────────────────── */
function PaybackROICalc({projects,onSaveToProject,sharedOutputs,onSharedOutput}) {
  const [cost,setCost]=useState(15000);const [annKwh,setAnnKwh]=useState(6000);
  const [price,setPrice]=useState(0.15);const [incentives,setIncentives]=useState(3000);
  const [life,setLife]=useState(25);const [deg,setDeg]=useState(0.7);const [inf,setInf]=useState(2.5);
  const [curr,setCurr]=useState("USD");const [results,setResults]=useState(null);
  const shared=SHARED_MAP.roi?.filter(m=>sharedOutputs[m.fromCalc]?.[m.srcKey]!=null).map(m=>({...m,value:sharedOutputs[m.fromCalc][m.srcKey]}));
  const applyShared=()=>{shared.forEach(m=>{if(m.myKey==="annKwh")setAnnKwh(m.value);});};
  const fmt=n=>Number(n).toLocaleString();
  const calc=()=>{
    const net=cost-incentives;const y1=annKwh*price;let total=0,payback=null;
    for(let y=1;y<=life;y++){
      const sk=annKwh*Math.pow(1-deg/100,y-1);const rate=price*Math.pow(1+inf/100,y-1);
      total+=sk*rate;if(!payback&&total>=net)payback=y;
    }
    const roi=((total-net)/net*100).toFixed(1);
    const r={net:Math.round(net),y1:Math.round(y1),payback:payback??`>${life}`,total:Math.round(total),roi,profit:Math.round(total-net),simple:(net/y1).toFixed(1),
      details:{type:'params',rows:[
        ['System Cost',`${curr} ${fmt(cost)}`],
        ['Incentives / Rebates',`${curr} ${fmt(incentives)}`],
        ['Net Investment',`${curr} ${fmt(net)}`],
        ['Annual Production',`${Number(annKwh).toLocaleString()} kWh/yr`],
        ['Electricity Price',`${curr} ${price}/kWh`],
        ['Panel Degradation',`${deg}%/yr`],
        ['Electricity Inflation',`${inf}%/yr`],
        ['System Lifespan',`${life} years`],
      ]}};
    setResults(r);
  };
  return (
    <CalcWrapper calcId="roi" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="roi" title="Payback & ROI Estimator"/>
      <SharedDataBanner items={shared.map(m=>({label:m.label,value:m.value,unit:m.unit}))} onApply={applyShared}/>
      <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:14,fontSize:12,color:C.mutedLight}}>
        Models compound panel degradation AND electricity price inflation year-over-year.
      </div>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Fld label="Currency Code"><Inp value={curr} maxLength={3} onChange={e=>setCurr(e.target.value.toUpperCase())}/></Fld>
        <Fld label={`Total System Cost (${curr})`}><Inp type="number" value={cost} onChange={e=>setCost(e.target.value)}/></Fld>
        <Fld label="Annual Energy Production (kWh)"><Inp type="number" value={annKwh} onChange={e=>setAnnKwh(e.target.value)}/></Fld>
        <Fld label={`Electricity Price (${curr}/kWh)`}><Inp type="number" value={price} step="0.01" min={0.01} onChange={e=>setPrice(e.target.value)}/></Fld>
        <Fld label={`Incentives & Rebates (${curr})`}><Inp type="number" value={incentives} onChange={e=>setIncentives(e.target.value)}/></Fld>
        <Fld label="System Lifespan (Years)"><Inp type="number" value={life} min={5} max={40} onChange={e=>setLife(e.target.value)}/></Fld>
        <Fld label={`Panel Degradation: ${deg}%/yr`}><Inp type="range" min={0.3} max={1.5} step="0.1" value={deg} onChange={e=>setDeg(+e.target.value)} style={{padding:0,height:20,accentColor:C.amber}}/></Fld>
        <Fld label={`Electricity Inflation: ${inf}%/yr`}><Inp type="range" min={0} max={10} step="0.5" value={inf} onChange={e=>setInf(+e.target.value)} style={{padding:0,height:20,accentColor:C.amber}}/></Fld>
      </div>
      <Btn onClick={calc} full>💰 Estimate Payback & ROI</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:8}}>
            <ResBox label="Net Investment" value={`${curr} ${fmt(results.net)}`}/>
            <ResBox label="Year 1 Savings" value={`${curr} ${fmt(results.y1)}`}/>
            <ResBox label="Simple Payback" value={`${results.simple} yrs`}/>
          </div>
          <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
            <ResBox label="Full Payback (w/ inflation)" value={`${results.payback} yrs`} primary/>
            <ResBox label={`${life}-Year Savings`} value={`${curr} ${fmt(results.total)}`}/>
            <ResBox label={`Net Profit (${results.roi}% ROI)`} value={`${curr} ${fmt(results.profit)}`}/>
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── Basic Cost Estimator ───────────────────────────────── */
function BasicCostCalc({projects,onSaveToProject}) {
  const [kw,setKw]=useState(5);const [type,setType]=useState("grid");const [region,setRegion]=useState(1.0);const [results,setResults]=useState(null);
  const RANGES={grid:[0.70,1.20],offgrid:[1.50,2.50],offgridnb:[0.50,0.90]};
  const calc=()=>{
    const [lo,hi]=RANGES[type];const low=Math.round(kw*1000*lo*region);const high=Math.round(kw*1000*hi*region);
    const typeLabel={grid:'Grid-Tied (No Battery)',offgrid:'Off-Grid (With Battery)',offgridnb:'Off-Grid (No Battery)'};
    const regionLabel={0.9:'Low Cost (0.9×)',1.0:'Average US/EU (1.0×)',1.1:'Slightly Higher (1.1×)',1.2:'Higher Cost (1.2×)',1.3:'Very High Cost (1.3×)'};
    setResults({low,mid:Math.round((low+high)/2),high,
      details:{type:'params',rows:[
        ['System Size',`${kw} kW`],
        ['System Type',typeLabel[type]||type],
        ['Regional Factor',regionLabel[region]||`${region}×`],
        ['Cost Range',`$${[lo,hi].join('–')}/W`],
      ]}});
  };
  return (
    <CalcWrapper calcId="cost" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="dollar" title="Basic System Cost Estimator"/>
      <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:14,fontSize:12,color:C.mutedLight}}>
        Based on 2024 equipment + installation cost ranges per installed watt (USD).
      </div>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Fld label="System Size (kW)"><Inp type="number" value={kw} step="0.5" min={0.5} onChange={e=>setKw(e.target.value)}/></Fld>
        <Fld label="System Type"><Sel value={type} onChange={e=>setType(e.target.value)}>
          <option value="grid">Grid-Tied (No Battery) — $0.70–$1.20/W</option>
          <option value="offgrid">Off-Grid (With Battery) — $1.50–$2.50/W</option>
          <option value="offgridnb">Off-Grid (No Battery) — $0.50–$0.90/W</option>
        </Sel></Fld>
        <Fld label="Regional Cost Factor"><Sel value={region} onChange={e=>setRegion(+e.target.value)}>
          <option value={0.9}>0.9× — Low cost region (rural, DIY-friendly)</option>
          <option value={1.0}>1.0× — Average US/EU Market</option>
          <option value={1.1}>1.1× — Slightly higher cost</option>
          <option value={1.2}>1.2× — Higher cost (urban, permitting)</option>
          <option value={1.3}>1.3× — Very high cost (remote, island)</option>
        </Sel></Fld>
      </div>
      <Btn onClick={calc} full>🏷️ Estimate Equipment Cost</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:8}}>
            <ResBox label="Low Estimate" value={`$${results.low.toLocaleString()}`}/>
            <ResBox label="Mid Estimate" value={`$${results.mid.toLocaleString()}`} primary/>
            <ResBox label="High Estimate" value={`$${results.high.toLocaleString()}`}/>
          </div>
          <div style={{background:C.amberGlow,border:`1px solid ${C.amber}44`,borderRadius:6,padding:10,fontSize:12,color:C.mutedLight}}>
            ℹ️ Rough estimates including installation. Get quotes from licensed installers for accurate pricing. Incentives not included.
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── Rooftop Layout Planner ─────────────────────────────── */
function RooftopLayoutCalc({projects,onSaveToProject}) {
  const [rw,setRw]=useState(30);const [rh,setRh]=useState(20);const [pw,setPw]=useState(40);const [ph,setPh]=useState(68);const [watt,setWatt]=useState(400);const [orient,setOrient]=useState("portrait");const [layout,setLayout]=useState(null);
  const calc=()=>{
    const pW=orient==="portrait"?+pw:+ph;const pH=orient==="portrait"?+ph:+pw;
    const cols=Math.floor(rw*12/pW);const rows=Math.floor(rh*12/pH);
    const total=cols*rows;
    setLayout({cols,rows,total,kw:(total*watt/1000).toFixed(2),pW,pH,rWin:rw*12,rHin:rh*12,
      details:{type:'params',rows:[
        ['Roof Area',`${rw} × ${rh} ft`],
        ['Panel Size',`${orient==='portrait'?pw:ph}" × ${orient==='portrait'?ph:pw}" (${orient})`],
        ['Panel Wattage',`${watt}W`],
        ['Grid',`${cols} columns × ${rows} rows`],
      ]}});
  };
  return (
    <CalcWrapper calcId="layout" result={layout} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="house" title="Rooftop Layout Planner"/>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Fld label="Usable Roof Width (ft)"><Inp type="number" value={rw} min={5} onChange={e=>setRw(e.target.value)}/></Fld>
        <Fld label="Usable Roof Height (ft)"><Inp type="number" value={rh} min={5} onChange={e=>setRh(e.target.value)}/></Fld>
        <Fld label="Panel Width (inches)" hint="Typical 39–42 in"><Inp type="number" value={pw} min={10} onChange={e=>setPw(e.target.value)}/></Fld>
        <Fld label="Panel Height (inches)" hint="Typical 65–72 in"><Inp type="number" value={ph} min={10} onChange={e=>setPh(e.target.value)}/></Fld>
        <Fld label="Panel Wattage (W)"><Inp type="number" value={watt} onChange={e=>setWatt(e.target.value)}/></Fld>
        <Fld label="Mount Orientation"><Sel value={orient} onChange={e=>setOrient(e.target.value)}><option value="portrait">Portrait (tall)</option><option value="landscape">Landscape (wide)</option></Sel></Fld>
      </div>
      <Btn onClick={calc} full>🏠 Visualize Layout</Btn>
      {layout&&(
        <div style={{marginTop:14}}>
          <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:12}}>
            <ResBox label="Panels That Fit" value={layout.total} unit="panels" primary/>
            <ResBox label="Grid" value={`${layout.cols}×${layout.rows}`} unit="cols×rows"/>
            <ResBox label="System Power" value={layout.kw} unit="kW DC"/>
          </div>
          <div style={{background:C.cardAlt,border:`1px solid ${C.border}`,borderRadius:8,padding:12}}>
            <div style={{fontSize:11,color:C.muted,marginBottom:8,textAlign:"center",textTransform:"uppercase"}}>Roof Layout Preview</div>
            <div style={{position:"relative",width:"100%",paddingTop:`${Math.min((layout.rHin/layout.rWin)*100,55)}%`,background:C.cardAlt,borderRadius:4,overflow:"hidden"}}>
              <div style={{position:"absolute",inset:8,display:"flex",flexDirection:"column",gap:3}}>
                {Array.from({length:layout.rows}).map((_,r)=>(
                  <div key={r} style={{display:"flex",gap:3,flex:"1 0 auto"}}>
                    {Array.from({length:layout.cols}).map((_,c)=>(
                      <div key={c} style={{flex:`${layout.pW} 0 auto`,background:"linear-gradient(135deg,#1e3369,#2d4f8a)",border:"1px solid #1e336920",borderRadius:2}}/>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div style={{fontSize:11,color:C.muted,marginTop:8,textAlign:"center"}}>Allow 3–6" spacing between panels for airflow and racking.</div>
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── What Can My Panels Power (Algorithmic) ─────────────── */
function WhatCanIPowerCalc({projects,onSaveToProject}) {
  const [panels,setPanels]=useState(6);const [pw,setPw]=useState(400);const [sun,setSun]=useState(5);const [batt,setBatt]=useState(0);const [results,setResults]=useState(null);
  const calc=()=>{
    const dailyWh=panels*pw*sun*0.85;const totalWh=dailyWh+(batt*1000);
    const groups={always:[],mostOfDay:[],severalHours:[],limited:[]};
    APPLIANCES_DB.forEach(a=>{
      const h=Math.min(24,totalWh/a.power);
      if(h>=20)groups.always.push({...a,h});
      else if(h>=10)groups.mostOfDay.push({...a,h});
      else if(h>=2)groups.severalHours.push({...a,h});
      else if(h>=0.5)groups.limited.push({...a,h});
    });
    const sort=arr=>arr.sort((a,b)=>b.h-a.h).slice(0,6);
    const topItems=[...sort(groups.always),...sort(groups.mostOfDay),...sort(groups.severalHours)].slice(0,6);
    setResults({dailyWh:Math.round(dailyWh),totalWh:Math.round(totalWh),groups:{always:sort(groups.always),mostOfDay:sort(groups.mostOfDay),severalHours:sort(groups.severalHours),limited:sort(groups.limited)},
      details:{type:'table',title:'Top Appliances You Can Power',
        cols:['Appliance','Watts','Hrs/Day'],
        rows:topItems.map(a=>[a.name,a.power,Math.min(24,a.h).toFixed(1)])}});
  };
  const grpStyle={background:C.card,border:`1px solid ${C.border}`,borderRadius:8,padding:14,marginBottom:8};
  return (
    <CalcWrapper calcId="power" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="bulb" title="What Can My Panels Power?"/>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Fld label="Number of Panels"><Inp type="number" value={panels} min={1} onChange={e=>setPanels(e.target.value)}/></Fld>
        <Fld label="Panel Wattage (W)"><Inp type="number" value={pw} onChange={e=>setPw(e.target.value)}/></Fld>
        <Fld label="Peak Sun Hours / Day"><Inp type="number" value={sun} step="0.5" min={1} onChange={e=>setSun(e.target.value)}/></Fld>
        <Fld label="Battery Storage (kWh, optional)"><Inp type="number" value={batt} step="0.5" min={0} onChange={e=>setBatt(e.target.value)}/></Fld>
      </div>
      <Btn onClick={calc} full>🔮 Calculate What I Can Power</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          <div style={{background:C.amberGlow,border:`1px solid ${C.amber}44`,borderRadius:8,padding:"10px 14px",marginBottom:12,fontSize:13,color:C.text}}>
            Daily generation: <strong style={{color:C.amber}}>{results.dailyWh.toLocaleString()} Wh/day</strong>{batt>0&&<> + <strong style={{color:C.sky}}>{(batt*1000).toLocaleString()} Wh battery</strong> = <strong style={{color:C.green}}>{results.totalWh.toLocaleString()} Wh total available</strong></>}
          </div>
          {results.groups.always.length>0&&<div style={grpStyle}><div style={{fontSize:11,color:C.green,fontWeight:700,marginBottom:8,textTransform:"uppercase"}}>✅ Can Run 20+ Hrs/Day</div>{results.groups.always.map(a=><div key={a.name} style={{display:"flex",justifyContent:"space-between",fontSize:13,color:C.text,padding:"3px 0",borderBottom:`1px solid ${C.border}22`}}><span>{a.name} ({a.power}W)</span><span style={{color:C.green,fontFamily:"'JetBrains Mono'",fontSize:12}}>{Math.min(24,a.h).toFixed(0)} hrs/day</span></div>)}</div>}
          {results.groups.mostOfDay.length>0&&<div style={grpStyle}><div style={{fontSize:11,color:C.sky,fontWeight:700,marginBottom:8,textTransform:"uppercase"}}>🔵 Can Run 10–20 Hrs/Day</div>{results.groups.mostOfDay.map(a=><div key={a.name} style={{display:"flex",justifyContent:"space-between",fontSize:13,color:C.text,padding:"3px 0",borderBottom:`1px solid ${C.border}22`}}><span>{a.name} ({a.power}W)</span><span style={{color:C.sky,fontFamily:"'JetBrains Mono'",fontSize:12}}>{a.h.toFixed(1)} hrs/day</span></div>)}</div>}
          {results.groups.severalHours.length>0&&<div style={grpStyle}><div style={{fontSize:11,color:C.amber,fontWeight:700,marginBottom:8,textTransform:"uppercase"}}>🟡 Can Run 2–10 Hrs/Day</div>{results.groups.severalHours.map(a=><div key={a.name} style={{display:"flex",justifyContent:"space-between",fontSize:13,color:C.text,padding:"3px 0",borderBottom:`1px solid ${C.border}22`}}><span>{a.name} ({a.power}W)</span><span style={{color:C.amber,fontFamily:"'JetBrains Mono'",fontSize:12}}>{a.h.toFixed(1)} hrs/day</span></div>)}</div>}
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── Sunlight Hours (Static Lookup) ─────────────────────── */
function SunlightHoursCalc({projects,onSaveToProject,onSharedOutput}) {
  const [search,setSearch]=useState("");
  const [selected,setSelected]=useState(null);
  const [manual,setManual]=useState(false);
  const [manualAvg,setManualAvg]=useState(4.5);
  const [continent,setContinent]=useState("All");
  const [viewMode,setViewMode]=useState("search"); // "search" | "browse" | "ranking"

  const ratingColor={Excellent:C.green,"Very Good":C.sky,Good:C.amber,Moderate:C.orange,Low:C.red};
  const ratingIcon={Excellent:"🌟","Very Good":"✅",Good:"👍",Moderate:"🔶",Low:"🔴"};
  const continentIcon={"All":"🌐","North America":"🌎","South America":"🌎","Europe":"🌍","Middle East":"🌏","Africa":"🌍","Asia":"🌏","Oceania":"🌏"};

  const continents=["All",...[...new Set(CITY_SUN_DATA.map(c=>c.continent||"Other"))].sort()];

  const basePool=continent==="All"?CITY_SUN_DATA:CITY_SUN_DATA.filter(c=>(c.continent||"Other")===continent);

  // Search results
  const filtered=search.trim().length>0
    ?basePool.filter(c=>
        c.city.toLowerCase().includes(search.toLowerCase())||
        c.country.toLowerCase().includes(search.toLowerCase())||
        (c.continent||"").toLowerCase().includes(search.toLowerCase())
      ).slice(0,10)
    :[];

  // Browse: sorted by country then city
  const browseSorted=[...basePool].sort((a,b)=>a.country.localeCompare(b.country)||a.city.localeCompare(b.city));

  // Rankings
  const topSunny=[...basePool].sort((a,b)=>b.avg-a.avg).slice(0,15);
  const topWinter=[...basePool].sort((a,b)=>b.winter-a.winter).slice(0,10);
  const topSummer=[...basePool].sort((a,b)=>b.summer-a.summer).slice(0,10);

  const handleSelect=c=>{setSelected(c);setSearch(c.city);setViewMode("search");onSharedOutput("sunlight",{psh:c.avg,city:c.city});};
  const clearSelect=()=>{setSelected(null);setSearch("");};

  const selectedResult=selected?{avg:selected.avg,summer:selected.summer,winter:selected.winter,
    details:{type:"params",rows:[
      ["Location",`${selected.city}, ${selected.country}`],
      ["Continent",selected.continent||"—"],
      ["Solar Potential",selected.rating],
      ["Annual Average PSH",`${selected.avg} hrs/day`],
      ["Summer Peak",`${selected.summer} hrs/day`],
      ["Winter Low",`${selected.winter} hrs/day`],
    ]}}:manual?{avg:manualAvg,details:{type:"params",rows:[["Peak Sun Hours (manual)",`${manualAvg} hrs/day`]]}}:null;

  const CityRow=({c,rank,showRank})=>(
    <div onMouseDown={()=>handleSelect(c)} className="suggest-item"
      style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",cursor:"pointer",
        borderBottom:`1px solid ${C.border}22`,background:"transparent",transition:"background .12s"}}>
      {showRank&&<span style={{fontFamily:"'JetBrains Mono'",fontSize:11,color:C.muted,minWidth:20,textAlign:"right"}}>{rank}</span>}
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:13,color:C.text,fontWeight:600,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{c.city}</div>
        <div style={{fontSize:11,color:C.muted}}>{c.country}</div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
        <span style={{fontFamily:"'JetBrains Mono'",fontSize:13,color:C.amber,fontWeight:700}}>{c.avg}</span>
        <span style={{fontSize:10,color:ratingColor[c.rating]||C.muted,fontWeight:700,minWidth:60,textAlign:"right"}}>{ratingIcon[c.rating]} {c.rating}</span>
      </div>
    </div>
  );

  // PSH bar visual
  const PshBar=({label,val,max,color})=>(
    <div style={{marginBottom:8}}>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:11,marginBottom:3}}>
        <span style={{color:C.muted}}>{label}</span>
        <span style={{fontFamily:"'JetBrains Mono'",color:color||C.amber,fontWeight:700}}>{val} PSH</span>
      </div>
      <div style={{height:6,background:C.border,borderRadius:3,overflow:"hidden"}}>
        <div style={{width:`${Math.min((val/10)*100,100)}%`,height:"100%",background:color||C.amber,borderRadius:3,transition:"width .4s"}}/>
      </div>
    </div>
  );

  return (
    <CalcWrapper calcId="sunlight" result={selectedResult} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="globe" title="Sunlight Hours & Location Analyzer"/>

      <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:16,fontSize:12,color:C.mutedLight}}>
        📍 <strong style={{color:C.sky}}>{CITY_SUN_DATA.length} cities</strong> across{" "}
        {[...new Set(CITY_SUN_DATA.map(c=>c.country))].length} countries and{" "}
        {[...new Set(CITY_SUN_DATA.map(c=>c.continent||"Other"))].length} continents — with annual average, summer peak, and winter low PSH values.
      </div>

      {/* View mode tabs */}
      <div className="scp-tabs" style={{display:"flex",gap:6,marginBottom:16,flexWrap:"wrap"}}>
        {[["search","🔍 Search"],["browse","📋 Browse"],["ranking","🏆 Top Rankings"]].map(([id,label])=>(
          <button key={id} onClick={()=>{setViewMode(id);setSelected(null);setSearch("");}}
            className="scp-tab"
            style={{border:`1px solid ${viewMode===id?C.amber:C.border}`,
              background:viewMode===id?C.amberGlow:"transparent",
              color:viewMode===id?C.amber:C.mutedLight,cursor:"pointer",
              fontWeight:600,fontFamily:"'Barlow',sans-serif",transition:"all .2s"}}>{label}</button>
        ))}
      </div>

      {/* Continent filter — shown in browse and ranking modes */}
      {viewMode!=="search"&&(
        <div style={{marginBottom:14}}>
          <div style={{fontSize:11,color:C.muted,marginBottom:6,fontWeight:600,textTransform:"uppercase",letterSpacing:".06em"}}>Filter by Region</div>
          <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
            {continents.map(c=>(
              <button key={c} onClick={()=>setContinent(c)}
                style={{padding:"4px 10px",borderRadius:20,border:`1px solid ${continent===c?C.sky:C.border}`,
                  background:continent===c?`${C.sky}22`:"transparent",color:continent===c?C.sky:C.muted,
                  cursor:"pointer",fontSize:11,fontFamily:"'Barlow',sans-serif",fontWeight:600,transition:"all .15s"}}>
                {continentIcon[c]||"🌐"} {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── SEARCH MODE ── */}
      {viewMode==="search"&&(
        <div>
          <Fld label="Search City, Country, or Region">
            <div style={{position:"relative"}}>
              <Inp value={search} onChange={e=>{setSearch(e.target.value);setSelected(null);}}
                placeholder="e.g. London, Nigeria, Dubai, South America..."/>
              {search&&<button onClick={clearSelect}
                style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:16,lineHeight:1}}>×</button>}
              {search&&!selected&&filtered.length>0&&(
                <div style={{position:"absolute",top:"calc(100% + 2px)",left:0,right:0,zIndex:200,
                  background:C.card,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden",
                  boxShadow:"0 8px 32px rgba(0,0,0,0.25)",maxHeight:360,overflowY:"auto"}}>
                  {filtered.map((c,i)=><CityRow key={i} c={c} rank={i+1} showRank={false}/>)}
                </div>
              )}
              {search&&!selected&&filtered.length===0&&(
                <div style={{position:"absolute",top:"calc(100% + 2px)",left:0,right:0,zIndex:200,
                  background:C.card,border:`1px solid ${C.border}`,borderRadius:8,padding:"12px 14px",
                  boxShadow:"0 8px 24px rgba(0,0,0,0.2)",fontSize:13,color:C.muted}}>
                  No results for "{search}" — try a country name, continent, or switch to Browse.
                </div>
              )}
            </div>
          </Fld>

          {/* Quick picks */}
          {!selected&&!search&&(
            <div style={{marginTop:4,marginBottom:16}}>
              <div style={{fontSize:11,color:C.muted,marginBottom:8,fontWeight:600,textTransform:"uppercase",letterSpacing:".06em"}}>Quick picks</div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {["Phoenix, AZ","London","Dubai","Sydney","Tokyo","São Paulo","Cape Town","Delhi","Toronto","Nairobi","Riyadh","Singapore"].map(name=>{
                  const c=CITY_SUN_DATA.find(x=>x.city===name);
                  return c?(
                    <button key={name} onMouseDown={()=>handleSelect(c)}
                      style={{padding:"4px 10px",borderRadius:16,border:`1px solid ${C.border}`,
                        background:C.cardAlt,color:C.mutedLight,cursor:"pointer",fontSize:11,
                        fontFamily:"'Barlow',sans-serif",transition:"all .15s"}}>
                      {name} <span style={{color:C.amber,fontFamily:"'JetBrains Mono'"}}>{c.avg}</span>
                    </button>
                  ):null;
                })}
              </div>
            </div>
          )}

          {/* Manual entry toggle */}
          {!selected&&(
            <button onClick={()=>setManual(!manual)} style={{background:"none",border:"none",color:C.sky,cursor:"pointer",fontSize:13,padding:"4px 0",display:"block",marginBottom:8}}>
              🔧 {manual?"Hide manual entry":"Enter PSH value manually instead"}
            </button>
          )}
          {manual&&!selected&&(
            <Fld label="Manual Peak Sun Hours / Day" hint="Enter 1–9; use NREL PVWatts or PVGIS for your exact location">
              <Inp type="number" value={manualAvg} step="0.1" min={0.5} max={9.0}
                onChange={e=>{setManualAvg(+e.target.value);onSharedOutput("sunlight",{psh:+e.target.value,city:"Custom"});}}/>
            </Fld>
          )}

          {/* Selected city detail */}
          {selected&&(
            <div style={{marginTop:14}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <div>
                  <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:22,fontWeight:800,color:C.amber,textTransform:"uppercase",letterSpacing:".04em"}}>{selected.city}</div>
                  <div style={{fontSize:13,color:C.muted}}>{selected.country} · {selected.continent}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:12,color:ratingColor[selected.rating]||C.muted,fontWeight:700,textTransform:"uppercase"}}>{ratingIcon[selected.rating]} {selected.rating}</div>
                  <button onClick={clearSelect} style={{background:"none",border:`1px solid ${C.border}`,borderRadius:6,color:C.muted,cursor:"pointer",fontSize:11,padding:"3px 8px",marginTop:4}}>Clear ×</button>
                </div>
              </div>

              <div className="rg3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>
                <ResBox label="Annual Average PSH" value={selected.avg} unit="hrs/day" primary/>
                <ResBox label="Summer Peak" value={selected.summer} unit="hrs/day"/>
                <ResBox label="Winter Low" value={selected.winter} unit="hrs/day"/>
              </div>

              <div style={{marginBottom:14,background:C.cardAlt,border:`1px solid ${C.border}`,borderRadius:8,padding:16}}>
                <PshBar label="Annual Average" val={selected.avg} max={10} color={C.amber}/>
                <PshBar label="Summer Peak" val={selected.summer} max={10} color={C.green}/>
                <PshBar label="Winter Low" val={selected.winter} max={10} color={C.sky}/>
              </div>

              <div style={{background:C.amberGlow,border:`1px solid ${C.amber}44`,borderRadius:8,padding:"12px 14px",marginBottom:14}}>
                <div style={{fontSize:11,color:C.amber,fontWeight:700,textTransform:"uppercase",letterSpacing:".06em",marginBottom:6}}>💡 Local Solar Insight</div>
                <div style={{fontSize:13,color:C.text,lineHeight:1.7}}>{selected.tip}</div>
              </div>

              <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:8,padding:"10px 14px",fontSize:12,color:C.mutedLight,lineHeight:1.7}}>
                <strong style={{color:C.sky}}>Using these values:</strong> Enter <strong>{selected.avg} PSH</strong> for annual calculations,{" "}
                <strong>{selected.winter} PSH</strong> for worst-case battery sizing (most conservative),{" "}
                and <strong>{selected.summer} PSH</strong> for estimating peak production season surplus.
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── BROWSE MODE ── */}
      {viewMode==="browse"&&(
        <div>
          <div style={{fontSize:12,color:C.muted,marginBottom:10}}>
            Showing <strong style={{color:C.text}}>{browseSorted.length}</strong> cities.
            Click any city to load its solar data.
          </div>
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden",maxHeight:520,overflowY:"auto"}}>
            <div className="browse-tbl" style={{display:"grid",gridTemplateColumns:"1fr 70px 70px 70px 90px",gap:0,
              padding:"7px 12px",borderBottom:`1px solid ${C.border}`,
              background:C.cardAlt,position:"sticky",top:0}}>
              {[
                {h:"City / Country",cls:""},
                {h:"Avg PSH",cls:""},
                {h:"Summer",cls:"browse-col-md"},
                {h:"Winter",cls:"browse-col-md"},
                {h:"Rating",cls:"browse-col-sm"},
              ].map(({h,cls})=>(
                <div key={h} className={cls} style={{fontSize:10,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:".06em"}}>{h}</div>
              ))}
            </div>
            {browseSorted.map((c,i)=>(
              <div key={i} onMouseDown={()=>handleSelect(c)}
                className="suggest-item browse-tbl"
                style={{display:"grid",gridTemplateColumns:"1fr 70px 70px 70px 90px",gap:0,
                  padding:"8px 12px",cursor:"pointer",borderBottom:`1px solid ${C.border}22`,
                  transition:"background .1s"}}>
                <div>
                  <div style={{fontSize:13,color:C.text,fontWeight:600}}>{c.city}</div>
                  <div style={{fontSize:10,color:C.muted}}>{c.country}</div>
                </div>
                <div style={{fontFamily:"'JetBrains Mono'",fontSize:13,color:C.amber,fontWeight:700,alignSelf:"center"}}>{c.avg}</div>
                <div className="browse-col-md" style={{fontFamily:"'JetBrains Mono'",fontSize:12,color:C.green,alignSelf:"center"}}>{c.summer}</div>
                <div className="browse-col-md" style={{fontFamily:"'JetBrains Mono'",fontSize:12,color:C.sky,alignSelf:"center"}}>{c.winter}</div>
                <div className="browse-col-sm" style={{fontSize:10,color:ratingColor[c.rating]||C.muted,fontWeight:700,alignSelf:"center"}}>{ratingIcon[c.rating]} {c.rating}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── RANKING MODE ── */}
      {viewMode==="ranking"&&(
        <div style={{display:"flex",flexDirection:"column",gap:20}}>
          <div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:16,fontWeight:700,color:C.amber,textTransform:"uppercase",marginBottom:8,display:"flex",alignItems:"center",gap:6}}>
              🌟 Top 15 Sunniest Cities (Annual Average PSH)
            </div>
            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden"}}>
              {topSunny.map((c,i)=>(
                <div key={i} onMouseDown={()=>handleSelect(c)} className="suggest-item"
                  style={{display:"flex",alignItems:"center",gap:10,padding:"8px 12px",cursor:"pointer",
                    borderBottom:i<topSunny.length-1?`1px solid ${C.border}22`:"none"}}>
                  <span style={{fontFamily:"'JetBrains Mono'",fontSize:12,color:i<3?C.amber:C.muted,fontWeight:700,minWidth:22,textAlign:"right"}}>
                    {i===0?"🥇":i===1?"🥈":i===2?"🥉":`${i+1}`}
                  </span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,color:C.text,fontWeight:600}}>{c.city}</div>
                    <div style={{fontSize:10,color:C.muted}}>{c.country}</div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <div className="rank-bar" style={{width:80,height:5,background:C.border,borderRadius:3,overflow:"hidden"}}>
                      <div style={{width:`${(c.avg/10)*100}%`,height:"100%",background:ratingColor[c.rating]||C.amber,borderRadius:3}}/>
                    </div>
                    <span style={{fontFamily:"'JetBrains Mono'",fontSize:13,color:C.amber,fontWeight:700,minWidth:32}}>{c.avg}</span>
                    <span style={{fontSize:10,color:ratingColor[c.rating]||C.muted,fontWeight:700,minWidth:72}}>{c.rating}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <div>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:15,fontWeight:700,color:C.green,textTransform:"uppercase",marginBottom:8}}>☀️ Best Summer Production</div>
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden"}}>
                {topSummer.map((c,i)=>(
                  <div key={i} onMouseDown={()=>handleSelect(c)} className="suggest-item"
                    style={{display:"flex",alignItems:"center",gap:8,padding:"7px 10px",cursor:"pointer",borderBottom:i<topSummer.length-1?`1px solid ${C.border}22`:"none"}}>
                    <span style={{fontSize:10,color:C.muted,fontFamily:"'JetBrains Mono'",minWidth:16}}>{i+1}</span>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:12,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{c.city}</div>
                      <div style={{fontSize:10,color:C.muted}}>{c.country}</div>
                    </div>
                    <span style={{fontFamily:"'JetBrains Mono'",fontSize:12,color:C.green,fontWeight:700}}>{c.summer}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:15,fontWeight:700,color:C.sky,textTransform:"uppercase",marginBottom:8}}>❄️ Best Winter Production</div>
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden"}}>
                {topWinter.map((c,i)=>(
                  <div key={i} onMouseDown={()=>handleSelect(c)} className="suggest-item"
                    style={{display:"flex",alignItems:"center",gap:8,padding:"7px 10px",cursor:"pointer",borderBottom:i<topWinter.length-1?`1px solid ${C.border}22`:"none"}}>
                    <span style={{fontSize:10,color:C.muted,fontFamily:"'JetBrains Mono'",minWidth:16}}>{i+1}</span>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:12,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{c.city}</div>
                      <div style={{fontSize:10,color:C.muted}}>{c.country}</div>
                    </div>
                    <span style={{fontFamily:"'JetBrains Mono'",fontSize:12,color:C.sky,fontWeight:700}}>{c.winter}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:8,padding:"10px 14px",fontSize:12,color:C.mutedLight,lineHeight:1.7}}>
            💡 <strong style={{color:C.sky}}>How to use rankings:</strong> The Annual Average PSH is the number to use in most calculators. Use Winter Low for conservative battery sizing (worst case). Use Summer Peak for estimating maximum possible production and surplus for export.
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

/* ══════════════════════════════════════════════════════════
   JOURNEY KICKSTARTER
══════════════════════════════════════════════════════════ */
function JourneyKickstarter({onNavigateToCalc,onClose,initialState,onGoHome}) {
  const [selected,setSelected]=useState(initialState?.id||null);
  const [started,setStarted]=useState(initialState?.started||false);
  const [step,setStep]=useState(initialState?.step||0);
  // sessionId ties all saves within this journey start to one project.
  // Restored state reuses the same sessionId; a brand-new Start generates a fresh one.
  const [sessionId]=useState(()=>initialState?.sessionId||null);
  const [activeSessionId,setActiveSessionId]=useState(initialState?.sessionId||null);
  const journey=JOURNEYS.find(j=>j.id===selected);
  const detailRef=useRef(null);
  const sequenceRef=useRef(null);

  useEffect(()=>{
    if(selected&&!started&&detailRef.current){
      setTimeout(()=>detailRef.current?.scrollIntoView({behavior:"smooth",block:"center"}),60);
    }
  },[selected,started]);

  useEffect(()=>{
    if(initialState?.started&&sequenceRef.current){
      setTimeout(()=>sequenceRef.current?.scrollIntoView({behavior:"smooth",block:"center"}),120);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  const handleStart=()=>{
    // Generate a fresh sessionId each time "Start Journey" is clicked
    const newSid=`sess_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;
    setActiveSessionId(newSid);
    setStarted(true);
  };

  const snapshot=()=>({
    id:selected,step,started:true,
    sessionId:activeSessionId,
    journeyTitle:journey?.title||`Solar Journey`,
  });

  if(!started) return (
    <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:28,maxWidth:800,margin:"0 auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}>
            <span style={{fontSize:28}}>🚀</span>
            <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:26,fontWeight:800,color:C.text,margin:0,textTransform:"uppercase"}}>Solar Journey Kickstarter</h3>
          </div>
          <p style={{color:C.muted,fontSize:14,margin:0}}>Select your goal and get a step-by-step calculator sequence tailored to your needs.</p>
        </div>
        {onClose&&<button onClick={onClose} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:20}}>×</button>}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:12,marginBottom:20}}>
        {JOURNEYS.map(j=>(
          <div key={j.id} onClick={()=>setSelected(j.id)}
            style={{padding:20,borderRadius:10,cursor:"pointer",border:`2px solid ${selected===j.id?j.color:C.border}`,
              background:selected===j.id?`${j.color}15`:C.cardAlt,transition:"all .2s"}}>
            <div style={{marginBottom:8}}><Icon id={j.icon} size={28}/></div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:16,fontWeight:700,color:selected===j.id?j.color:C.text,textTransform:"uppercase",marginBottom:4}}>{j.title}</div>
            <div style={{fontSize:12,color:C.muted,lineHeight:1.5}}>{j.desc}</div>
          </div>
        ))}
      </div>
      {selected&&(
        <div ref={detailRef} style={{background:C.amberGlow,border:`1px solid ${C.amber}44`,borderRadius:8,padding:16,marginBottom:16}}>
          <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:15,color:C.amber,fontWeight:700,marginBottom:10,textTransform:"uppercase"}}>
            {JOURNEYS.find(j=>j.id===selected)?.title} — Your Sequence
          </div>
          {JOURNEYS.find(j=>j.id===selected)?.steps.map((s,i)=>(
            <div key={i} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}>
              <span style={{background:C.amber,color:"#000",width:20,height:20,borderRadius:"50%",display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,flexShrink:0,marginTop:1}}>{i+1}</span>
              <div>
                <div style={{fontSize:13,color:C.text,fontWeight:600,display:"flex",alignItems:"center",gap:6}}><Icon id={ALL_CALCS.find(c=>c.id===s.calcId)?.icon} size={14}/>{ALL_CALCS.find(c=>c.id===s.calcId)?.title}</div>
                <div style={{fontSize:12,color:C.muted}}>{s.note}</div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Btn onClick={handleStart} disabled={!selected} full>▶ Start Journey</Btn>
    </div>
  );

  return (
    <div ref={sequenceRef} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:28,maxWidth:800,margin:"0 auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{display:"inline-flex",alignItems:"center"}}><Icon id={journey?.icon} size={24}/></span>
          <div>
            <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:20,fontWeight:800,color:journey?.color,textTransform:"uppercase"}}>{journey?.title}</div>
            <div style={{fontSize:12,color:C.muted}}>Step {step+1} of {journey?.steps.length}</div>
          </div>
        </div>
        <div style={{display:"flex",gap:6,alignItems:"center"}}>
          <Btn onClick={()=>{setStarted(false);setStep(0);setActiveSessionId(null);}} variant="ghost" sm>← Change Goal</Btn>
          {onClose&&(
            <button onClick={onClose}
              title="Exit Journey"
              style={{display:"flex",alignItems:"center",gap:5,padding:"5px 10px",borderRadius:6,
                border:`1px solid ${C.border}`,background:"transparent",
                color:C.muted,cursor:"pointer",fontSize:12,fontFamily:"'Barlow',sans-serif",
                transition:"color .15s,border-color .15s"}}
              onMouseEnter={e=>{e.currentTarget.style.color=C.red;e.currentTarget.style.borderColor=C.red;}}
              onMouseLeave={e=>{e.currentTarget.style.color=C.muted;e.currentTarget.style.borderColor=C.border;}}>
              <Icon id="ban" size={13}/> Exit
            </button>
          )}
        </div>
      </div>
      <div style={{display:"flex",gap:4,marginBottom:20}}>
        {journey?.steps.map((_,i)=>(
          <div key={i} onClick={()=>setStep(i)} style={{flex:1,height:4,borderRadius:2,cursor:"pointer",
            background:i<=step?journey.color:C.border,transition:"background .2s"}}/>
        ))}
      </div>
      {journey?.steps.map((s,i)=>(
        <div key={i} className={`journey-step ${i<step?"completed":""} ${i===step?"active":""}`}
          style={{display:"flex",gap:12,marginBottom:8,padding:12,borderRadius:8,
            border:`1px solid ${i===step?journey.color:C.border}`,
            background:i===step?`${journey.color}15`:i<step?C.cardAlt:C.cardAlt,
            opacity:i>step?.5:1}}>
          <div style={{width:24,height:24,borderRadius:"50%",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",
            background:i<step?journey.color:i===step?journey.color:"transparent",border:`2px solid ${i===step||i<step?journey.color:C.border}`,fontSize:11,fontWeight:700,color:i<=step?"#000":C.muted}}>
            {i<step?"✓":i+1}
          </div>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:600,color:i===step?C.text:i<step?C.mutedLight:C.muted}}>
              {ALL_CALCS.find(c=>c.id===s.calcId)?.icon} {ALL_CALCS.find(c=>c.id===s.calcId)?.title}
            </div>
            <div style={{fontSize:12,color:C.muted,marginTop:2}}>{s.note}</div>
          </div>
          {i===step&&<Btn onClick={()=>{onNavigateToCalc(s.calcId,snapshot());}} sm>Open →</Btn>}
          {i<step&&<Btn onClick={()=>onNavigateToCalc(s.calcId,snapshot())} variant="ghost" sm>Revisit</Btn>}
        </div>
      ))}
      <div style={{display:"flex",gap:8,marginTop:16,flexWrap:"wrap",alignItems:"center"}}>
        {step>0&&<Btn onClick={()=>setStep(s=>s-1)} variant="ghost">← Previous</Btn>}
        {step<(journey?.steps.length||1)-1&&<Btn onClick={()=>setStep(s=>s+1)}>Next Step →</Btn>}
        {/* Spacer pushes Exit to the right */}
        <div style={{flex:1}}/>
        {onClose&&step<(journey?.steps.length||1)-1&&(
          <button onClick={onClose}
            style={{display:"flex",alignItems:"center",gap:5,padding:"5px 12px",borderRadius:6,
              border:`1px solid ${C.border}`,background:"transparent",
              color:C.muted,cursor:"pointer",fontSize:12,fontFamily:"'Barlow',sans-serif",
              transition:"color .15s,border-color .15s"}}
            onMouseEnter={e=>{e.currentTarget.style.color=C.red;e.currentTarget.style.borderColor=C.red;}}
            onMouseLeave={e=>{e.currentTarget.style.color=C.muted;e.currentTarget.style.borderColor=C.border;}}>
            <Icon id="ban" size={13}/> Exit Journey
          </button>
        )}
        {step===(journey?.steps.length||1)-1&&(
          <div style={{flex:1,display:"flex",flexDirection:"column",gap:8}}>
            <div style={{background:`${C.green}15`,border:`1px solid ${C.green}44`,borderRadius:8,padding:"10px 14px",fontSize:13,color:C.green,textAlign:"center"}}>
              🎉 All steps complete! Your results have been saved to your journey project.
            </div>
            <div style={{display:"flex",gap:8}}>
              <Btn onClick={()=>{setStarted(false);setStep(0);setActiveSessionId(null);}} variant="outline">🔁 Start New Journey</Btn>
              {onGoHome&&<Btn onClick={onGoHome} style={{flex:1,background:C.green,color:"#fff",border:"none"}}>🏁 End Journey → Go Home</Btn>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   SCROLL TO TOP BUTTON
══════════════════════════════════════════════════════════ */
function ScrollToTopBtn() {
  const [vis,setVis]=useState(false);
  useEffect(()=>{
    const onScroll=()=>{
      const scrolled=window.scrollY;
      const total=document.body.scrollHeight-window.innerHeight;
      setVis(total>200&&scrolled/total>0.5);
    };
    window.addEventListener("scroll",onScroll,{passive:true});
    return()=>window.removeEventListener("scroll",onScroll);
  },[]);
  if(!vis)return null;
  return (
    <button
      onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}
      title="Back to top"
      style={{
        position:"fixed",bottom:28,right:28,zIndex:500,
        width:44,height:44,borderRadius:"50%",border:"none",
        background:`${C.amber}99`,color:"#ffffff",
        fontSize:18,cursor:"pointer",
        display:"flex",alignItems:"center",justifyContent:"center",
        boxShadow:"0 4px 16px #00000055",
        transition:"opacity .25s,transform .25s",
        fontWeight:700,lineHeight:1,
      }}
      onMouseEnter={e=>e.currentTarget.style.background=C.amber}
      onMouseLeave={e=>e.currentTarget.style.background=`${C.amber}99`}
    >↑</button>
  );
}

/* ══════════════════════════════════════════════════════════
   PROJECT CANVAS
══════════════════════════════════════════════════════════ */
function ProjectCanvas({project,onUpdateOrder,onRemoveCard,onNavigateToCalc}) {
  const [cards,setCards]=useState(project.cards||[]);
  const [dragIdx,setDragIdx]=useState(null);
  const [overIdx,setOverIdx]=useState(null);
  const [confirmNav,setConfirmNav]=useState(null);

  useEffect(()=>setCards(project.cards||[]),[project]);

  const handleDragStart=(i)=>{setDragIdx(i);};
  const handleDragOver=(e,i)=>{e.preventDefault();setOverIdx(i);};
  const handleDrop=(i)=>{
    if(dragIdx===null||dragIdx===i){setDragIdx(null);setOverIdx(null);return;}
    const nc=[...cards];const [rm]=nc.splice(dragIdx,1);nc.splice(i,0,rm);
    setCards(nc);onUpdateOrder(nc);setDragIdx(null);setOverIdx(null);
  };
  const handleDblClick=(card)=>setConfirmNav(card);

  const meta=(id)=>ALL_CALCS.find(c=>c.id===id);
  const fmtDate=(ts)=>new Date(ts).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});

  return (
    <div>
      {confirmNav&&(
        <div className="modal-backdrop" onClick={()=>setConfirmNav(null)}>
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:24,maxWidth:360,width:"100%"}}>
            <div style={{fontSize:14,color:C.text,marginBottom:16,lineHeight:1.6}}>
              Open <strong style={{color:C.amber}}>{meta(confirmNav.calcId)?.title}</strong> and continue editing?
            </div>
            <div style={{display:"flex",gap:8}}>
              <Btn onClick={()=>{onNavigateToCalc(confirmNav.calcId);setConfirmNav(null);}} full>Go to Calculator</Btn>
              <Btn onClick={()=>setConfirmNav(null)} variant="ghost">Cancel</Btn>
            </div>
          </div>
        </div>
      )}

      {cards.length===0?(
        <div style={{textAlign:"center",padding:"48px 24px",color:C.muted,fontSize:14}}>
          <div style={{fontSize:40,marginBottom:12}}><Icon id="clipboard" size={24} color={C.amber}/></div>
          No saved results yet. Run any calculator and click "Save to Project".
        </div>
      ):(
        <div>
          <div style={{fontSize:11,color:C.muted,marginBottom:12,textAlign:"center"}}>Drag cards to reorder · Double-click to navigate to calculator</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:12}}>
            {cards.map((card,i)=>(
              <div key={card.id} className={`drag-card${dragIdx===i?" dragging":""}${overIdx===i&&dragIdx!==i?" drop-target":""}`}
                draggable
                onDragStart={()=>handleDragStart(i)}
                onDragOver={e=>handleDragOver(e,i)}
                onDragLeave={()=>setOverIdx(null)}
                onDrop={()=>handleDrop(i)}
                onDragEnd={()=>{setDragIdx(null);setOverIdx(null);}}
                onDoubleClick={()=>handleDblClick(card)}
                style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:16,position:"relative"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                  <div>
                    <div style={{fontSize:18,marginBottom:4}}>{meta(card.calcId)?.icon||"📊"}</div>
                    <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:14,fontWeight:700,color:C.amber,textTransform:"uppercase"}}>{card.calcTitle}</div>
                    <div style={{fontSize:11,color:C.muted,marginTop:2}}>{fmtDate(card.savedAt)}</div>
                  </div>
                  <button onClick={()=>{const nc=cards.filter((_,j)=>j!==i);setCards(nc);onRemoveCard(card.id);}}
                    style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:16,lineHeight:1,padding:2}}
                    title="Remove card">×</button>
                </div>
                {/* Rich detail section */}
                {card.result&&(
                  <div style={{borderTop:`1px solid ${C.border}`,paddingTop:10,marginTop:2}}>
                    {card.result.details?.type==='table'?(
                      <>
                        {card.result.details.title&&<div style={{fontSize:10,color:C.muted,fontWeight:700,textTransform:'uppercase',letterSpacing:'.06em',marginBottom:6}}>{card.result.details.title}</div>}
                        <div style={{overflowX:'auto'}}>
                          <table style={{width:'100%',borderCollapse:'collapse',fontSize:11}}>
                            <thead>
                              <tr>{card.result.details.cols.map(h=>(
                                <th key={h} style={{padding:'3px 6px',textAlign:'left',color:C.muted,fontWeight:700,borderBottom:`1px solid ${C.border}`,whiteSpace:'nowrap'}}>{h}</th>
                              ))}</tr>
                            </thead>
                            <tbody>{card.result.details.rows.map((row,ri)=>(
                              <tr key={ri} style={{borderBottom:`1px solid ${C.border}22`}}>
                                {row.map((cell,ci)=>(
                                  <td key={ci} style={{padding:'3px 6px',color:ci===0?C.text:C.sky,fontFamily:ci>0?"'JetBrains Mono',monospace":'inherit',whiteSpace:'nowrap'}}>{cell}</td>
                                ))}
                              </tr>
                            ))}</tbody>
                          </table>
                        </div>
                      </>
                    ):card.result.details?.type==='params'?(
                      <div>
                        {card.result.details.rows.map(([label,val],ri)=>(
                          <div key={ri} style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',fontSize:12,padding:'2px 0',borderBottom:`1px solid ${C.border}22`,gap:8}}>
                            <span style={{color:C.muted,flexShrink:0}}>{label}</span>
                            <span style={{color:C.sky,fontFamily:"'JetBrains Mono',monospace",fontSize:11,textAlign:'right'}}>{val}</span>
                          </div>
                        ))}
                      </div>
                    ):(
                      /* fallback: show top 4 numeric keys */
                      Object.entries(card.result).filter(([k])=>!['details','rawLoad','basePanels','battPanels','groups','note'].includes(k)&&typeof card.result[k]!=='object').slice(0,4).map(([k,v])=>(
                        <div key={k} style={{display:'flex',justifyContent:'space-between',fontSize:12,padding:'2px 0',borderBottom:`1px solid ${C.border}22`}}>
                          <span style={{color:C.muted,textTransform:'capitalize'}}>{k.replace(/([A-Z])/g,' $1')}</span>
                          <span style={{color:C.sky,fontFamily:"'JetBrains Mono'",fontSize:11}}>{typeof v==='number'?v.toLocaleString():String(v)}</span>
                        </div>
                      ))
                    )}
                    {/* Summary narrative */}
                    {(()=>{const s=generateSummary(card.calcId,card.result);return s?(
                      <div style={{marginTop:10,paddingTop:8,borderTop:`1px solid ${C.border}22`,fontSize:11,color:C.mutedLight,lineHeight:1.65,fontStyle:'italic'}}>
                        {s}
                      </div>
                    ):null;})()}
                  </div>
                )}
                <div style={{position:"absolute",top:8,right:30,fontSize:10,color:C.border}}>⠿</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   SUMMARY BANK — deterministic, value-driven narrative text
   Returns a 2–4 sentence plain string for each calcId.
══════════════════════════════════════════════════════════ */
function generateSummary(calcId, result) {
  if (!result) return "";
  const n = v => Number(v).toLocaleString();

  switch (calcId) {

    case "load": {
      const wh = Number(result.wh) || 0;
      const peak = Number(result.peak) || 0;
      const profile =
        wh < 500   ? "very small off-grid load typical of a boat, shed, or basic camping setup" :
        wh < 1500  ? "compact load profile suitable for an RV, van, or small cabin" :
        wh < 3500  ? "moderate daily load consistent with a well-managed off-grid cabin or efficient small home" :
        wh < 7000  ? "medium household load typical of a 2–3 bedroom home with standard appliances" :
        wh < 14000 ? "high daily consumption typical of a larger home or property with heavy appliances" :
                     "very high load — consider auditing for energy-saving opportunities before sizing your system";
      const peakNote =
        peak < 500  ? "Peak demand is low, so a modest inverter will suffice." :
        peak < 2000 ? `Peak draw of ${n(peak)}W means a 2,000–3,000W inverter should handle simultaneous loads comfortably.` :
        peak < 5000 ? `A peak demand of ${n(peak)}W requires a properly rated inverter — factor in motor startup surges when selecting.` :
                     `Peak demand of ${n(peak)}W is substantial; ensure your inverter has both the continuous and surge capacity to match.`;
      return `Your system draws ${n(wh)} Wh per day — a ${profile}. ${peakNote} Use this daily figure as the primary input for battery bank and solar panel sizing.`;
    }

    case "battery": {
      const ah = Number(result.ah) || 0;
      const kwh = Number(result.kwh) || 0;
      const rec = Number(result.rec) || 0;
      const d = result.details?.rows || [];
      const chemRow = d.find(r => r[0] === 'Battery Chemistry');
      const dodRow  = d.find(r => r[0] === 'Depth of Discharge');
      const autoRow = d.find(r => r[0] === 'Autonomy');
      const chem = chemRow ? chemRow[1] : "";
      const isLi = chem.toLowerCase().includes("lithium") || chem.toLowerCase().includes("lifepo");
      const autoText = autoRow ? autoRow[1] : "";
      const profile =
        ah < 100  ? "compact storage suitable for essential loads only" :
        ah < 200  ? "practical capacity for a well-managed off-grid cabin or backup system" :
        ah < 400  ? "solid bank for a full off-grid home or extended autonomy" :
                    "large bank suited to high-consumption off-grid living or multi-day cloudy period resilience";
      const chemNote = isLi
        ? `LiFePO4 chemistry is the right choice here — it delivers reliable depth of discharge with a lifespan of 2,000–6,000+ cycles and no maintenance overhead.`
        : `Lead-acid batteries at this capacity require periodic maintenance and the 50% DoD limit means you need roughly twice the rated Ah of a lithium bank for the same usable energy.`;
      return `Your battery bank requires ${n(Math.ceil(ah))} Ah (${kwh} kWh) of usable capacity — ${profile}. The recommended bank size of ${n(rec)} Ah accounts for rounding to a standard configuration${autoText ? ` and provides ${autoText} of autonomy without solar input` : ""}. ${chemNote}`;
    }

    case "panels": {
      const total = Number(result.total) || 0;
      const totalW = Number(result.totalW) || 0;
      const dailyKwh = Number(result.dailyKwh) || 0;
      const d = result.details?.rows || [];
      const sunRow = d.find(r => r[0] === 'Peak Sun Hours');
      const effRow = d.find(r => r[0] === 'System Efficiency');
      const profile =
        total <= 2  ? "micro-system for targeted loads like lighting or device charging" :
        total <= 6  ? "compact array well-suited to an RV, van, or small cabin" :
        total <= 12 ? "mid-size residential array for a moderately efficient home or off-grid property" :
        total <= 24 ? "substantial array capable of powering a full household" :
                      "large array — verify roof space and consider string inverter or microinverter topology";
      const effNote = effRow ? ` System efficiency is set at ${effRow[1]}, which accounts for wiring losses, inverter conversion, temperature derating, and soiling.` : "";
      return `Your system needs ${total} panels (${n(totalW)}W array) — a ${profile}. At these settings the array will generate approximately ${dailyKwh} kWh on a typical day.${effNote} Always add 10–20% buffer panels if shading or seasonal dips in sun hours are a concern.`;
    }

    case "ctrl": {
      const rec = Number(result.rec) || 0;
      const margin = Number(result.withMargin) || 0;
      const totalW = Number(result.totalW) || 0;
      const sizeNote =
        rec <= 20  ? "a compact controller appropriate for small RV or cabin arrays" :
        rec <= 40  ? "a mid-range controller suited to most residential and off-grid systems" :
        rec <= 80  ? "a high-capacity controller necessary for large arrays" :
                     "a heavy-duty industrial-grade controller — consider splitting into parallel strings if installation is complex";
      return `Your array of ${n(totalW)}W requires a minimum ${margin}A controller after applying the NEC 125% safety margin, so a ${rec}A MPPT controller is recommended — ${sizeNote}. Always select MPPT over PWM for arrays where the panel voltage significantly exceeds battery voltage; MPPT typically recovers 25–30% more energy, especially in cooler or partially cloudy conditions. Verify the controller's maximum input voltage against your panel string's open-circuit voltage (Voc) before purchasing.`;
    }

    case "inv": {
      const size = Number(result.size) || 0;
      const contReq = Number(result.contReq) || 0;
      const surgeReq = Number(result.surgeReq) || 0;
      const d = result.details?.rows || [];
      const surgeRow = d.find(r => r[0] === 'Surge Multiplier');
      const surgeLabel = surgeRow ? surgeRow[1] : "";
      const profile =
        size <= 1000 ? "compact inverter suitable for lighting, electronics, and small appliances" :
        size <= 3000 ? "mid-range inverter able to run most household appliances including refrigerators" :
        size <= 6000 ? "powerful inverter capable of handling heavy loads including well pumps and small air conditioners" :
                       "high-capacity inverter suited to whole-home backup or large off-grid systems";
      const surgeNote = surgeLabel && !surgeLabel.includes("None")
        ? ` Motor loads (${surgeLabel.split('(')[1]?.replace(')', '') || surgeLabel}) demand ${n(surgeReq)}W at startup, which is the binding constraint here — your inverter's surge rating must exceed this figure.`
        : "";
      return `A ${n(size)}W pure sine wave inverter is recommended — ${profile}.${surgeNote} The continuous rating of ${n(contReq)}W (load × 1.2 overhead) ensures headroom for simultaneous appliance operation without thermal throttling. Always choose pure sine wave over modified sine wave to protect sensitive electronics, variable-speed motors, and medical equipment.`;
    }

    case "tilt": {
      const tilt = Number(result.tilt) || 0;
      const orient = result.orient || "South";
      const hemi = result.hemi || "Northern";
      const d = result.details?.rows || [];
      const goalRow = d.find(r => r[0] === 'Orientation Goal');
      const goal = goalRow ? goalRow[1] : "Year-Round";
      const tiltNote =
        tilt < 10  ? "This shallow angle maximises summer production and ensures rain naturally cleans panel surfaces." :
        tilt < 25  ? "This moderate tilt balances year-round performance with minimal wind loading on the mounting structure." :
        tilt < 45  ? "This mid-range tilt is the most common residential angle, striking a balance across all seasons." :
        tilt < 60  ? "This steeper angle prioritises winter capture when the sun arc is lowest, ideal for high-latitude locations." :
                     "This steep angle is optimised for winter sun at high latitudes — review wind load ratings on your mounting hardware.";
      return `For your location (${hemi} Hemisphere), panels should face ${orient} at a ${tilt}° tilt, optimised for ${goal} performance. ${tiltNote} If a fixed mount is not adjustable, this angle represents the best annual compromise; a two-position seasonal adjustment (flatter in summer, steeper in winter) can add 5–10% annual yield.`;
    }

    case "annual": {
      const daily = Number(result.daily) || 0;
      const monthly = Number(result.monthly) || 0;
      const annual = Number(result.annual) || 0;
      const peakW = Number(result.peakW) || 0;
      const usHomeAvg = 10500; // kWh/yr US average
      const offset = annual > 0 ? Math.round((annual / usHomeAvg) * 100) : 0;
      const profile =
        annual < 1000  ? "modest output — well-matched to targeted off-grid or backup loads" :
        annual < 4000  ? "solid generation for an efficient small home or off-grid property" :
        annual < 9000  ? "strong output covering much or all of a typical household's annual needs" :
        annual < 20000 ? "high generation suited to energy-intensive homes, EV charging, or small commercial use" :
                         "very high output — review grid export or storage options to utilise surplus production";
      return `Your ${n(peakW)}W array is projected to generate ${daily} kWh/day, ${n(monthly)} kWh/month, and ${n(annual)} kWh/year — ${profile}. This represents approximately ${offset}% of the US average household consumption of 10,500 kWh/yr. Actual output will vary with real-world shading, soiling, temperature, and seasonal sun hour variation; budget for ±15% year-on-year.`;
    }

    case "chargetime": {
      const hrs = Number(result.hrs) || 0;
      const calDays = Number(result.calDays) || 0;
      const effectiveW = Number(result.effectiveW) || 0;
      const d = result.details?.rows || [];
      const ctrlRow = d.find(r => r[0] === 'Controller Type');
      const ctrl = ctrlRow ? ctrlRow[1] : "MPPT";
      const profile =
        hrs < 3  ? "fast charge — your array substantially oversizes the daily demand, giving good resilience to cloudy days" :
        hrs < 5  ? "healthy charge window — your array is well-matched to the battery, fully replenishing on a typical sunny day" :
        hrs < 7  ? "tight charge window — on short winter days you may not fully recharge; consider adding a panel or two" :
                   "extended charge time — your array is undersized for this battery; you risk persistent partial-state-of-charge, which shortens battery life";
      const ctrlNote = ctrl === "PWM"
        ? " Note: switching to an MPPT controller could reduce effective charge time by 20–30% from the same array."
        : "";
      return `With ${n(effectiveW)}W of effective charging power, your battery will need ${hrs} peak sun hours to fully replenish — ${profile}. This translates to ${calDays} calendar day${calDays!==1?"s":""} of full sun to complete a charge cycle.${ctrlNote} For off-grid systems, aim to keep the battery above 20% state-of-charge; a partial daily recharge is acceptable as long as the deficit is recovered within 2–3 days.`;
    }

    case "cable": {
      const gauge = result.gauge || "";
      const vda = Number(result.vda) || 0;
      const ampacity = Number(result.ampacity) || 0;
      const d = result.details?.rows || [];
      const voltRow = d.find(r => r[0] === 'System Voltage');
      const lenRow  = d.find(r => r[0] === 'One-Way Length');
      const ampRow  = d.find(r => r[0] === 'Max Current');
      const isOversized = result.note && result.note.includes("⚠️");
      const safetyNote = isOversized
        ? ` ⚠️ The calculated gauge's ampacity rating is below your load current — upsize to the next gauge for safe continuous operation.`
        : ` The ${gauge} ampacity rating of ${n(ampacity)}A provides adequate headroom above your load.`;
      return `For a ${voltRow?voltRow[1]:'DC'} system running ${ampRow?ampRow[1]:'the specified'} over ${lenRow?lenRow[1]:'this run'}, ${gauge} copper cable is required to keep voltage drop within the ${vda}V limit.${safetyNote} Voltage drop directly reduces the power delivered to your loads and increases heat in the wire — always use the minimum calculated gauge or larger, never smaller. Use tinned marine-grade copper for outdoor or damp environments.`;
    }

    case "roi": {
      const payback = result.payback;
      const roi = Number(result.roi) || 0;
      const profit = Number(result.profit) || 0;
      const net = Number(result.net) || 0;
      const d = result.details?.rows || [];
      const currRow = d.find(r => r[0].includes('System Cost'));
      const curr = currRow ? currRow[1].split(' ')[0] : "USD";
      const paybackNum = Number(String(payback).replace('>','')) || 0;
      const rating =
        paybackNum <= 6  ? "an excellent return — placing this investment ahead of most fixed-income instruments" :
        paybackNum <= 10 ? "a strong return typical of well-sited residential solar systems" :
        paybackNum <= 15 ? "a moderate return — still positive over the system lifespan but sensitive to electricity price changes" :
                           "a longer payback horizon; review incentives, reduce system cost, or verify electricity price assumptions";
      return `After ${curr} ${n(net)} net investment, the system is projected to pay back in ${payback} year${paybackNum!==1?"s":""} — ${rating}. Over the system lifespan, total net profit is estimated at ${curr} ${n(profit)}, representing a ${roi}% return on investment. These figures compound both panel degradation (~0.5–1%/yr) and electricity price inflation, so actual performance will track closely with local utility rate trends.`;
    }

    case "cost": {
      const low = Number(result.low) || 0;
      const mid = Number(result.mid) || 0;
      const high = Number(result.high) || 0;
      const d = result.details?.rows || [];
      const typeRow = d.find(r => r[0] === 'System Type');
      const sizeRow = d.find(r => r[0] === 'System Size');
      const type = typeRow ? typeRow[1] : "solar";
      const size = sizeRow ? sizeRow[1] : "this";
      const spread = high - low;
      const spreadNote = spread > 5000
        ? "The wide cost range reflects significant regional variation in labour rates and permitting costs."
        : "The relatively narrow range suggests consistent market pricing for this system size.";
      return `A ${size} ${type} system is estimated to cost between $${n(low)} (budget) and $${n(high)} (premium), with a mid-range budget of $${n(mid)} being the most realistic planning figure. ${spreadNote} These figures include equipment and professional installation but exclude government incentives, rebates, or tax credits, which can reduce net cost by 20–40% in many jurisdictions. Always obtain at least three installer quotes before committing.`;
    }

    case "layout": {
      const total = Number(result.total) || 0;
      const cols  = Number(result.cols) || 0;
      const rows  = Number(result.rows) || 0;
      const kw    = Number(result.kw) || 0;
      const d = result.details?.rows || [];
      const roofRow = d.find(r => r[0] === 'Roof Area');
      const roof = roofRow ? roofRow[1] : "the specified roof area";
      const profile =
        total < 6   ? "compact rooftop installation with straightforward single-string wiring" :
        total < 16  ? "standard residential layout suitable for a string inverter or two strings" :
        total < 30  ? "larger array that may benefit from microinverters or DC optimisers to manage shade and mismatch" :
                      "commercial-scale layout — engage a structural engineer to verify roof load capacity";
      return `${roof} accommodates a ${cols}×${rows} grid of ${total} panels, yielding a ${kw} kW DC array — ${profile}. This is a theoretical maximum fit; allow 3–6 inches between panels for airflow, thermal expansion, and racking hardware, which will reduce the practical count slightly. Verify that the roof can bear the combined weight of panels (~20 kg each) and mounting system before procurement.`;
    }

    case "power": {
      const dailyWh = Number(result.dailyWh) || 0;
      const always = result.groups?.always || [];
      const mostOfDay = result.groups?.mostOfDay || [];
      const topNames = [...always, ...mostOfDay].slice(0,3).map(a=>a.name).join(", ");
      const profile =
        dailyWh < 1000  ? "very modest energy budget — prioritise LED lighting, phone charging, and a small 12V fridge" :
        dailyWh < 3000  ? "practical energy budget covering essential off-grid needs comfortably" :
        dailyWh < 7000  ? "generous budget capable of running a typical home's core appliances continuously" :
                          "high-output system with capacity to run most household loads without significant rationing";
      const topNote = topNames
        ? ` Appliances that can run most or all day include: ${topNames}.`
        : "";
      return `Your system generates ${n(dailyWh)} Wh per day — a ${profile}.${topNote} Energy-intensive appliances (electric water heaters, dryers, air conditioners) will require careful scheduling or remain impractical without significantly expanding the array. Focus first on high-use, low-wattage loads for the best efficiency-to-comfort ratio.`;
    }

    case "sunlight": {
      const avg = Number(result.avg) || 0;
      const d = result.details?.rows || [];
      const locRow    = d.find(r => r[0] === 'Location');
      const ratingRow = d.find(r => r[0] === 'Solar Potential');
      const summerRow = d.find(r => r[0] === 'Summer Peak');
      const winterRow = d.find(r => r[0] === 'Winter Low');
      const loc    = locRow    ? locRow[1]    : "your location";
      const rating = ratingRow ? ratingRow[1] : "";
      const summer = summerRow ? summerRow[1] : "";
      const winter = winterRow ? winterRow[1] : "";
      const context =
        avg >= 6   ? "exceptional solar resource — one of the highest-yield regions globally" :
        avg >= 5   ? "excellent solar resource, comparable to the American Southwest or the Middle East" :
        avg >= 4   ? "good solar resource — similar to southern Europe, Australia, or the US Sunbelt" :
        avg >= 3   ? "moderate solar resource typical of northern Europe, the UK, or the Pacific Northwest" :
                     "low solar resource — system sizing must account for extended cloudy periods and large battery banks";
      const seasonNote = summer && winter
        ? ` Seasonal swing of ${summer} (summer) to ${winter} (winter) means your system should be sized against the winter figure for year-round reliability.`
        : "";
      return `${loc} receives an annual average of ${avg} peak sun hours per day — ${context}${ratingRow?` (${rating} potential)`:""}. ${seasonNote} Use the annual average for ROI calculations, but the winter low for off-grid battery and panel sizing to ensure you can meet loads during the worst-case months.`;
    }

    default:
      return "";
  }
}

function generateReportHTML(project) {
  const meta=(id)=>ALL_CALCS.find(c=>c.id===id);
  const fmtDate=(ts)=>new Date(ts).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"});

  const renderDetails=(result)=>{
    if(!result)return"<p style='color:#888;font-size:13px;padding:8px 0'>No results recorded.</p>";
    const d=result.details;
    if(d?.type==='table'){
      const hdr=d.cols.map(h=>`<th style="padding:6px 10px;text-align:left;background:#f0ebe0;font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#555">${h}</th>`).join('');
      const rows=d.rows.map(r=>`<tr>${r.map((c,i)=>`<td style="padding:5px 10px;font-size:12px;color:${i===0?'#222':'#1e3369'};font-family:${i>0?'monospace':'inherit'};border-bottom:1px solid #e8dfc8">${c}</td>`).join('')}</tr>`).join('');
      return`${d.title?`<div style="font-size:11px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">${d.title}</div>`:''}
        <table style="width:100%;border-collapse:collapse;border:1px solid #e0d5c0;margin-bottom:8px"><thead><tr>${hdr}</tr></thead><tbody>${rows}</tbody></table>`;
    }
    if(d?.type==='params'){
      const rows=d.rows.map(([label,val])=>`<tr>
        <td style="padding:5px 10px;color:#666;font-size:12px;width:45%;border-bottom:1px solid #f0e8d5">${label}</td>
        <td style="padding:5px 10px;font-family:monospace;font-size:12px;color:#15803d;font-weight:bold;border-bottom:1px solid #f0e8d5">${val}</td>
      </tr>`).join('');
      return`<table style="width:100%;border-collapse:collapse;border:1px solid #e0d5c0;margin-bottom:8px"><tbody>${rows}</tbody></table>`;
    }
    // Fallback: show scalar result values
    const rows=Object.entries(result).filter(([k])=>!['details','rawLoad','basePanels','battPanels','groups','note'].includes(k)&&typeof result[k]!=='object').slice(0,8)
      .map(([k,v])=>`<tr><td style="padding:5px 10px;color:#666;font-size:13px;text-transform:capitalize;border-bottom:1px solid #f0e8d5">${k.replace(/([A-Z])/g,' $1').trim()}</td><td style="padding:5px 10px;font-family:monospace;font-size:13px;color:#15803d;font-weight:bold;border-bottom:1px solid #f0e8d5">${typeof v==='number'?v.toLocaleString():String(v)}</td></tr>`).join('');
    return rows?`<table style="width:100%;border-collapse:collapse;border:1px solid #e0d5c0">${rows}</table>`:"<p style='color:#888;font-size:13px'>No numeric results.</p>";
  };

  const cardsHTML=project.cards.map(card=>{
    const m=meta(card.calcId);
    const RESULTS_LABELS={wh:'Daily Energy (Wh/day)',kwh:'Daily Energy (kWh/day)',peak:'Peak Power (W)',ah:'Required Capacity (Ah)',rec:'Recommended Bank (Ah)',total:'Panels Needed',totalW:'Array Power (Wp)',dailyKwh:'Est. Daily Generation (kWh)',withMargin:'Min Controller Amps (NEC)',size:'Recommended Inverter (W)',tilt:'Tilt Angle (°)',orient:'Orientation',annual:'Annual Production (kWh)',hrs:'Charge Time (PSH)',calDays:'Calendar Days',gauge:'Recommended AWG',payback:'Full Payback (yrs)',roi:'ROI (%)',profit:'Net Profit',low:'Low Estimate',mid:'Mid Estimate',high:'High Estimate',kw:'System Size (kW)',avg:'Peak Sun Hours (avg)',cols:'Panel Columns',rows:'Panel Rows'};
    const summaryRows=Object.entries(card.result||{}).filter(([k])=>RESULTS_LABELS[k]&&typeof card.result[k]!=='object').map(([k,v])=>`<tr><td style="padding:4px 10px;color:#555;font-size:12px;border-bottom:1px solid #f5eed8">${RESULTS_LABELS[k]||k}</td><td style="padding:4px 10px;font-family:monospace;font-size:12px;color:#c2410c;font-weight:bold;border-bottom:1px solid #f5eed8">${typeof v==='number'?v.toLocaleString():String(v)}</td></tr>`).join('');
    const summaryText=generateSummary(card.calcId,card.result);
    return `<div style="margin-bottom:28px;page-break-inside:avoid">
      <div style="background:#f8f4e8;border-left:4px solid #f97316;padding:10px 14px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center">
        <div style="font-size:14px;font-weight:700;color:#333;text-transform:uppercase;letter-spacing:.04em">${m?.icon||'📊'} ${card.calcTitle}</div>
        <div style="font-size:11px;color:#999">Saved: ${fmtDate(card.savedAt)}</div>
      </div>
      ${summaryRows?`<table style="width:100%;border-collapse:collapse;border:1px solid #e8dfc8;margin-bottom:10px;background:#fffdf7">${summaryRows}</table>`:''}
      ${summaryText?`<div style="background:#fefbf3;border:1px solid #e8dfc8;border-left:3px solid #f97316;border-radius:4px;padding:10px 14px;margin-bottom:10px;font-size:13px;color:#4a4a4a;line-height:1.75;font-style:italic">${summaryText}</div>`:''}
      <div style="margin-top:4px">${renderDetails(card.result)}</div>
    </div>`;
  }).join("");
  return `<!DOCTYPE html><html lang="en">
<head><meta charset="UTF-8"><title>Solar Report — ${project.name}</title>
<style>
  body{font-family:'Helvetica Neue',Arial,sans-serif;margin:0;padding:0;color:#333;background:#fff;}
  .header{background:linear-gradient(135deg,#1e3369,#162a55);color:#fff;padding:32px 40px;display:flex;justify-content:space-between;align-items:center;}
  .brand{font-size:24px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;}
  .brand span{color:#f97316;}
  .meta{text-align:right;font-size:13px;opacity:.8;}
  .body{padding:32px 40px;}
  .project-title{font-size:28px;font-weight:700;color:#15803d;margin:0 0 4px;}
  .project-sub{font-size:13px;color:#888;margin:0 0 24px;}
  .divider{border:none;border-top:2px solid #f97316;margin:24px 0;}
  .section-title{font-size:16px;font-weight:700;color:#15803d;text-transform:uppercase;letter-spacing:.04em;margin:0 0 14px;}
  .footer{background:#f5f0e8;padding:16px 40px;text-align:center;font-size:11px;color:#888;border-top:2px solid #e0d5c0;}
  @page{margin:1.2cm;size:A4;}
  @media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}
</style></head>
<body>
<div class="header">
  <div><div class="brand">Solar <span>Calculator</span> Pros</div><div style="font-size:12px;margin-top:4px;opacity:.7">solarcalculatorpros.com</div></div>
  <div class="meta">
    <div style="font-size:16px;font-weight:600">System Design Report</div>
    <div>Generated: ${new Date().toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})}</div>
  </div>
</div>
<div class="body">
  <div class="project-title">${project.name}</div>
  <div class="project-sub">Created ${fmtDate(project.createdAt)} · ${project.cards.length} Calculator Result${project.cards.length!==1?"s":""}</div>
  <hr class="divider"/>
  <div class="section-title">Calculator Results</div>
  ${cardsHTML||"<p style='color:#888'>No results saved to this project.</p>"}
  <hr class="divider"/>
  <div style="background:#fff8e1;border:1px solid #f9731630;border-radius:6px;padding:14px;font-size:12px;color:#666;line-height:1.6">
    <strong style="color:#c2410c">⚠️ Disclaimer:</strong> All results are estimates for educational and planning purposes only. Always consult a licensed electrical contractor and obtain permits before installing any solar system. Calculations are based on standard formulas and may differ from real-world conditions.
  </div>
</div>
<div class="footer">© ${new Date().getFullYear()} Solar Calculator Pros · solarcalculatorpros.com · All Rights Reserved · For informational purposes only</div>
</body></html>`;
}

function ReportActions({project,onToast}) {
  const [showCanvas,setShowCanvas]=useState(false);
  const [downloading,setDownloading]=useState(false);
  const [copyingImg,setCopyingImg]=useState(false);
  const [copyingTxt,setCopyingTxt]=useState(false);
  const reportRef=useRef(null);

  // ── jsPDF lazy loader ──────────────────────────────────────────────────────
  const loadJsPDF=()=>new Promise((resolve,reject)=>{
    if(window.jspdf){resolve(window.jspdf.jsPDF);return;}
    const s=document.createElement("script");
    s.src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    s.onload=()=>resolve(window.jspdf.jsPDF);
    s.onerror=()=>reject(new Error("jsPDF failed to load"));
    document.head.appendChild(s);
  });

  // ── html2canvas lazy loader ────────────────────────────────────────────────
  const loadHtml2canvas=()=>new Promise((resolve,reject)=>{
    if(window.html2canvas){resolve(window.html2canvas);return;}
    const s=document.createElement("script");
    s.src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
    s.onload=()=>resolve(window.html2canvas);
    s.onerror=()=>reject(new Error("html2canvas failed to load"));
    document.head.appendChild(s);
  });

  // ── Download as PDF using jsPDF ────────────────────────────────────────────
  const handleDownload=async()=>{
    if(downloading)return;
    setDownloading(true);
    try{
      const JsPDF=await loadJsPDF();
      const doc=new JsPDF({orientation:"portrait",unit:"mm",format:"a4"});
      const pageW=210,pageH=297,ml=18,mr=18,mt=20,usable=pageW-ml-mr;
      let y=mt;

      const checkPage=(need=10)=>{
        if(y+need>pageH-16){doc.addPage();y=mt;}
      };

      // ── Header bar ──
      doc.setFillColor(28,13,0);
      doc.rect(0,0,pageW,22,"F");
      doc.setFont("helvetica","bold");
      doc.setFontSize(14);
      doc.setTextColor(249,115,22);
      doc.text("Solar Calculator Pros",ml,13);
      doc.setFont("helvetica","normal");
      doc.setFontSize(8);
      doc.setTextColor(200,160,120);
      doc.text("solarcalculatorpros.com",ml,18);
      doc.setTextColor(200,160,120);
      doc.text(`System Design Report  ·  ${new Date().toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})}`,pageW-mr,18,{align:"right"});

      y=30;

      // ── Project name ──
      doc.setFont("helvetica","bold");
      doc.setFontSize(18);
      doc.setTextColor(21,128,61);
      doc.text(project.name,ml,y);
      y+=6;
      doc.setFont("helvetica","normal");
      doc.setFontSize(9);
      doc.setTextColor(120,113,108);
      doc.text(`${project.cards.length} Calculator Result${project.cards.length!==1?"s":""}  ·  Created ${new Date(project.createdAt).toLocaleDateString()}`,ml,y);
      y+=5;

      // ── Orange rule ──
      doc.setDrawColor(249,115,22);
      doc.setLineWidth(0.6);
      doc.line(ml,y,pageW-mr,y);
      y+=8;

      const meta=(id)=>ALL_CALCS.find(c=>c.id===id);
      const LABELS={wh:"Daily Energy (Wh/day)",kwh:"Daily Energy (kWh/day)",peak:"Peak Power (W)",ah:"Required Capacity (Ah)",rec:"Recommended Bank (Ah)",total:"Panels Needed",totalW:"Array Power (Wp)",dailyKwh:"Est. Daily Generation (kWh)",withMargin:"Min Controller Amps",size:"Recommended Inverter (W)",tilt:"Tilt Angle (°)",orient:"Orientation",annual:"Annual Production (kWh)",hrs:"Charge Time (PSH)",calDays:"Calendar Days",gauge:"Recommended AWG",payback:"Payback Period (yrs)",roi:"ROI (%)",profit:"Net Profit",low:"Low Estimate",mid:"Mid Estimate",high:"High Estimate",avg:"Peak Sun Hours",cols:"Panel Columns",rows:"Panel Rows"};

      project.cards.forEach((card,ci)=>{
        checkPage(30);
        const m=meta(card.calcId);

        // Card header
        doc.setFillColor(248,244,232);
        doc.rect(ml,y,usable,9,"F");
        doc.setDrawColor(249,115,22);
        doc.setLineWidth(0.8);
        doc.line(ml,y,ml,y+9);
        doc.setFont("helvetica","bold");
        doc.setFontSize(10);
        doc.setTextColor(51,51,51);
        doc.text((m?.title||card.calcTitle).toUpperCase(),ml+4,y+6);
        doc.setFont("helvetica","normal");
        doc.setFontSize(8);
        doc.setTextColor(153,153,153);
        doc.text(`Saved ${new Date(card.savedAt).toLocaleDateString()}`,pageW-mr,y+6,{align:"right"});
        y+=12;

        // Summary rows
        const sumRows=Object.entries(card.result||{}).filter(([k])=>LABELS[k]&&typeof card.result[k]!=="object");
        if(sumRows.length){
          const rowH=7;
          sumRows.forEach(([k,v],ri)=>{
            checkPage(rowH+2);
            if(ri%2===0){doc.setFillColor(255,253,247);}else{doc.setFillColor(250,246,234);}
            doc.rect(ml,y,usable,rowH,"F");
            doc.setDrawColor(224,213,192);
            doc.setLineWidth(0.2);
            doc.rect(ml,y,usable,rowH,"S");
            doc.setFont("helvetica","normal");
            doc.setFontSize(8.5);
            doc.setTextColor(100,100,100);
            doc.text(LABELS[k],ml+3,y+5);
            doc.setFont("helvetica","bold");
            doc.setTextColor(21,128,61);
            const vStr=typeof v==="number"?v.toLocaleString():String(v);
            doc.text(vStr,pageW-mr-2,y+5,{align:"right"});
            y+=rowH;
          });
          y+=3;
        }

        // Details table
        const d=card.result?.details;
        if(d?.type==="params"&&d.rows?.length){
          checkPage(8);
          doc.setFont("helvetica","bold");
          doc.setFontSize(8);
          doc.setTextColor(150,130,100);
          doc.text("FULL PARAMETERS",ml,y);
          doc.setLineWidth(0.2);
          doc.setDrawColor(200,185,160);
          doc.line(ml,y+1.5,pageW-mr,y+1.5);
          y+=4;
          d.rows.forEach(([label,val],ri)=>{
            checkPage(7);
            if(ri%2===0){doc.setFillColor(255,255,255);}else{doc.setFillColor(250,248,244);}
            doc.rect(ml,y,usable,6.5,"F");
            doc.setFont("helvetica","normal");
            doc.setFontSize(8);
            doc.setTextColor(90,90,90);
            const labelLines=doc.splitTextToSize(label,usable*0.52);
            doc.text(labelLines[0],ml+2,y+4.5);
            doc.setTextColor(28,58,105);
            doc.setFont("helvetica","bold");
            const valLines=doc.splitTextToSize(String(val),usable*0.44);
            doc.text(valLines[0],pageW-mr-2,y+4.5,{align:"right"});
            y+=6.5;
          });
          y+=4;
        }

        // Narrative summary
        const sumText=generateSummary(card.calcId,card.result);
        if(sumText){
          checkPage(14);
          doc.setFillColor(254,251,243);
          doc.setDrawColor(249,115,22);
          doc.setLineWidth(0.5);
          const textLines=doc.splitTextToSize(sumText,usable-10);
          const boxH=Math.max(10,textLines.length*4.5+6);
          checkPage(boxH+4);
          doc.rect(ml,y,usable,boxH,"F");
          doc.line(ml,y,ml,y+boxH);
          doc.setFont("helvetica","oblique");
          doc.setFontSize(8);
          doc.setTextColor(74,74,74);
          doc.text(textLines,ml+4,y+5);
          y+=boxH+6;
        }

        if(ci<project.cards.length-1){
          checkPage(4);
          doc.setDrawColor(240,235,225);
          doc.setLineWidth(0.3);
          doc.line(ml,y,pageW-mr,y);
          y+=6;
        }
      });

      // ── Disclaimer ──
      checkPage(20);
      y+=4;
      doc.setFillColor(255,248,225);
      doc.setDrawColor(249,115,22);
      doc.setLineWidth(0.4);
      const discText="⚠  Disclaimer: All results are estimates for educational and planning purposes only. Always consult a licensed electrical contractor and obtain local permits before installing any solar system.";
      const discLines=doc.splitTextToSize(discText,usable-8);
      const discH=discLines.length*4.5+8;
      doc.rect(ml,y,usable,discH,"F");
      doc.rect(ml,y,usable,discH,"S");
      doc.setFont("helvetica","normal");
      doc.setFontSize(7.5);
      doc.setTextColor(120,80,30);
      doc.text(discLines,ml+4,y+5.5);
      y+=discH+6;

      // ── Footer on every page ──
      const totalPages=doc.getNumberOfPages();
      for(let p=1;p<=totalPages;p++){
        doc.setPage(p);
        doc.setFillColor(245,240,232);
        doc.rect(0,pageH-10,pageW,10,"F");
        doc.setFont("helvetica","normal");
        doc.setFontSize(7);
        doc.setTextColor(136,132,126);
        doc.text(`© ${new Date().getFullYear()} Solar Calculator Pros · solarcalculatorpros.com · For informational purposes only`,ml,pageH-4);
        doc.text(`Page ${p} of ${totalPages}`,pageW-mr,pageH-4,{align:"right"});
      }

      const fname=`SolarReport-${project.name.replace(/[^a-z0-9]/gi,"-")}.pdf`;
      doc.save(fname);
      onToast?.("PDF downloaded ✓");
    } catch(err){
      onToast?.("PDF failed — try Copy or Share instead");
      console.error("jsPDF error:",err);
    } finally {
      setDownloading(false);
    }
  };

  // ── Copy as Image — html2canvas screenshot → clipboard PNG ───────────────
  const handleCopyImage=async()=>{
    if(copyingImg)return;
    setCopyingImg(true);
    // Ensure preview is showing so we have a DOM element to capture
    if(!showCanvas)setShowCanvas(true);
    // Small delay to let the preview render if it just became visible
    await new Promise(r=>setTimeout(r,120));
    try{
      const h2c=await loadHtml2canvas();
      // Find the scrollable report body inside the preview chrome
      const target=reportRef.current?.querySelector(".scp-report-body")
                 ||reportRef.current
                 ||document.querySelector(".scp-report-body");
      if(!target){onToast?.("Open preview first, then Copy as Image");return;}
      const canvas=await h2c(target,{
        scale:2,             // retina quality
        useCORS:true,
        backgroundColor:"#ffffff",
        logging:false,
        windowWidth:target.scrollWidth,
        height:target.scrollHeight,
        scrollY:0,
      });
      // Try writing to clipboard as image (Chrome/Edge/Safari 13.1+)
      if(navigator.clipboard?.write&&window.ClipboardItem){
        canvas.toBlob(async(blob)=>{
          try{
            await navigator.clipboard.write([new ClipboardItem({"image/png":blob})]);
            onToast?.("Report image copied — paste anywhere ✓");
          } catch {
            // Clipboard image write denied (Firefox, some Safari) → download instead
            const a=document.createElement("a");
            a.href=canvas.toDataURL("image/png");
            a.download=`${project.name.replace(/\s+/g,"-")}-report.png`;
            a.click();
            onToast?.("PNG downloaded (clipboard image not supported here) ✓");
          } finally{setCopyingImg(false);}
        },"image/png");
      } else {
        // Firefox fallback — download PNG
        const a=document.createElement("a");
        a.href=canvas.toDataURL("image/png");
        a.download=`${project.name.replace(/\s+/g,"-")}-report.png`;
        a.click();
        onToast?.("PNG saved (use Download PDF for best quality) ✓");
        setCopyingImg(false);
      }
    } catch(err){
      onToast?.("Image copy failed — try Download PDF instead");
      setCopyingImg(false);
    }
  };

  // ── Copy as Text — rich HTML + plain text fallback ────────────────────────
  const handleCopyText=async()=>{
    if(copyingTxt)return;
    setCopyingTxt(true);
    const html=generateReportHTML(project);
    const plainText=`Solar Calculator Pros — ${project.name}\n\n${project.cards.map(c=>{
      return `${c.calcTitle}\n${(c.result?.details?.rows||[]).map(([k,v])=>`  ${k}: ${v}`).join("\n")}`;
    }).join("\n\n")}`;
    try{
      if(window.ClipboardItem&&navigator.clipboard?.write){
        const item=new ClipboardItem({
          "text/html":new Blob([html],{type:"text/html"}),
          "text/plain":new Blob([plainText],{type:"text/plain"}),
        });
        await navigator.clipboard.write([item]);
        onToast?.("Report copied — paste into Word, Notion, or email ✓");
      } else {
        await navigator.clipboard.writeText(plainText);
        onToast?.("Report text copied ✓");
      }
    } catch {
      const ta=document.createElement("textarea");
      ta.value=plainText;ta.style.position="fixed";ta.style.opacity="0";
      document.body.appendChild(ta);ta.select();document.execCommand("copy");
      document.body.removeChild(ta);
      onToast?.("Report copied ✓");
    } finally { setCopyingTxt(false); }
  };

  // ── Share via Web Share API ────────────────────────────────────────────────
  const handleShare=async()=>{
    const txt=`Solar System Report: ${project.name}\n${project.cards.map(c=>`• ${c.calcTitle}`).join("\n")}\n\nGenerated at solarcalculatorpros.com`;
    if(navigator.share){
      try{
        await navigator.share({title:`Solar Report: ${project.name}`,text:txt});
        return;
      } catch(e){ if(e.name==="AbortError")return; }
    }
    try{
      await navigator.clipboard.writeText(txt);
      onToast?.("Report summary copied to clipboard ✓");
    } catch {
      const ta=document.createElement("textarea");
      ta.value=txt;ta.style.position="fixed";ta.style.opacity="0";
      document.body.appendChild(ta);ta.select();document.execCommand("copy");
      document.body.removeChild(ta);
      onToast?.("Copied ✓");
    }
  };

  return (
    <div>
      {/* ── Action buttons ── */}
      <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center",marginBottom:showCanvas?12:0}}>
        <Btn onClick={()=>setShowCanvas(v=>!v)} variant={showCanvas?"outline":"ghost"} sm>
          <Icon id="clipboard" size={14}/> {showCanvas?"Hide Preview":"Preview Report"}
        </Btn>
        <Btn onClick={handleCopyImage} sm disabled={copyingImg} variant="sky">
          {copyingImg?"Capturing…":<><Icon id="phone" size={14}/> Copy as Image</>}
        </Btn>
        <Btn onClick={handleCopyText} sm disabled={copyingTxt} variant="ghost">
          {copyingTxt?"Copying…":<><Icon id="clipboard" size={14}/> Copy as Text</>}
        </Btn>
        <Btn onClick={handleDownload} sm disabled={downloading}>
          {downloading?"Building PDF…":<><Icon id="download" size={14}/> Download PDF</>}
        </Btn>
        <Btn onClick={handleShare} variant="ghost" sm>
          <Icon id="share" size={14}/> Share
        </Btn>
      </div>

      {/* ── Report canvas preview ── */}
      {showCanvas&&(
        <div ref={reportRef} style={{marginTop:4,border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden",
          boxShadow:"0 4px 24px rgba(0,0,0,0.18)"}}>
          {/* Mini browser chrome */}
          <div style={{background:C.cardAlt,borderBottom:`1px solid ${C.border}`,
            padding:"8px 14px",display:"flex",alignItems:"center",gap:8}}>
            <div style={{display:"flex",gap:5}}>
              {["#f87171","#fbbf24","#4ade80"].map(c=>(
                <div key={c} style={{width:10,height:10,borderRadius:"50%",background:c,opacity:.7}}/>
              ))}
            </div>
            <div style={{flex:1,background:C.bg,borderRadius:4,padding:"3px 10px",
              fontSize:11,color:C.muted,fontFamily:"'JetBrains Mono',monospace"}}>
              {project.name} — Solar Calculator Pros
            </div>
          </div>
          {/* Scrollable report body — targeted by html2canvas */}
          <div className="scp-report-body"
            style={{background:"#ffffff",maxHeight:560,overflowY:"auto",
              WebkitOverflowScrolling:"touch"}}>
            <div dangerouslySetInnerHTML={{__html:generateReportHTML(project)
              .replace(/^[\s\S]*?<body[^>]*>/i,"")
              .replace(/<\/body>[\s\S]*$/i,"")}}/>
          </div>
          <div style={{background:C.cardAlt,borderTop:`1px solid ${C.border}`,
            padding:"6px 14px",display:"flex",justifyContent:"space-between",
            alignItems:"center"}}>
            <span style={{fontSize:11,color:C.muted}}>
              {project.cards.length} result{project.cards.length!==1?"s":""} · scroll to view full report
            </span>
            <span style={{fontSize:10,color:C.muted,fontStyle:"italic"}}>
              Copy as Image → paste anywhere · Copy as Text → paste into Word / Notion
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   PROJECTS SECTION
══════════════════════════════════════════════════════════ */
function ProjectsSection({projects,setProjects,onNavigateToCalc,onToast}) {
  const [activeProject,setActiveProject]=useState(null);
  const [showJourney,setShowJourney]=useState(false);
  const [newName,setNewName]=useState("");
  const [creating,setCreating]=useState(false);
  const [confirmDeleteId,setConfirmDeleteId]=useState(null);

  // ── Encryption state ─────────────────────────────────────────────────────
  const [encModal,setEncModal]=useState(null); // null | "enable" | "disable" | "unlock"
  const [encPass,setEncPass]=useState("");
  const [encPass2,setEncPass2]=useState("");
  const [encErr,setEncErr]=useState("");
  const [encActive,setEncActive]=useState(()=>EncState.enabled);

  const handleEnableEnc=async()=>{
    if(encPass.length<8){setEncErr("Passphrase must be at least 8 characters.");return;}
    if(encPass!==encPass2){setEncErr("Passphrases do not match.");return;}
    EncState.set(encPass);
    // Re-save all projects encrypted with new passphrase
    await Storage.save("scp_projects", projects);
    setEncActive(true);
    setEncModal(null);setEncPass("");setEncPass2("");setEncErr("");
    onToast("🔐 Encryption enabled — projects are now AES-256 encrypted");
  };

  const handleDisableEnc=async()=>{
    EncState.clear();
    // Re-save projects unencrypted
    await Storage.save("scp_projects", projects);
    setEncActive(false);
    setEncModal(null);setEncPass("");setEncErr("");
    onToast("🔓 Encryption disabled");
  };

  const EncBadge=()=>(
    <button onClick={()=>setEncModal(encActive?"disable":"enable")}
      style={{display:"inline-flex",alignItems:"center",gap:6,padding:"6px 12px",
        borderRadius:6,border:`1px solid ${encActive?C.green:C.border}`,
        background:encActive?`${C.green}18`:"transparent",cursor:"pointer",
        fontSize:12,fontWeight:600,color:encActive?C.green:C.muted,fontFamily:"'Barlow',sans-serif"}}>
      <Icon id={encActive?"lock":"key"} size={13}/>
      {encActive?"Encrypted":"Encrypt Data"}
    </button>
  );

  // ── Encryption modal ─────────────────────────────────────────────────────
  const EncModal=()=>{
    if(!encModal)return null;
    return (
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.65)",zIndex:500,
        display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,
          padding:28,maxWidth:440,width:"100%",boxShadow:"0 8px 32px rgba(0,0,0,0.4)"}}>

          {encModal==="enable" && (<>
            <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:22,fontWeight:800,
              color:C.text,margin:"0 0 4px",textTransform:"uppercase"}}>
              <Icon id="lock" size={18}/> Encrypt Project Data
            </h3>
            <p style={{color:C.muted,fontSize:13,lineHeight:1.65,margin:"0 0 16px"}}>
              Your project data is stored in your browser's localStorage. While only
              your browser can access it, encryption adds protection if someone gains
              physical access to your device or if a browser extension has read access
              to localStorage. AES-256-GCM encryption — the same standard used by
              password managers.
            </p>
            <div style={{background:`${C.amber}18`,border:`1px solid ${C.amber}44`,
              borderRadius:6,padding:"10px 14px",marginBottom:16,fontSize:12,color:C.amber}}>
              ⚠ Your passphrase is never stored. If you forget it, your project
              data cannot be recovered. Write it down somewhere safe.
            </div>
            <Fld label="Passphrase (min 8 characters)">
              <Inp type="password" value={encPass}
                onChange={e=>{setEncPass(e.target.value);setEncErr("");}}
                placeholder="Enter a strong passphrase" autoComplete="new-password"/>
            </Fld>
            <Fld label="Confirm passphrase">
              <Inp type="password" value={encPass2}
                onChange={e=>{setEncPass2(e.target.value);setEncErr("");}}
                placeholder="Repeat passphrase" autoComplete="new-password"/>
            </Fld>
            {encErr&&<div style={{color:C.red,fontSize:12,marginBottom:12}}>{encErr}</div>}
            <div style={{display:"flex",gap:8}}>
              <Btn onClick={handleEnableEnc} variant="green" sm>Enable Encryption</Btn>
              <Btn onClick={()=>{setEncModal(null);setEncPass("");setEncPass2("");setEncErr("");}}
                variant="ghost" sm>Cancel</Btn>
            </div>
          </>)}

          {encModal==="disable" && (<>
            <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:22,fontWeight:800,
              color:C.amber,margin:"0 0 8px",textTransform:"uppercase"}}>
              Disable Encryption?
            </h3>
            <p style={{color:C.muted,fontSize:13,lineHeight:1.65,margin:"0 0 16px"}}>
              Your projects will be saved as plain JSON in localStorage.
              They will still only be accessible from this browser, but without
              the AES-256 passphrase protection.
            </p>
            <Fld label="Enter your passphrase to confirm">
              <Inp type="password" value={encPass}
                onChange={e=>{setEncPass(e.target.value);setEncErr("");}}
                placeholder="Current passphrase" autoComplete="current-password"/>
            </Fld>
            {encErr&&<div style={{color:C.red,fontSize:12,marginBottom:12}}>{encErr}</div>}
            <div style={{display:"flex",gap:8}}>
              <Btn onClick={async()=>{
                // Verify passphrase first by attempting a decrypt
                try {
                  const raw = localStorage.getItem("scp_projects");
                  if(raw && Crypto.isEncrypted(raw)) await Crypto.decrypt(raw, encPass);
                  EncState.set(encPass); // briefly set so decrypt works in handleDisableEnc
                  await handleDisableEnc();
                } catch {
                  setEncErr("Incorrect passphrase.");
                }
              }} variant="red" sm>Disable Encryption</Btn>
              <Btn onClick={()=>{setEncModal(null);setEncPass("");setEncErr("");}}
                variant="ghost" sm>Cancel</Btn>
            </div>
          </>)}
        </div>
      </div>
    );
  };

  const createProject=()=>{
    if(!newName.trim()||projects.length>=3)return;
    const p={id:`proj_${Date.now()}`,name:newName.trim(),createdAt:Date.now(),cards:[]};
    const np=[...projects,p];setProjects(np);setNewName("");setCreating(false);setActiveProject(p.id);
    onToast(`Project "${p.name}" created`);
  };
  const deleteProject=(id)=>{
    const np=projects.filter(p=>p.id!==id);setProjects(np);
    if(activeProject===id)setActiveProject(null);
    setConfirmDeleteId(null);
    onToast("Project deleted");
  };
  const updateOrder=(projectId,newCards)=>{
    const np=projects.map(p=>p.id===projectId?{...p,cards:newCards}:p);setProjects(np);
  };
  const removeCard=(projectId,cardId)=>{
    const np=projects.map(p=>p.id===projectId?{...p,cards:p.cards.filter(c=>c.id!==cardId)}:p);
    setProjects(np);onToast("Result removed");
  };
  const active=projects.find(p=>p.id===activeProject);

  return (
    <div className="scp-section" style={{padding:"48px 24px",background:C.bg,minHeight:"70vh"}}>
      <EncModal/>
      <div style={{maxWidth:"var(--content-w)",margin:"0 auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:32,flexWrap:"wrap",gap:12}}>
          <div>
            <h2 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:36,fontWeight:800,color:C.text,margin:"0 0 4px",textTransform:"uppercase"}}>My Projects</h2>
            <p style={{color:C.muted,fontSize:14,margin:0}}>Save calculator results, organise your system design, and export reports. 3 active projects — enough for any system design.</p>
          </div>
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
            <EncBadge/>
            {projects.length<3&&!creating&&(
              <Btn onClick={()=>setCreating(true)} variant="outline">+ New Project</Btn>
            )}
            {projects.length>=3&&!creating&&(
              <div style={{display:"flex",alignItems:"center",gap:8,padding:"6px 12px",
                borderRadius:6,border:`1px solid ${C.amber}44`,background:`${C.amber}10`,
                fontSize:12,color:C.amber,fontFamily:"'Barlow',sans-serif"}}>
                <Icon id="lock" size={13}/>
                Free plan · 3/3 projects
                <span style={{color:C.muted,fontSize:11,marginLeft:2}}>— delete one or upgrade to Pro</span>
              </div>
            )}
          </div>
        </div>

        {creating&&(
          <div style={{background:C.card,border:`1px solid ${C.amber}`,borderRadius:10,padding:20,marginBottom:20}}>
            <Fld label="Project Name"><Inp value={newName} onChange={e=>setNewName(e.target.value)} placeholder="e.g. Home Off-Grid System" onKeyDown={e=>e.key==="Enter"&&createProject()}/></Fld>
            <div style={{display:"flex",gap:8}}><Btn onClick={createProject} disabled={!newName.trim()}>Create Project</Btn><Btn onClick={()=>setCreating(false)} variant="ghost">Cancel</Btn></div>
          </div>
        )}

        {projects.length===0&&!creating&&(
          <div style={{textAlign:"center",padding:"60px 24px",background:C.card,borderRadius:12,border:`1px solid ${C.border}`}}>
            <div style={{fontSize:40,marginBottom:12}}><Icon id="folder" size={28} color={C.amber}/></div>
            <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",color:C.text,fontSize:22,fontWeight:700,margin:"0 0 8px"}}>No Projects Yet</h3>
            <p style={{color:C.muted,fontSize:14,margin:"0 0 20px"}}>Create a project to start saving your calculator results.</p>
            <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
              <Btn onClick={()=>setCreating(true)}>+ Create Your First Project</Btn>
              <Btn onClick={()=>setShowJourney(true)} variant="outline">🚀 Use Journey Kickstarter</Btn>
            </div>
          </div>
        )}

        {showJourney&&<div style={{marginBottom:24}}><JourneyKickstarter onNavigateToCalc={(id)=>{setShowJourney(false);onNavigateToCalc(id);}} onClose={()=>setShowJourney(false)}/></div>}

        {projects.length>0&&(
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:14,marginBottom:28}}>
            {projects.map(p=>(
              <div key={p.id}>
                <div onClick={()=>{if(confirmDeleteId!==p.id)setActiveProject(activeProject===p.id?null:p.id);}}
                  style={{background:activeProject===p.id?C.amberGlow:C.card,border:`1px solid ${activeProject===p.id?C.amber:C.border}`,
                    borderRadius:10,padding:20,cursor:"pointer",transition:"all .2s"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <div style={{fontSize:28}}><Icon id="folder" size={28} color={C.amber}/></div>
                    <button
                      onClick={e=>{e.stopPropagation();setConfirmDeleteId(confirmDeleteId===p.id?null:p.id);}}
                      title="Delete project"
                      style={{background:"none",border:`1px solid ${confirmDeleteId===p.id?C.red:C.border}`,
                        borderRadius:6,color:confirmDeleteId===p.id?C.red:C.muted,
                        cursor:"pointer",fontSize:13,padding:"3px 8px",transition:"all .15s"}}>
                      🗑 Delete
                    </button>
                  </div>
                  <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:17,fontWeight:700,color:activeProject===p.id?C.amber:C.text,textTransform:"uppercase",margin:"8px 0 4px"}}>{p.name}</div>
                  <div style={{fontSize:12,color:C.muted}}>{p.cards.length} saved result{p.cards.length!==1?"s":""}</div>
                  <div style={{fontSize:11,color:C.muted,marginTop:2}}>Created {new Date(p.createdAt).toLocaleDateString()}</div>
                </div>
                {/* Inline delete confirmation — no window.confirm needed */}
                {confirmDeleteId===p.id&&(
                  <div style={{background:`${C.red}10`,border:`1px solid ${C.red}44`,borderRadius:"0 0 10px 10px",
                    padding:"10px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,marginTop:-4}}>
                    <span style={{fontSize:13,color:C.red,fontWeight:600}}>Delete "{p.name}" and all saved results?</span>
                    <div style={{display:"flex",gap:6,flexShrink:0}}>
                      <button onClick={e=>{e.stopPropagation();deleteProject(p.id);}}
                        style={{background:C.red,border:"none",borderRadius:5,color:"#fff",
                          fontSize:12,fontWeight:700,padding:"5px 12px",cursor:"pointer"}}>
                        Yes, Delete
                      </button>
                      <button onClick={e=>{e.stopPropagation();setConfirmDeleteId(null);}}
                        style={{background:"transparent",border:`1px solid ${C.border}`,borderRadius:5,
                          color:C.muted,fontSize:12,fontWeight:600,padding:"5px 10px",cursor:"pointer"}}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {active&&(
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:24}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20,flexWrap:"wrap",gap:12}}>
              <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:22,fontWeight:700,color:C.amber,margin:0,textTransform:"uppercase"}}>
                📋 {active.name}
              </h3>
              <ReportActions project={active} onToast={onToast}/>
            </div>
            <ProjectCanvas project={active}
              onUpdateOrder={(newCards)=>updateOrder(active.id,newCards)}
              onRemoveCard={(cardId)=>removeCard(active.id,cardId)}
              onNavigateToCalc={onNavigateToCalc}/>
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   CALCULATORS SECTION
══════════════════════════════════════════════════════════ */

/* ─── Battery Runtime Calculator ─────────────────────── */
/* ─── Battery Runtime Calculator ─────────────────────── */
function BatteryRuntimeCalc({projects,onSaveToProject,sharedOutputs,onSharedOutput}) {
  const [kwh,setKwh]=useState(10);
  const [load,setLoad]=useState(500);
  const [dod,setDod]=useState(80);
  const [eff,setEff]=useState(93);
  const [results,setResults]=useState(null);
  const shared=(SHARED_MAP.runtime||[]).filter(m=>sharedOutputs?.[m.fromCalc]?.[m.srcKey]!=null)
    .map(m=>({...m,value:sharedOutputs[m.fromCalc][m.srcKey]}));
  const applyShared=()=>shared.forEach(m=>{
    if(m.myKey==="kwh")setKwh(m.value);
    if(m.myKey==="load")setLoad(m.value);
  });
  const calc=()=>{
    const kwhN=+kwh,loadN=+load,dodN=dod/100,effN=eff/100;
    if(!kwhN||!loadN)return;
    const usableWh=kwhN*1000*dodN*effN;
    const hrs=usableWh/loadN;
    const r={hrs:hrs.toFixed(1),days:(hrs/24).toFixed(2),usableWh:Math.round(usableWh),
      details:{type:'params',rows:[
        ['Battery Capacity',`${kwhN} kWh (${(kwhN*1000).toLocaleString()} Wh)`],
        ['Usable Capacity (at '+dod+'% DoD)',`${Math.round(usableWh).toLocaleString()} Wh`],
        ['Inverter Efficiency',`${eff}%`],
        ['Continuous Load',`${Number(loadN).toLocaleString()} W`],
        ['Runtime',`${hrs.toFixed(1)} hours`],
        ['Runtime',`${(hrs/24).toFixed(2)} days`],
      ]}};
    setResults(r);
    if(onSharedOutput)onSharedOutput("runtime",{runtimeHrs:+hrs.toFixed(1)});
  };
  return (
    <CalcWrapper calcId="runtime" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="runtime" title="Battery Runtime Calculator"/>
      <SharedDataBanner items={shared.map(m=>({label:m.label,value:m.value,unit:m.unit}))} onApply={applyShared}/>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Fld label="Battery Capacity (kWh)"><Inp type="number" value={kwh} onChange={e=>setKwh(e.target.value)} placeholder="e.g. 10"/></Fld>
        <Fld label="Continuous Load (W)"><Inp type="number" value={load} onChange={e=>setLoad(e.target.value)} placeholder="e.g. 500"/></Fld>
        <Fld label={`Depth of Discharge: ${dod}%`}>
          <Sel value={dod} onChange={e=>setDod(+e.target.value)}>
            <option value={90}>90% — LiFePO4 maximum</option>
            <option value={80}>80% — LiFePO4 recommended</option>
            <option value={50}>50% — Lead-acid recommended</option>
            <option value={30}>30% — Lead-acid conservative</option>
          </Sel>
        </Fld>
        <Fld label="Inverter Efficiency">
          <Sel value={eff} onChange={e=>setEff(+e.target.value)}>
            <option value={95}>95% — Premium pure sine</option>
            <option value={93}>93% — Typical pure sine</option>
            <option value={88}>88% — Budget inverter</option>
          </Sel>
        </Fld>
      </div>
      <Btn onClick={calc} full><Icon id="runtime" size={14}/> Calculate Runtime</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:6,padding:"9px 14px",marginBottom:10,fontSize:12,color:C.mutedLight}}>
            {results.usableWh.toLocaleString()} Wh ÷ {Number(load).toLocaleString()}W = <strong style={{color:C.amber}}>{results.hrs} hours</strong>
          </div>
          <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <ResBox label="Runtime" value={results.hrs} unit="hours" primary/>
            <ResBox label="Runtime" value={results.days} unit="days"/>
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── CO₂ Offset Estimator ───────────────────────────── */
function CO2OffsetCalc({projects,onSaveToProject,sharedOutputs,onSharedOutput}) {
  const [annualKwh,setAnnualKwh]=useState(4000);
  const [gridFactor,setGridFactor]=useState(0.386);
  const [years,setYears]=useState(25);
  const [results,setResults]=useState(null);
  const shared=(SHARED_MAP.co2||[]).filter(m=>sharedOutputs?.[m.fromCalc]?.[m.srcKey]!=null)
    .map(m=>({...m,value:sharedOutputs[m.fromCalc][m.srcKey]}));
  const applyShared=()=>shared.forEach(m=>{
    if(m.myKey==="annualKwh")setAnnualKwh(m.value);
  });
  const calc=()=>{
    const kwh=+annualKwh,gf=+gridFactor,yrs=+years;
    if(!kwh||!gf||!yrs)return;
    const annualCO2=kwh*gf;
    const totalCO2=annualCO2*yrs;
    const trees=Math.round(annualCO2/22);
    const carKm=Math.round((annualCO2*1000)/192);
    const r={annualTonnes:(annualCO2/1000).toFixed(2),totalTonnes:(totalCO2/1000).toFixed(1),trees,carKm,
      details:{type:'params',rows:[
        ['Annual Generation',`${kwh.toLocaleString()} kWh`],
        ['Grid Emission Factor',`${gf} kg CO\u2082/kWh`],
        ['Annual CO\u2082 Offset',`${Math.round(annualCO2).toLocaleString()} kg (${(annualCO2/1000).toFixed(2)} tonnes)`],
        [`Lifetime Offset (${yrs} yrs)`,`${Math.round(totalCO2).toLocaleString()} kg (${(totalCO2/1000).toFixed(1)} tonnes)`],
        ['Equivalent Trees/yr',`${trees.toLocaleString()} trees`],
        ['Driving Avoided/yr',`${carKm.toLocaleString()} km`],
      ]}};
    setResults(r);
  };
  return (
    <CalcWrapper calcId="co2" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="co2" title="CO\u2082 Offset Estimator"/>
      <SharedDataBanner items={shared.map(m=>({label:m.label,value:m.value,unit:m.unit}))} onApply={applyShared}/>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Fld label="Annual Solar Generation (kWh)" hint="Use Annual Energy Production calculator">
          <Inp type="number" value={annualKwh} onChange={e=>setAnnualKwh(e.target.value)} placeholder="e.g. 4000"/>
        </Fld>
        <Fld label="Grid Emission Factor (kg CO\u2082/kWh)">
          <Sel value={gridFactor} onChange={e=>setGridFactor(+e.target.value)}>
            <option value={0.386}>0.386 \u2014 USA average</option>
            <option value={0.233}>0.233 \u2014 Canada / UK average</option>
            <option value={0.480}>0.480 \u2014 Australia average</option>
            <option value={0.475}>0.475 \u2014 Germany</option>
            <option value={0.709}>0.709 \u2014 India average</option>
            <option value={0.581}>0.581 \u2014 South Africa</option>
            <option value={0.500}>0.500 \u2014 World average</option>
          </Sel>
        </Fld>
        <Fld label="System Lifetime (years)">
          <Inp type="number" value={years} onChange={e=>setYears(e.target.value)} placeholder="25"/>
        </Fld>
      </div>
      <Btn onClick={calc} full><Icon id="co2" size={14}/> Calculate CO\u2082 Offset</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <ResBox label="Annual CO\u2082 Offset" value={results.annualTonnes} unit="tonnes/yr" primary/>
            <ResBox label="Lifetime Offset" value={results.totalTonnes} unit={`tonnes (${years}yr)`}/>
            <ResBox label="Trees Equivalent" value={String(results.trees.toLocaleString())} unit="trees/yr"/>
            <ResBox label="Driving Avoided" value={String(results.carKm.toLocaleString())} unit="km/yr"/>
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

/* ─── Generator Sizing Guide ─────────────────────────── */
function GeneratorSizingCalc({projects,onSaveToProject,sharedOutputs,onSharedOutput}) {
  const [contLoad,setContLoad]=useState(1500);
  const [peakLoad,setPeakLoad]=useState(3500);
  const [altitude,setAltitude]=useState(0);
  const [temp,setTemp]=useState(25);
  const [fuelType,setFuelType]=useState("gasoline");
  const [results,setResults]=useState(null);
  const calc=()=>{
    const cont=+contLoad,peak=+peakLoad||cont*2;
    const alt=+altitude||0,tmp=+temp||25;
    if(!cont)return;
    const altDerate=Math.max(0.6,1-(alt/300)*0.03);
    const tempDerate=tmp>25?Math.max(0.7,1-((tmp-25)/10)*0.04):1;
    const combined=altDerate*tempDerate;
    const reqCont=Math.ceil((cont*1.2)/combined/100)*100;
    const reqPeak=Math.ceil((peak*1.1)/combined/100)*100;
    const recommended=Math.max(reqCont,reqPeak);
    const fuelRates={gasoline:0.30,diesel:0.26,propane:0.38,natural_gas:0.45};
    const fuelPerHr=(recommended/1000)*(fuelRates[fuelType]||0.30);
    const r={kw:(recommended/1000).toFixed(1),recommended,
      combined:(combined*100).toFixed(0),fuelPerHr:fuelPerHr.toFixed(1),
      runPerTank:(25/fuelPerHr).toFixed(1),
      details:{type:'params',rows:[
        ['Continuous Load',`${cont.toLocaleString()} W`],
        ['Peak / Startup Load',`${peak.toLocaleString()} W`],
        ['Altitude Derating',`${(altDerate*100).toFixed(0)}% at ${alt}m`],
        ['Temperature Derating',`${(tempDerate*100).toFixed(0)}% at ${tmp}\u00b0C`],
        ['Combined Derating',`${(combined*100).toFixed(0)}%`],
        ['Recommended Generator',`${recommended.toLocaleString()} W (${(recommended/1000).toFixed(1)} kW)`],
        ['Fuel Consumption',`~${fuelPerHr.toFixed(1)} L/hr at 75% load`],
        ['Runtime per 25L Tank',`~${(25/fuelPerHr).toFixed(1)} hours`],
      ]}};
    setResults(r);
  };
  return (
    <CalcWrapper calcId="gensizing" result={results} projects={projects} onSaveToProject={onSaveToProject}>
      <CalcH3 icon="generator" title="Generator Sizing Guide"/>
      <div style={{background:`${C.amber}11`,border:`1px solid ${C.amber}33`,borderRadius:6,padding:"9px 14px",marginBottom:14,fontSize:12,color:C.mutedLight}}>
        Adds 20% headroom above continuous load. Accounts for altitude and temperature derating.
      </div>
      <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Fld label="Continuous Load (W)"><Inp type="number" value={contLoad} onChange={e=>setContLoad(e.target.value)} placeholder="e.g. 1500"/></Fld>
        <Fld label="Peak / Startup Load (W)"><Inp type="number" value={peakLoad} onChange={e=>setPeakLoad(e.target.value)} placeholder="e.g. 3500"/></Fld>
        <Fld label="Altitude (metres)"><Inp type="number" value={altitude} onChange={e=>setAltitude(e.target.value)} placeholder="0"/></Fld>
        <Fld label="Ambient Temperature (\u00b0C)"><Inp type="number" value={temp} onChange={e=>setTemp(e.target.value)} placeholder="25"/></Fld>
        <Fld label="Fuel Type">
          <Sel value={fuelType} onChange={e=>setFuelType(e.target.value)}>
            <option value="gasoline">Gasoline / Petrol</option>
            <option value="diesel">Diesel</option>
            <option value="propane">Propane (LPG)</option>
            <option value="natural_gas">Natural Gas</option>
          </Sel>
        </Fld>
      </div>
      <Btn onClick={calc} full><Icon id="generator" size={14}/> Size Generator</Btn>
      {results&&(
        <div style={{marginTop:14}}>
          {+results.combined<95&&(
            <div style={{background:`${C.amber}15`,border:`1px solid ${C.amber}44`,borderRadius:6,padding:"8px 14px",marginBottom:10,fontSize:12,color:C.amber}}>
              \u26a0 Output derated to {results.combined}% due to altitude/temperature
            </div>
          )}
          <div className="rg2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <ResBox label="Recommended Size" value={results.kw} unit="kW" primary/>
            <ResBox label="Fuel Consumption" value={results.fuelPerHr} unit="L/hr"/>
            <ResBox label="Runtime / 25L Tank" value={results.runPerTank} unit="hours"/>
            <ResBox label="Derating Factor" value={results.combined} unit="%"/>
          </div>
        </div>
      )}
    </CalcWrapper>
  );
}

const CALC_COMPONENTS = {
  load:TotalLoadCalc, battery:BatteryBankCalc, panels:SolarPanelsCalc,
  ctrl:ChargeControllerCalc, inv:InverterCalc, tilt:PanelTiltCalc,
  layout:RooftopLayoutCalc, annual:AnnualProductionCalc, chargetime:BatteryChargeTimeCalc,
  cable:CableGaugeCalc, sunlight:SunlightHoursCalc, power:WhatCanIPowerCalc,
  roi:PaybackROICalc, cost:BasicCostCalc,
  runtime:BatteryRuntimeCalc, co2:CO2OffsetCalc, gensizing:GeneratorSizingCalc,
};
const CALC_GROUPS={core:{label:"⚙️ Core Sizing",ids:["load","battery","panels","ctrl","inv"]},performance:{label:"📈 Performance",ids:["tilt","layout","annual","chargetime","cable","sunlight","power","runtime","co2","gensizing"]},financial:{label:"💰 Financial",ids:["roi","cost"]}};

function CalculatorsSection({projects,setProjects,sharedOutputs,onSharedOutput,initialCalc,onToast,fromJourney,onBackToJourney,journeyProjectId,setJourneyProjectId,journeyCtx}) {
  const [tab,setTab]=useState("core");
  const [active,setActive]=useState(initialCalc||null);

  useEffect(()=>{if(initialCalc)setActive(initialCalc);},[initialCalc]);

  const handleSaveToProject=useCallback((data)=>{
    const card={id:`card_${Date.now()}`,calcId:data.calcId,calcTitle:data.calcTitle,savedAt:Date.now(),result:data.result};
    if(data.type==="new"){
      if(projects.length>=3){onToast("You have 3 projects — the max for the free plan. Delete one or upgrade to Pro.");return;}
      const np={id:`proj_${Date.now()}`,name:data.name,createdAt:Date.now(),cards:[card]};
      setProjects(p=>[...p,np]);onToast(`Saved to new project "${data.name}"`);
    } else {
      setProjects(ps=>ps.map(p=>p.id===data.projectId?{...p,cards:[...p.cards,card]}:p));
      const pname=projects.find(p=>p.id===data.projectId)?.name;
      onToast(`Saved to "${pname}"`);
    }
  },[projects,setProjects,onToast]);

  // Journey save: one entry per calcId per session.
  // Same session → update in place (CalcWrapper already confirmed override).
  // Different session → always create a new project (sessions can't cross-edit).
  const handleJourneySave=useCallback((data)=>{
    const journeyTitle=journeyCtx?.journeyTitle||"My Solar Journey";
    const currentSessionId=journeyCtx?.sessionId||null;
    const card={id:`card_${Date.now()}`,calcId:data.calcId,calcTitle:data.calcTitle,savedAt:Date.now(),result:data.result};

    const existingProject=projects.find(p=>p.id===journeyProjectId);
    // Determine if this save belongs to the same session as the project
    const sameSession=existingProject&&currentSessionId&&existingProject.journeySessionId===currentSessionId;

    if(sameSession){
      // Same session: update existing card or append new one
      setProjects(ps=>ps.map(p=>{
        if(p.id!==journeyProjectId)return p;
        const hasCard=p.cards.some(c=>c.calcId===data.calcId);
        const updatedCards=hasCard
          ?p.cards.map(c=>c.calcId===data.calcId?{...card,id:c.id}:c)
          :[...p.cards,card];
        return{...p,cards:updatedCards,updatedAt:Date.now()};
      }));
      const wasUpdate=existingProject.cards.some(c=>c.calcId===data.calcId);
      onToast(wasUpdate?`✏️ Overrode ${data.calcTitle}`:`💾 Saved ${data.calcTitle} to journey`);
    } else {
      // New session OR no existing project → always create a fresh project
      if(projects.length>=3){onToast("You have 3 projects — the max for the free plan. Delete one or upgrade to Pro.");return;}
      const np={id:`proj_${Date.now()}`,name:journeyTitle,createdAt:Date.now(),updatedAt:Date.now(),
        journeySessionId:currentSessionId,cards:[card]};
      setProjects(p=>[...p,np]);
      setJourneyProjectId(np.id);
      onToast(`💾 Created project "${journeyTitle}"`);
    }
  },[projects,setProjects,onToast,journeyProjectId,setJourneyProjectId,journeyCtx]);

  const journeyProject=projects.find(p=>p.id===journeyProjectId)||null;
  const Comp=active?CALC_COMPONENTS[active]:null;
  const allTabs=Object.entries(CALC_GROUPS);

  return (
    <JourneyCtx.Provider value={{journeyMode:!!fromJourney,journeyProject,onJourneySave:handleJourneySave}}>
    <div className="scp-section" style={{padding:"48px 24px",background:C.bg,minHeight:"70vh"}}>
      <div style={{maxWidth:"var(--content-w)",margin:"0 auto"}}>
        {/* Journey mode banner */}
        {fromJourney&&journeyProject&&(
          <div style={{background:`${C.green}15`,border:`1px solid ${C.green}44`,borderRadius:8,padding:"10px 16px",marginBottom:20,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:8}}>
            <div style={{display:"flex",alignItems:"center",gap:8,fontSize:13,color:C.green}}>
              <span>🚀</span>
              <span>Journey mode — results auto-save to <strong>"{journeyProject.name}"</strong> ({journeyProject.cards.length} saved)</span>
            </div>
          </div>
        )}
        {fromJourney&&!journeyProject&&(
          <div style={{background:`${C.amber}11`,border:`1px solid ${C.amber}33`,borderRadius:8,padding:"10px 16px",marginBottom:20,fontSize:13,color:C.amber}}>
            🚀 Journey mode — save your first result to auto-create a project.
          </div>
        )}

        <div style={{textAlign:"center",marginBottom:32}}>
          <h2 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:36,fontWeight:800,color:C.text,margin:"0 0 8px",textTransform:"uppercase"}}>Solar Calculators</h2>
          <p style={{color:C.muted,fontSize:15,margin:0}}>{ALL_CALCS.length} specialized tools with verified formulas, cross-calculator data flow, and project saving.</p>
        </div>

        {active&&Comp?(
          <div>
            <button onClick={()=>{setActive(null);if(fromJourney&&onBackToJourney)onBackToJourney();}} style={{display:"flex",alignItems:"center",gap:6,background:"none",border:"none",color:C.sky,cursor:"pointer",fontSize:14,fontFamily:"'Barlow',sans-serif",marginBottom:20,padding:0}}>
              {fromJourney?"← Back to Journey Sequence":"← Back to All Calculators"}
            </button>
            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:28}}>
              <Comp projects={projects} onSaveToProject={handleSaveToProject}
                sharedOutputs={sharedOutputs} onSharedOutput={onSharedOutput}/>
            </div>
          </div>
        ):(
          <div>
            <div className="scp-tabs" style={{display:"flex",gap:8,marginBottom:28,flexWrap:"wrap"}}>
              {allTabs.map(([id,g])=>(
                <button key={id} onClick={()=>setTab(id)} className="scp-tab"
                  style={{border:`1px solid ${tab===id?C.amber:C.border}`,
                  background:tab===id?C.amberGlow:"transparent",color:tab===id?C.amber:C.mutedLight,cursor:"pointer",
                  fontWeight:600,fontFamily:"'Barlow',sans-serif",transition:"all .2s"}}>{g.label}</button>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:14}}>
              {CALC_GROUPS[tab].ids.map(id=>{
                const c=ALL_CALCS.find(x=>x.id===id);if(!c)return null;
                const hasShared=SHARED_MAP[id]?.some(m=>sharedOutputs[m.fromCalc]?.[m.srcKey]!=null);
                const journeySaved=journeyProject?.cards.some(card=>card.calcId===id);
                return (
                  <div key={id} onClick={()=>setActive(id)} className="calc-card"
                    style={{background:C.card,border:`1px solid ${journeySaved?C.green:C.border}`,borderRadius:10,padding:20,cursor:"pointer",transition:"all .2s",position:"relative"}}>
                    {hasShared&&<div style={{position:"absolute",top:10,right:10,background:`${C.green}22`,border:`1px solid ${C.green}55`,color:C.green,fontSize:9,padding:"2px 6px",borderRadius:10,fontWeight:700}}>DATA READY</div>}
                    {journeySaved&&<div style={{position:"absolute",top:10,left:10,background:`${C.green}22`,border:`1px solid ${C.green}55`,color:C.green,fontSize:9,padding:"2px 6px",borderRadius:10,fontWeight:700}}>✓ SAVED</div>}
                    <div style={{marginBottom:10,color:C.amber}}><Icon id={c.icon} size={26}/></div>
                    <h4 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:16,fontWeight:700,color:C.text,margin:"0 0 6px",textTransform:"uppercase"}}>{c.title}</h4>
                    <p style={{color:C.muted,fontSize:13,margin:"0 0 14px",lineHeight:1.5}}>{c.desc}</p>
                    <span style={{fontSize:12,color:C.amber,fontWeight:600,textTransform:"uppercase",letterSpacing:".06em"}}>Open Tool →</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
    </JourneyCtx.Provider>
  );
}

/* ══════════════════════════════════════════════════════════
   PAGE SECTIONS
══════════════════════════════════════════════════════════ */
function HomeSection({onNavigate,projects,journeyCtx,onClearJourneyCtx,section,heroNavItems}) {
  const [showJourney,setShowJourney]=useState(false);
  const [journeyInitial,setJourneyInitial]=useState(null);
  const journeyRef=useRef(null);

  // ── First-visit onboarding banner ────────────────────────────
  const [showOnboard,setShowOnboard]=useState(()=>{
    try{ return !localStorage.getItem("scp_visited"); }catch{ return true; }
  });
  const dismissOnboard=()=>{
    try{ localStorage.setItem("scp_visited","1"); }catch{}
    setShowOnboard(false);
  };

  // ── PWA install prompt ───────────────────────────────────
  const [installPrompt,setInstallPrompt]=useState(null);
  const [installState,setInstallState]=useState("idle"); // "idle"|"dismissed"|"installed"

  useEffect(()=>{
    const handler=(e)=>{e.preventDefault();setInstallPrompt(e);};
    window.addEventListener("beforeinstallprompt",handler);
    // If already installed, hide the button
    window.addEventListener("appinstalled",()=>{setInstallState("installed");setInstallPrompt(null);});
    return()=>window.removeEventListener("beforeinstallprompt",handler);
  },[]);

  const handleInstall=async()=>{
    if(!installPrompt)return;
    installPrompt.prompt();
    const{outcome}=await installPrompt.userChoice;
    setInstallState(outcome==="accepted"?"installed":"dismissed");
    setInstallPrompt(null);
  };

  // Restore journey state when coming back from a calculator via the Back→Journey button
  useEffect(()=>{
    if(journeyCtx){
      setJourneyInitial(journeyCtx);
      setShowJourney(true);
      onClearJourneyCtx();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[journeyCtx]);

  // Auto-scroll to journey section whenever it becomes visible
  useEffect(()=>{
    if(showJourney&&journeyRef.current){
      setTimeout(()=>journeyRef.current?.scrollIntoView({behavior:"smooth",block:"start"}),80);
    }
  },[showJourney]);

  const openJourney=()=>{setJourneyInitial(null);setShowJourney(true);};

  return (
    <div>
      {/* ── First-visit onboarding banner ── */}
      {showOnboard&&(
        <div style={{background:`linear-gradient(90deg,${C.amber}22,${C.sky}22)`,
          borderBottom:`1px solid ${C.amber}44`,padding:"10px 24px",
          display:"flex",alignItems:"center",gap:12,flexWrap:"wrap",justifyContent:"center"}}>
          <span style={{fontSize:16}}>👋</span>
          <span style={{fontSize:13,color:C.text,fontWeight:500}}>
            New here? The <strong style={{color:C.amber}}>Solar Journey Kickstarter</strong> picks the right calculators for your goal in seconds.
          </span>
          <div style={{display:"flex",gap:8,flexShrink:0}}>
            <button onClick={()=>{dismissOnboard();setShowJourney(true);}}
              style={{padding:"5px 14px",borderRadius:6,border:"none",
                background:C.amber,color:"#fff",fontSize:12,fontWeight:700,
                fontFamily:"'Barlow',sans-serif",cursor:"pointer"}}>Start Journey →</button>
            <button onClick={dismissOnboard}
              style={{padding:"5px 10px",borderRadius:6,border:`1px solid ${C.border}`,
                background:"transparent",color:C.muted,fontSize:12,
                fontFamily:"'Barlow',sans-serif",cursor:"pointer"}}>✕</button>
          </div>
        </div>
      )}
      <div style={{position:"relative",padding:"80px 24px 64px",textAlign:"center",background:"linear-gradient(180deg,#1c1a10 0%,#78350f 18%,#b45309 34%,#166534 62%,#14532d 100%)",overflow:"hidden"}}>
        {/* Radiant sun burst from upper-centre */}
        <div style={{position:"absolute",inset:0,backgroundImage:"radial-gradient(ellipse 70% 60% at 50% 12%,#fbbf2488 0%,#f9731655 28%,#ea580c22 50%,transparent 70%)"}}/>
        {/* Subtle ground glow */}
        <div style={{position:"absolute",inset:0,backgroundImage:"radial-gradient(ellipse 90% 40% at 50% 100%,#14532d99 0%,transparent 60%)"}}/>
        <div style={{position:"relative"}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(251,191,36,0.15)",border:"1px solid rgba(251,191,36,0.35)",borderRadius:20,padding:"5px 16px",fontSize:12,color:"#fde68a",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",marginBottom:22}}>
            ☀️ Trusted Formulas. Always Free.
          </div>
          <h1 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:"clamp(30px,5.5vw,54px)",fontWeight:800,color:"#ffffff",margin:"0 0 18px",lineHeight:1.05,textTransform:"uppercase",textAlign:"center",textShadow:"0 2px 20px rgba(0,0,0,0.4)"}}>
            Solar System Calculations <span style={{color:"#fbbf24"}}>Made Easy</span>
          </h1>
          <p style={{fontSize:17,color:"rgba(255,255,255,0.85)",maxWidth:"min(680px,var(--content-w))",margin:"0 auto 40px",lineHeight:1.72}}>
            Professional-grade solar sizing tools for home, RV, and off-grid projects. From panels to batteries, inverters, ROI, and PDF reports — all offline, all free.
          </p>
          {/* Hero navigation */}
          <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap",marginBottom:28}}>
            {heroNavItems.map(n=>(
              <div key={n.id} onClick={()=>onNavigate(n.id)}
                className={`hero-nav-btn${section===n.id?" active":""}`}>
                <span className="hnb-icon" style={{display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <Icon id={n.icon} size={24} color="rgba(255,255,255,0.9)"/>
                </span>
                <span className="hnb-label">{n.label}</span>
              </div>
            ))}
          </div>
          <Btn onClick={openJourney} variant="outline">🚀 Journey Kickstarter</Btn>
        </div>
      </div>

      {/* Journey Kickstarter — scroll anchor */}
      <div ref={journeyRef}>
        {showJourney&&(
          <div style={{padding:"0 var(--section-px) 48px",background:C.bg}}>
            <div style={{maxWidth:960,margin:"0 auto"}}>
              <JourneyKickstarter
                initialState={journeyInitial}
                onNavigateToCalc={(id,snap)=>{setShowJourney(false);onNavigate("calculators",id,snap);}}
                onClose={()=>{setShowJourney(false);setJourneyInitial(null);}}
                onGoHome={()=>{setShowJourney(false);setJourneyInitial(null);window.scrollTo({top:0,behavior:"smooth"});}}
              />
            </div>
          </div>
        )}
      </div>

      {/* "Why Solar Calculator Pros?" — hidden while journey is active */}
      {!showJourney&&(
        <div className="scp-section" style={{padding:"48px 24px",background:C.bg}}>
          <div style={{maxWidth:960,margin:"0 auto"}}>
            <h2 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:30,fontWeight:700,color:C.text,textAlign:"center",margin:"0 0 32px",textTransform:"uppercase"}}>Why Solar Calculator Pros?</h2>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:16}}>
              {[
                {icon:"calculator",title:"17 Calculators",desc:"Core sizing, performance optimisation, CO₂ tracking, battery runtime, generator sizing, ROI, and more."},
                {icon:"checkCircle",title:"Verified Formulas",desc:"NEC/IEEE industry-standard formulas — accurate, transparent, and reproducible by hand."},
                {icon:"cable",title:"Cross-Calc Flow",desc:"Use outputs from one calculator as inputs for the next — no re-entering numbers."},
                {icon:"folder",title:"Project Management",desc:"Save results to projects, drag to organize, and export PDF reports."},
                {icon:"rocket",title:"Journey Guides",desc:"Step-by-step sequences for Off-Grid, RV, Emergency Backup, and Grid-Tied projects."},
              ].map(f=>(
                <div key={f.title} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:20,transition:"all .2s"}} className="calc-card">
                  <div style={{marginBottom:10,color:C.amber}}><Icon id={f.icon} size={28}/></div>
                  <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:17,fontWeight:700,color:C.text,margin:"0 0 6px",textTransform:"uppercase"}}>{f.title}</h3>
                  <p style={{color:C.muted,fontSize:13,margin:0,lineHeight:1.55}}>{f.desc}</p>
                </div>
              ))}

              {/* PWA card — always visible; install button shown only when prompt is available */}
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:20,transition:"all .2s",display:"flex",flexDirection:"column"}} className="calc-card">
                <div style={{marginBottom:10,color:C.sky}}><Icon id="phone" size={28}/></div>
                <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:17,fontWeight:700,color:C.text,margin:"0 0 6px",textTransform:"uppercase"}}>Works Offline</h3>
                <p style={{color:C.muted,fontSize:13,margin:"0 0 12px",lineHeight:1.55,flex:1}}>
                  Install as an app for instant access — no browser, no connection needed.
                </p>
                {installState==="installed"?(
                  <div style={{display:"inline-flex",alignItems:"center",gap:5,fontSize:11,color:C.green,fontWeight:600}}>
                    <span>✓</span> Installed
                  </div>
                ):installPrompt&&installState!=="dismissed"?(
                  <button onClick={handleInstall}
                    style={{alignSelf:"flex-start",display:"inline-flex",alignItems:"center",gap:6,
                      padding:"5px 12px",borderRadius:20,
                      background:"transparent",
                      border:`1px solid ${C.border}`,
                      color:C.mutedLight,fontSize:11,fontWeight:600,
                      fontFamily:"'Barlow',sans-serif",cursor:"pointer",
                      transition:"border-color .2s,color .2s",letterSpacing:".03em"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor=C.sky;e.currentTarget.style.color=C.sky;}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.color=C.mutedLight;}}>
                    <span style={{fontSize:13}}>⬇</span> Add to Home Screen
                  </button>
                ):null}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   FORMULA GUIDE — comprehensive calculator methodology
══════════════════════════════════════════════════════════ */
function FormulaGuideTab() {
  const [activeId, setActiveId] = useState("overview");
  const [glowing, setGlowing] = useState(false);
  const [pulseId, setPulseId] = useState(null);
  const contentRef = useRef(null);

  // Trigger initial glow on mount so the content panel is never un-glowed
  useEffect(() => {
    const t = setTimeout(() => setGlowing(true), 120);
    return () => clearTimeout(t);
  }, []);

  // ── colour helpers ──────────────────────────────────────
  const Tag = ({children, color}) => (
    <span style={{display:"inline-block",background:`${color||C.amber}22`,border:`1px solid ${color||C.amber}55`,
      color:color||C.amber,fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:10,
      textTransform:"uppercase",letterSpacing:".06em",whiteSpace:"nowrap"}}>{children}</span>
  );

  const Formula = ({children}) => (
    <div style={{background:C.bg,
      border:`1px solid ${activeColor}44`,
      borderLeft:`3px solid ${activeColor}`,
      borderRadius:8,
      padding:"12px 16px",margin:"10px 0",fontFamily:"'JetBrains Mono',monospace",
      fontSize:13,color:C.sky,lineHeight:1.8,overflowX:"auto",whiteSpace:"pre-wrap",
      boxShadow:`inset 0 0 20px ${activeColor}08`}}>
      {children}
    </div>
  );

  const VarRow = ({sym, unit, desc}) => (
    <tr>
      <td style={{padding:"6px 10px",fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:C.amber,whiteSpace:"nowrap",verticalAlign:"top"}}>{sym}</td>
      <td style={{padding:"6px 10px",fontSize:11,color:C.sky,whiteSpace:"nowrap",verticalAlign:"top"}}>{unit}</td>
      <td style={{padding:"6px 10px",fontSize:13,color:C.mutedLight,lineHeight:1.6,verticalAlign:"top"}}>{desc}</td>
    </tr>
  );

  const VarTable = ({rows}) => (
    <div style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden",marginBottom:14}}>
      <table style={{width:"100%",borderCollapse:"collapse"}}>
        <thead>
          <tr style={{borderBottom:`1px solid ${C.border}`}}>
            {["Symbol","Unit","Description"].map(h=>(
              <th key={h} style={{padding:"7px 10px",textAlign:"left",fontSize:10,color:C.muted,
                fontWeight:700,textTransform:"uppercase",letterSpacing:".06em"}}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r,i)=>(
            <tr key={i} style={{borderBottom:i<rows.length-1?`1px solid ${C.border}22`:"none"}}>
              <VarRow sym={r[0]} unit={r[1]} desc={r[2]}/>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const ExampleBox = ({title, children}) => (
    <div style={{background:`${C.green}11`,border:`1px solid ${C.green}33`,borderRadius:8,padding:"14px 16px",marginBottom:14}}>
      <div style={{fontSize:11,color:C.green,fontWeight:700,textTransform:"uppercase",letterSpacing:".06em",marginBottom:8}}>
        📐 Worked Example — {title}
      </div>
      <div style={{fontSize:13,color:C.mutedLight,lineHeight:1.8,fontFamily:"'JetBrains Mono',monospace",whiteSpace:"pre-wrap"}}>{children}</div>
    </div>
  );

  const WarnBox = ({children}) => (
    <div style={{background:`${C.amber}11`,border:`1px solid ${C.amber}44`,borderRadius:8,padding:"12px 16px",marginBottom:14,fontSize:13,color:C.mutedLight,lineHeight:1.7}}>
      <strong style={{color:C.amber}}>⚠️ Common Mistake: </strong>{children}
    </div>
  );

  const TipBox = ({children}) => (
    <div style={{background:`${C.sky}11`,border:`1px solid ${C.sky}33`,borderRadius:8,padding:"12px 16px",marginBottom:14,fontSize:13,color:C.mutedLight,lineHeight:1.7}}>
      <strong style={{color:C.sky}}>💡 Design Tip: </strong>{children}
    </div>
  );

  const RefList = ({refs}) => (
    <div style={{marginTop:20,paddingTop:16,borderTop:`1px solid ${C.border}`}}>
      <div style={{fontSize:11,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:".06em",marginBottom:10}}>📖 Industry Standards & Further Reading</div>
      <div style={{display:"flex",flexDirection:"column",gap:6}}>
        {refs.map((r,i)=>(
          <div key={i} style={{display:"flex",gap:10,alignItems:"flex-start"}}>
            <span style={{color:C.amber,fontSize:11,marginTop:2,flexShrink:0}}>▸</span>
            <div>
              <span style={{fontSize:13,color:C.text,fontWeight:600}}>{r.code} </span>
              <span style={{fontSize:13,color:C.mutedLight}}>— {r.title}</span>
              {r.note&&<span style={{fontSize:12,color:C.muted}}> ({r.note})</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const SectionH = ({icon, title, tags}) => (
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16,paddingBottom:12,
      borderBottom:`2px solid ${activeColor}55`,
      background:`linear-gradient(90deg,${activeColor}10 0%,transparent 70%)`,
      borderRadius:"8px 8px 0 0",padding:"12px 16px",margin:"0 -16px 16px"}}>
      <span style={{display:"inline-flex",alignItems:"center",filter:`drop-shadow(0 0 6px ${activeColor}88)`}}>
        {ICON_DEFS[icon] ? <Icon id={icon} size={28}/> : <span style={{fontSize:28}}>{icon}</span>}
      </span>
      <div style={{flex:1}}>
        <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:22,fontWeight:800,
          color:activeColor,margin:0,textTransform:"uppercase",letterSpacing:".04em",
          textShadow:`0 0 20px ${activeColor}44`}}>{title}</h3>
        {tags&&<div style={{display:"flex",gap:6,marginTop:5,flexWrap:"wrap"}}>
          {tags.map((t,i)=><Tag key={i} color={t.c}>{t.l}</Tag>)}
        </div>}
      </div>
    </div>
  );

  const P = ({children}) => <p style={{color:C.mutedLight,fontSize:14,lineHeight:1.8,margin:"0 0 12px",textAlign:"justify",hyphens:"auto"}}>{children}</p>;
  const H4 = ({children}) => (
    <h4 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:15,fontWeight:700,
      color:C.text,margin:"20px 0 8px",textTransform:"uppercase",letterSpacing:".04em",
      display:"flex",alignItems:"center",gap:8}}>
      <span style={{display:"inline-block",width:3,height:14,borderRadius:2,
        background:activeColor,flexShrink:0,boxShadow:`0 0 6px ${activeColor}88`}}/>
      {children}
    </h4>
  );

  // ── Navigation items — each has its own accent glow colour ─
  const navItems = [
    {id:"overview",   icon:"map", label:"Overview",          color:"#a78bfa"}, // purple
    {id:"load",       icon:"zap",  label:"Total Load",         color:"#f59e0b"}, // amber
    {id:"battery",    icon:"battery",  label:"Battery Bank",       color:"#38bdf8"}, // sky
    {id:"panels",     icon:"panel",  label:"Solar Panels",       color:"#f97316"}, // orange
    {id:"ctrl",       icon:"plug",  label:"Charge Controller",  color:"#10b981"}, // green
    {id:"inv",        icon:"inverter",  label:"Inverter Sizing",    color:"#e879f9"}, // fuchsia
    {id:"tilt",       icon:"angle",  label:"Panel Tilt",         color:"#06b6d4"}, // cyan
    {id:"annual",     icon:"chart",  label:"Annual Production",  color:"#84cc16"}, // lime
    {id:"chargetime", icon:"chargeTime",  label:"Charge Time",        color:"#f472b6"}, // pink
    {id:"cable",      icon:"cable",  label:"Cable Gauge",        color:"#fb923c"}, // amber-orange
    {id:"roi",        icon:"roi",  label:"Payback & ROI",      color:"#4ade80"}, // emerald
    {id:"cost",       icon:"dollar",  label:"System Cost",        color:"#fbbf24"}, // yellow
    {id:"layout",     icon:"house",  label:"Rooftop Layout",     color:"#818cf8"}, // indigo
    {id:"sunlight",   icon:"globe",  label:"Sunlight Hours",      color:"#fbbf24"}, // gold
    {id:"power",      icon:"bulb",  label:"Panels Power",         color:"#a3e635"}, // yellow-green
    {id:"runtime",    icon:"runtime",  label:"Battery Runtime",      color:"#f472b6"}, // pink
    {id:"co2",        icon:"co2",  label:"CO₂ Offset",           color:"#34d399"}, // emerald
    {id:"gensizing",  icon:"generator",  label:"Generator Sizing",     color:"#94a3b8"}, // slate
  ];

  // Derive active item metadata
  const activeItem = navItems.find(n => n.id === activeId) || navItems[0];
  const activeColor = activeItem.color;
  const activeColorBg = activeColor + "18";
  const activeColorBorder = activeColor + "55";
  const activeColorGlow = activeColor + "40";

  // Select handler — triggers glow + icon pulse + content fade-in
  const handleSelect = (item) => {
    if (item.id === activeId) return;
    setActiveId(item.id);
    setPulseId(item.id);
    setGlowing(false);
    // Re-trigger glow animation by cycling the class
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setGlowing(true);
        // Scroll content panel into view on mobile
        if (contentRef.current) {
          contentRef.current.scrollIntoView({behavior:"smooth", block:"nearest"});
        }
      });
    });
    // Clear pulse after animation completes
    setTimeout(() => setPulseId(null), 420);
  };

  // ── Content sections ────────────────────────────────────
  const renderContent = () => {
    switch(activeId) {

      // ════════════ OVERVIEW ════════════
      case "overview": return (
        <div>
          <SectionH icon="map" title="How Our Calculators Work" tags={[{l:"All Calculators",c:C.green},{l:"NEC / IEEE Based",c:C.sky}]}/>
          <P>Every calculator in Solar Calculator Pros is built on peer-reviewed formulas drawn directly from the National Electrical Code (NEC), IEEE standards, and IEC international standards. No machine learning, no estimation heuristics — every result is deterministic and reproducible by hand.</P>
          <P>This guide documents every formula used, defines all variables, provides a worked numerical example, and cites the originating standard for independent verification. It is intended both for curious homeowners and for licensed electricians and NABCEP-certified installers who want to verify methodology.</P>

          <H4>The Five-Step Solar Sizing Sequence</H4>
          <P>The calculators are designed to be used in this sequence. Each step depends on the output of the previous one, and the cross-calculator data flow feature automatically passes values forward.</P>

          {[
            {step:"①", title:"Total Load", desc:"Start by inventorying every electrical load (appliance × quantity × daily hours). This produces Daily Wh/day and Peak Watts — the two inputs that drive every other calculation."},
            {step:"②", title:"Battery Bank", desc:"Use Daily Wh/day × days of autonomy ÷ (system voltage × DoD) to find the minimum amp-hour capacity your battery bank must deliver."},
            {step:"③", title:"Solar Panels", desc:"Use Daily Wh/day ÷ (panel watts × peak sun hours × system efficiency) to find the minimum number of panels to replenish the daily draw."},
            {step:"④", title:"Charge Controller & Inverter", desc:"Size the charge controller to safely handle the array's current (NEC 125% factor), and the inverter to handle continuous and surge load simultaneously."},
            {step:"⑤", title:"Cables, Tilt & ROI", desc:"Size conductors for ≤3% voltage drop, optimize panel angle for your latitude, and calculate financial payback incorporating degradation and electricity inflation."},
          ].map((s,i)=>(
            <div key={i} style={{display:"flex",gap:14,padding:"12px 14px",background:C.cardAlt,border:`1px solid ${C.border}`,borderRadius:8,marginBottom:8}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:22,fontWeight:800,color:C.amber,flexShrink:0,width:28}}>{s.step}</div>
              <div>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:15,fontWeight:700,color:C.text,textTransform:"uppercase",marginBottom:4}}>{s.title}</div>
                <div style={{fontSize:13,color:C.mutedLight,lineHeight:1.65}}>{s.desc}</div>
              </div>
            </div>
          ))}

          <H4>Key Assumptions Applied Globally</H4>
          {[
            ["System Efficiency (DC→AC)","80–85% typical","Accounts for wiring resistance, MPPT conversion, inverter losses, soiling, and temperature derating. Per NREL PVWatts defaults."],
            ["STC Rating","1,000 W/m², 25°C","All panel watt ratings are at Standard Test Conditions per IEC 61215. Real-world output is derated by the efficiency factor above."],
            ["NEC Safety Margins","125% on current calculations","NEC 690.8(A)(1) requires all solar DC conductors and equipment to be rated for 125% of calculated maximum current."],
            ["Battery DoD Limits","≤90% LiFePO4 / ≤50% lead-acid","Exceeding these limits dramatically shortens cycle life. Values per IEEE 1562-2007 and manufacturer datasheets."],
            ["Voltage Drop Limit","≤3% DC","NEC 690.8 and IEEE 835 recommend ≤3% voltage drop on solar DC branch circuits. Critical loads should use ≤2%."],
          ].map((r,i)=>(
            <div key={i} className="fg-row-3e" style={{display:"grid",gridTemplateColumns:"160px 120px 1fr",gap:10,padding:"8px 12px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:6,marginBottom:6,fontSize:12}}>
              <span style={{color:C.text,fontWeight:600}}>{r[0]}</span>
              <span style={{color:C.amber,fontFamily:"'JetBrains Mono',monospace"}}>{r[1]}</span>
              <span style={{color:C.mutedLight,lineHeight:1.55}}>{r[2]}</span>
            </div>
          ))}

          <RefList refs={[
            {code:"NEC 690",title:"National Electrical Code — Article 690: Solar Photovoltaic (PV) Systems",note:"NFPA 70, current edition"},
            {code:"IEEE 1562-2007",title:"Guide for Array and Battery Sizing in Stand-Alone Photovoltaic (PV) Systems"},
            {code:"IEC 61215-1:2021",title:"Terrestrial Photovoltaic (PV) Modules — Design Qualification and Type Approval"},
            {code:"NREL PVWatts",title:"National Renewable Energy Laboratory — PVWatts Calculator Methodology",note:"pvwatts.nrel.gov"},
            {code:"NABCEP",title:"North American Board of Certified Energy Practitioners — PV Installation Professional Exam Study Guide",note:"nabcep.org"},
          ]}/>
        </div>
      );

      // ════════════ TOTAL LOAD ════════════
      case "load": return (
        <div>
          <SectionH icon="zap" title="Total Load Calculator" tags={[{l:"Foundation Calc",c:C.green},{l:"NEC 690.8",c:C.sky},{l:"Step 1 of 5",c:C.amber}]}/>
          <P>The Total Load Calculator is the mandatory first step of any solar design. It inventories every electrical load in the system, computes total daily energy consumption (Wh/day), and identifies the worst-case peak power demand (W). Every downstream calculator depends on one or both of these outputs.</P>

          <H4>Formula 1 — Daily Energy Consumption</H4>
          <Formula>{`Daily_Energy (Wh/day) = Σ [ Power_W × Quantity × Hours_per_day ]

Where the sum (Σ) runs over every appliance row.`}</Formula>
          <VarTable rows={[
            ["Power_W","Watts (W)","Rated power of the appliance at Standard Test Conditions. Use the nameplate value or measured draw. For appliances with variable power (e.g. refrigerators), use the average running wattage, not the startup peak."],
            ["Quantity","integer","Number of identical units operating simultaneously."],
            ["Hours_per_day","h/day","Average number of hours the appliance is active per day. Refrigerators cycle — use 8 h/day as a conservative average for a standard model."],
          ]}/>

          <H4>Formula 2 — Peak Power (Simultaneous Draw)</H4>
          <Formula>{`Peak_Power (W) = Σ [ Power_W × Quantity ]

No hours factor — assumes all loads run at the same time.`}</Formula>
          <P>Peak power determines the minimum inverter continuous rating. In practice, true coincident demand is 40–70% of this theoretical maximum. The full value is used for conservative design per NEC requirements.</P>

          <ExampleBox title="3-appliance household">
{`Appliance          Power  Qty  Hrs/Day  Wh/Day
─────────────────  ─────  ───  ───────  ──────
LED Bulbs (×8)       9 W    8     6 h      432
Laptop              45 W    1     8 h      360
Refrigerator (Std) 200 W    1     8 h    1,600
                                         ─────
Daily Total                              2,392 Wh/day
Peak Power   = (9×8) + (45×1) + (200×1) = 317 W`}
          </ExampleBox>

          <TipBox>Add a 20–25% safety buffer on top of the calculated daily total to account for appliances not yet listed, unexpected usage, and seasonal variations. Size batteries and panels to 120–125% of the raw Wh/day figure.</TipBox>
          <WarnBox>Using peak (nameplate) wattage for appliances like refrigerators inflates the result. A 200 W refrigerator only draws 200 W during its compressor cycle — roughly 30–50% of the time. Use 8 h/day as a reasonable average for a standard fridge rather than 24 h/day.</WarnBox>

          <RefList refs={[
            {code:"NEC 690.8(A)",title:"Calculation of maximum circuit current — requires all DC circuits to be sized at 125% of maximum calculated current"},
            {code:"NEC 220",title:"Branch-circuit, feeder, and service load calculations — methodology for summing electrical loads"},
            {code:"ASHRAE 90.1",title:"Energy Standard for Buildings — appliance wattage reference values"},
            {code:"IEEE 1013-2007",title:"Recommended Practice for Sizing Lead-Acid Batteries for Photovoltaic (PV) Systems — load profiling methodology"},
            {code:"DOE EERE",title:"US Department of Energy — Appliance Energy Use Reference",note:"energy.gov/energysaver"},
          ]}/>
        </div>
      );

      // ════════════ BATTERY BANK ════════════
      case "battery": return (
        <div>
          <SectionH icon="battery" title="Battery Bank Sizer" tags={[{l:"IEEE 1562",c:C.sky},{l:"Step 2 of 5",c:C.amber},{l:"DoD Critical",c:C.red}]}/>
          <P>The Battery Bank Sizer calculates the minimum usable amp-hour (Ah) capacity needed to supply your daily load for a chosen number of days without any solar input — called autonomy days. The formula is derived from IEEE 1562-2007, the definitive IEEE standard for off-grid battery sizing.</P>

          <H4>Core Formula — Required Battery Capacity</H4>
          <Formula>{`Required_Ah = (Daily_Wh × Autonomy_days) / (System_Voltage × DoD)

Equivalent in kWh:
Required_kWh = Required_Ah × System_Voltage / 1000`}</Formula>

          <VarTable rows={[
            ["Daily_Wh","Wh/day","Total daily energy from the Load Calculator. Use the buffered value (×1.2) for conservative design."],
            ["Autonomy_days","days","Days of operation without solar charging. Typical: 2–3 days for off-grid homes; 1 day for RV; 4–7 days for critical medical systems."],
            ["System_Voltage","V","Nominal battery bank voltage: 12 V, 24 V, or 48 V. Higher voltage systems are more efficient (lower current = thinner wire = less loss)."],
            ["DoD","decimal (0–1)","Depth of Discharge as a fraction. LiFePO4: use 0.85 (85%). Lead-acid AGM/Gel: use 0.50. Flooded lead-acid: use 0.50. Exceeding these limits degrades cycle life exponentially."],
          ]}/>

          <H4>Depth of Discharge — Chemistry Comparison</H4>
          {[
            ["LiFePO4 (Lithium Iron Phosphate)","80–90%","2,000–6,000+","Recommended for new installations. No maintenance, no thermal runaway risk, flat discharge curve."],
            ["AGM Lead-Acid","50%","400–700","Sealed, maintenance-free. Good for backup. Heavy; lower energy density."],
            ["Gel Lead-Acid","50%","500–1,000","More tolerant of partial state of charge. Slower charge rate than AGM."],
            ["Flooded Lead-Acid","50%","300–500","Lowest cost. Requires monthly watering and ventilation. Avoid in enclosed spaces."],
          ].map((r,i)=>(
            <div key={i} className="fg-row-4" style={{display:"grid",gridTemplateColumns:"220px 70px 100px 1fr",gap:8,padding:"8px 12px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:6,marginBottom:5,fontSize:12,alignItems:"start"}}>
              <span style={{color:C.text,fontWeight:600}}>{r[0]}</span>
              <span style={{color:C.amber,fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>DoD {r[1]}</span>
              <span style={{color:C.sky,fontFamily:"'JetBrains Mono',monospace"}}>{r[2]} cycles</span>
              <span style={{color:C.mutedLight,lineHeight:1.5}}>{r[3]}</span>
            </div>
          ))}

          <ExampleBox title="24 V LiFePO4 system, 2-day autonomy">
{`Given:  Daily_Wh = 3,000 Wh/day
        Autonomy = 2 days
        Voltage  = 24 V
        DoD      = 0.85 (LiFePO4)

Required_Ah = (3,000 × 2) / (24 × 0.85)
            = 6,000 / 20.4
            = 294.1 Ah

Round up to nearest standard bank: 300 Ah @ 24 V
Energy stored = 300 Ah × 24 V / 1000 = 7.2 kWh`}
          </ExampleBox>

          <WarnBox>Battery nameplate Ah ratings are specified at the 20-hour discharge rate (C/20). At faster discharge rates (C/5, C/2), lead-acid batteries deliver significantly less capacity due to the Peukert effect. LiFePO4 is largely unaffected by discharge rate, making it more predictable in real systems.</WarnBox>
          <TipBox>For grid-tied battery backup systems (not off-grid), size for 4–8 hours of critical load rather than multiple days. This typically gives 5–15 kWh of storage — enough for overnight use or a utility outage, at a fraction of the cost of a full multi-day off-grid bank.</TipBox>

          <RefList refs={[
            {code:"IEEE 1562-2007",title:"Guide for Array and Battery Sizing in Stand-Alone Photovoltaic (PV) Systems — primary reference for DoD factors and autonomy periods"},
            {code:"IEEE 485-2010",title:"Recommended Practice for Sizing Lead-Acid Batteries for Stationary Applications"},
            {code:"IEEE 1115-2000",title:"Recommended Practice for Sizing Nickel-Cadmium Batteries for Stationary Applications"},
            {code:"UL 1973",title:"Standard for Batteries for Use in Stationary, Vehicle Auxiliary Power and Light Electric Rail Applications — safety standard for lithium battery systems"},
            {code:"IEC 62619:2017",title:"Secondary Cells and Batteries — Safety Requirements for Portable Sealed Secondary Lithium Cells"},
          ]}/>
        </div>
      );

      // ════════════ SOLAR PANELS ════════════
      case "panels": return (
        <div>
          <SectionH icon="panel" title="Solar Panels Needed" tags={[{l:"IEC 61215",c:C.sky},{l:"NREL PVWatts",c:C.green},{l:"Step 3 of 5",c:C.amber}]}/>
          <P>The Solar Panels calculator determines the minimum number of panels required to replenish the daily energy load within one peak sun hour window. It separately accounts for battery charging requirements and applies a derate factor that models all real-world losses between the panel face and the AC output.</P>

          <H4>Formula 1 — Panels to Cover Daily Load</H4>
          <Formula>{`Panels_load = ceil( Daily_Wh / (Panel_W × PSH × η_system) )

Where ceil() rounds up to the next whole panel.`}</Formula>

          <H4>Formula 2 — Additional Panels for Battery Charging</H4>
          <Formula>{`Panels_battery = ceil( Battery_Wh / (Panel_W × Charge_PSH × η_system) )

Total_Panels = Panels_load + Panels_battery`}</Formula>

          <VarTable rows={[
            ["Daily_Wh","Wh/day","Output of the Total Load Calculator (with 20% safety buffer recommended)."],
            ["Panel_W","W (STC)","Rated panel wattage at Standard Test Conditions (1,000 W/m², 25°C). Use the datasheet Pmax value."],
            ["PSH","hours/day","Peak Sun Hours for your location — the daily solar energy expressed as hours of full-intensity (1,000 W/m²) sunlight. NOT the same as daylight hours."],
            ["η_system","decimal","Overall system efficiency (default 0.80–0.85). Accounts for: MPPT conversion (~97%), wiring losses (~2%), inverter efficiency (~94%), soiling (~4%), and temperature derating (~4%). Multiply all individual losses to get combined derate."],
            ["Battery_Wh","Wh","Total battery bank capacity in watt-hours (Ah × Voltage). Only used when panels must also fully charge the bank each day."],
            ["Charge_PSH","hours","Peak sun hours available for battery charging — must be ≤ total daily PSH."],
          ]}/>

          <H4>System Efficiency Derate Breakdown</H4>
          {[
            ["MPPT Charge Controller","97%","Conversion of excess panel voltage to usable current"],
            ["Wiring / Conductor Losses","98%","Resistance losses in DC cabling (sized to ≤3% voltage drop)"],
            ["Inverter (DC→AC)","94%","Typical pure-sine-wave inverter conversion efficiency"],
            ["Soiling / Dust","96%","Average annual soiling factor — worse in dusty/arid climates"],
            ["Temperature Derating","96%","Panels lose ~0.4%/°C above 25°C; assumes 35°C average cell temp"],
            ["Mismatch / Shading","99%","Module-to-module mismatch and minor incidental shading"],
            ["Combined Derate","≈ 81%","0.97 × 0.98 × 0.94 × 0.96 × 0.96 × 0.99 = 0.814"],
          ].map((r,i)=>(
            <div key={i} className="fg-row-3a" style={{display:"grid",gridTemplateColumns:"220px 60px 1fr",gap:10,padding:"7px 12px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:6,marginBottom:5,fontSize:12}}>
              <span style={{color:C.text}}>{r[0]}</span>
              <span style={{color:i===6?C.amber:C.green,fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>{r[1]}</span>
              <span style={{color:C.mutedLight}}>{r[2]}</span>
            </div>
          ))}

          <ExampleBox title="Off-grid cabin, 3,000 Wh/day, 400 W panels, 5 PSH">
{`Given:  Daily_Wh = 3,000 Wh/day
        Panel_W  = 400 W (STC)
        PSH      = 5 hours/day
        η_system = 0.85

Panels_load = ceil( 3,000 / (400 × 5 × 0.85) )
            = ceil( 3,000 / 1,700 )
            = ceil( 1.765 )
            = 2 panels minimum

Array power = 2 × 400 = 800 Wp
Daily gen.  = 800 × 5 × 0.85 / 1000 = 3.4 kWh/day`}
          </ExampleBox>

          <WarnBox>Panel wattage is rated at STC (25°C cell temperature). In hot climates, cell temperatures routinely reach 50–70°C, causing a 10–18% power reduction. Always apply the temperature derate factor — do not assume nameplate output equals actual output.</WarnBox>
          <TipBox>For grid-tied systems, size the array to produce 105–110% of your annual consumption. The slight oversize compensates for degradation in years 10–25 and maximises net metering credits during peak summer months.</TipBox>

          <RefList refs={[
            {code:"IEC 61215-1:2021",title:"Terrestrial Photovoltaic (PV) Modules — Design Qualification and Type Approval (defines STC)"},
            {code:"IEC 61853-1:2011",title:"PV Module Performance Testing and Energy Rating — irradiance and temperature performance matrix"},
            {code:"NREL PVWatts v8",title:"System losses model and default derate factors",note:"pvwatts.nrel.gov"},
            {code:"IEEE 1562-2007",title:"Guide for Array and Battery Sizing in Stand-Alone PV Systems — system sizing methodology"},
            {code:"ASTM E1036",title:"Standard Test Methods for Electrical Performance of Nonconcentrator Terrestrial PV Modules and Arrays"},
            {code:"SolarEdge / Fronius",title:"Inverter efficiency curve documentation — real-world η values used in derate calculations"},
          ]}/>
        </div>
      );

      // ════════════ CHARGE CONTROLLER ════════════
      case "ctrl": return (
        <div>
          <SectionH icon="plug" title="Charge Controller Sizer" tags={[{l:"NEC 690.8(A)(1)",c:C.sky},{l:"UL 1741",c:C.green},{l:"Step 4 of 5",c:C.amber}]}/>
          <P>The charge controller sits between the solar array and the battery bank. It prevents overcharging, manages charge profiles (bulk, absorption, float), and — in MPPT controllers — converts excess panel voltage into usable charging current. The sizing formula is mandated by NEC Article 690.8(A)(1), which requires a 125% safety factor on all solar DC conductors and equipment.</P>

          <H4>Formula — Minimum Controller Amperage</H4>
          <Formula>{`Array_Current (A) = (N_panels × Panel_W) / System_Voltage

Required_Amps  = Array_Current × 1.25     ← NEC 690.8(A)(1) safety factor

Select the next standard controller size ≥ Required_Amps.
Standard sizes: 10, 20, 30, 40, 60, 80, 100, 150, 200 A`}</Formula>

          <VarTable rows={[
            ["N_panels","integer","Total number of series-parallel panels feeding this controller. In a series string, panels add voltage; in parallel strings, they add current."],
            ["Panel_W","W (STC)","Rated panel wattage. Used here as a proxy for the maximum power current (Imp). For precise sizing, use: Array_Current = Σ(Isc × 1.25) per string configuration."],
            ["System_Voltage","V","Nominal battery bank voltage (12 V, 24 V, 48 V). Determines how the panel voltage is matched to the battery."],
            ["1.25 factor","—","NEC 690.8(A)(1) safety margin. Required because solar arrays can produce higher-than-rated output under certain irradiance conditions (cloud-edge effect, reflected light on snow)."],
          ]}/>

          <H4>MPPT vs PWM — Technical Comparison</H4>
          {[
            ["Maximum Power Point Tracking (MPPT)","Operates panel at its voltage for maximum power (Vmpp). Down-converts excess voltage to additional charging current via a DC-DC converter. 25–30% more energy harvested vs PWM. Required for 24V/48V systems with high-voltage (60-cell/72-cell) panels.","95–97%"],
            ["Pulse Width Modulation (PWM)","Directly connects panels to battery via a fast-switching transistor. Panel is forced to operate at battery voltage (Vbatt), losing all voltage above Vbatt as heat. Only efficient when Vmpp ≈ Vbatt + 1–2V. Best suited to 12V systems with 12V-rated panels.","70–80%"],
          ].map((r,i)=>(
            <div key={i} style={{background:C.cardAlt,border:`1px solid ${C.border}`,borderRadius:8,padding:14,marginBottom:10}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:15,fontWeight:700,color:i===0?C.green:C.amber,textTransform:"uppercase"}}>{r[0]}</span>
                <Tag color={i===0?C.green:C.amber}>Efficiency {r[2]}</Tag>
              </div>
              <p style={{color:C.mutedLight,fontSize:13,margin:0,lineHeight:1.7}}>{r[1]}</p>
            </div>
          ))}

          <ExampleBox title="6 × 400 W panels, 24 V battery bank">
{`Given:  N_panels   = 6
        Panel_W    = 400 W
        Voltage    = 24 V

Array_Current  = (6 × 400) / 24 = 100 A
Required_Amps  = 100 × 1.25     = 125 A

→ Select a 150 A MPPT controller (next standard size ≥ 125 A)`}
          </ExampleBox>

          <WarnBox>The formula uses total array wattage ÷ battery voltage as a shortcut. For precise NEC compliance, calculate per-string Isc from the panel datasheet and apply the 1.25× factor to the sum of all parallel string currents. The shortcut is conservative (it slightly over-sizes) which is acceptable and safe.</WarnBox>

          <RefList refs={[
            {code:"NEC 690.8(A)(1)",title:"Calculation of maximum photovoltaic source circuit current — 125% safety factor requirement"},
            {code:"NEC 690.35",title:"Ungrounded photovoltaic power systems — disconnecting means requirements for charge controllers"},
            {code:"UL 1741",title:"Inverters, Converters, Controllers and Interconnection System Equipment for Use with Distributed Energy Resources"},
            {code:"IEEE 1013-2007",title:"Recommended Practice for Sizing Lead-Acid Batteries for PV Systems — charge controller interface requirements"},
            {code:"Morningstar, Victron, Outback",title:"MPPT Charge Controller Technical Manuals — efficiency curves and field sizing guidance"},
          ]}/>
        </div>
      );

      // ════════════ INVERTER ════════════
      case "inv": return (
        <div>
          <SectionH icon="inverter" title="Inverter Sizing Calculator" tags={[{l:"NEC 690.64",c:C.sky},{l:"UL 1741",c:C.green},{l:"Step 4 of 5",c:C.amber}]}/>
          <P>The inverter converts DC power from the battery bank or solar array into AC power (120/240 V) for household use. Sizing must satisfy two independent requirements simultaneously: the continuous rating must handle all running loads with a 20% overhead buffer, and the surge (peak) rating must handle motor startup currents which can be 2–7× the motor's running current.</P>

          <H4>Formula 1 — Continuous Rating Requirement</H4>
          <Formula>{`Continuous_Required (W) = Continuous_Load × 1.20

The 20% overhead guards against inverter thermal derating and
accounts for loads not running simultaneously all the time.`}</Formula>

          <H4>Formula 2 — Surge Rating Requirement</H4>
          <Formula>{`Surge_Required (W) = Peak_Load × Surge_Multiplier

Recommended inverter ≥ max( Continuous_Required, Surge_Required )

Surge multipliers by load type:
  No motors (pure resistive/electronic)    →  1.0×
  Small efficient motors (fans, pumps)     →  1.5×
  Refrigerators, washing machines          →  2.0×
  Larger pumps, AC compressors             →  2.5×
  Heavy-duty motors, air compressors       →  3.0×`}</Formula>

          <VarTable rows={[
            ["Continuous_Load","W","Sum of all loads expected to run simultaneously during normal operation. Use the peak simultaneous load from the Load Calculator."],
            ["Peak_Load","W","The single largest motor or resistive load. For a system with a refrigerator and other loads, use the refrigerator startup current as the peak."],
            ["Surge_Multiplier","×","Motor inrush multiplier. Induction motors draw 3–7× running current for 0.5–2 seconds at startup. Pure-sine-wave inverters handle this better than modified-sine."],
            ["1.20 factor","—","20% overhead for continuous rating. Prevents the inverter from running at 100% duty cycle (reduces heat, extends lifespan, and leaves headroom for additional loads)."],
          ]}/>

          <H4>Inverter Types</H4>
          {[
            ["Pure Sine Wave (PSW)","Produces clean AC identical to grid power. Compatible with all devices including sensitive electronics, variable-speed motors, medical equipment, and audio equipment. Required for grid-tied systems. Recommended for all new off-grid installations.","Recommended"],
            ["Modified Sine Wave (MSW)","Produces a stepped approximation of a sine wave. Incompatible with sensitive electronics, some motor controls, laser printers, and variable-speed appliances. Lower cost but causes heating in inductive loads. Suitable only for basic resistive loads (lights, water heaters, simple tools).","Legacy only"],
          ].map((r,i)=>(
            <div key={i} style={{background:C.cardAlt,border:`1px solid ${C.border}`,borderRadius:8,padding:14,marginBottom:10}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:15,fontWeight:700,color:i===0?C.green:C.amber,textTransform:"uppercase"}}>{r[0]}</span>
                <Tag color={i===0?C.green:C.red}>{r[2]}</Tag>
              </div>
              <p style={{color:C.mutedLight,fontSize:13,margin:0,lineHeight:1.7}}>{r[1]}</p>
            </div>
          ))}

          <ExampleBox title="Home backup — 1,500 W continuous, refrigerator as peak load">
{`Given:  Continuous_Load  = 1,500 W
        Peak_Load (fridge)= 800 W running, surge factor 2×
        Surge_Required    = 800 × 2 = 1,600 W

Continuous_Required = 1,500 × 1.20 = 1,800 W

Recommended = max(1,800 W, 1,600 W) = 1,800 W

→ Select a 2,000 W pure sine wave inverter (next standard size ≥ 1,800 W)`}
          </ExampleBox>

          <WarnBox>Inverter efficiency peaks at 70–90% of rated load. An oversized inverter running at 10–20% load is inefficient and consumes significant quiescent (idle) power — some units draw 15–40 W even with no load. Choose the smallest inverter that safely handles your loads.</WarnBox>

          <RefList refs={[
            {code:"NEC 690.64",title:"Point of connection — requirements for inverter output circuit connections in PV systems"},
            {code:"NEC 705.12",title:"Load-side connection of interactive equipment"},
            {code:"UL 1741",title:"Inverters, Converters, Controllers and Interconnection System Equipment for Use with Distributed Energy Resources"},
            {code:"IEEE 1547-2018",title:"Standard for Interconnection and Interoperability of Distributed Energy Resources with Associated Electric Power Systems Interfaces"},
            {code:"Schneider Electric",title:"Conext XW+ Inverter/Charger Technical Reference — surge capability and derating curves"},
          ]}/>
        </div>
      );

      // ════════════ PANEL TILT ════════════
      case "tilt": return (
        <div>
          <SectionH icon="angle" title="Panel Tilt & Orientation Optimizer" tags={[{l:"NREL Solar Resource",c:C.sky},{l:"Astronomical Model",c:C.green}]}/>
          <P>The tilt and orientation of solar panels directly affects how much direct-beam irradiance they receive throughout the year. The optimal tilt angle for maximum annual production is equal to the absolute latitude of the installation site — this mathematical equivalence derives from the geometry of the sun's declination cycle.</P>

          <H4>Tilt Formula — Three Optimization Modes</H4>
          <Formula>{`Year-Round Optimal:   Tilt = |Latitude|
                       (maximises total annual irradiance)

Winter Optimised:     Tilt = min( |Latitude| + 15°, 75° )
                       (steeper angle catches low-angle winter sun;
                        capped at 75° to reduce wind load risk)

Summer Optimised:     Tilt = max( |Latitude| − 15°, 5° )
                       (shallower angle captures high-angle summer sun;
                        minimum 5° ensures rain self-cleaning)`}</Formula>

          <VarTable rows={[
            ["Latitude","degrees (°)","Geographic latitude of the installation. Positive = Northern Hemisphere; negative = Southern Hemisphere. Panels face the equator in both hemispheres — South-facing in the North; North-facing in the South."],
            ["|Latitude|","degrees (°)","Absolute value of latitude (always positive). Used because the formula applies symmetrically to both hemispheres."],
            ["±15° adjustment","degrees (°)","Empirical rule-of-thumb derived from solar declination analysis. The sun's declination varies ±23.45° over the year; ±15° represents roughly 65% of this range, balancing production across seasons."],
          ]}/>

          <H4>Impact of Tilt Error on Annual Production</H4>
          {[
            ["0° (flat)","Loses 8–25% vs optimal depending on latitude","Good for tropical latitudes (< 15°), very poor for mid/high latitudes"],
            ["±5° from optimal","Loss < 1%","Negligible — structural rounding is acceptable"],
            ["±10° from optimal","Loss 1–2%","Acceptable for simple fixed mounts"],
            ["±15° from optimal","Loss 2–5%","Noticeable on annual production; worth correcting if re-mounting is easy"],
            ["90° (vertical)","Loss 20–40%","Only appropriate for building-integrated façade PV in high latitudes"],
          ].map((r,i)=>(
            <div key={i} className="fg-row-3b" style={{display:"grid",gridTemplateColumns:"150px 1fr 1fr",gap:10,padding:"7px 12px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:6,marginBottom:5,fontSize:12}}>
              <span style={{color:C.amber,fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>{r[0]}</span>
              <span style={{color:C.red}}>{r[1]}</span>
              <span style={{color:C.mutedLight}}>{r[2]}</span>
            </div>
          ))}

          <ExampleBox title="Toronto, Canada (latitude 43.7°N), year-round sizing">
{`Latitude   = 43.7°N
|Latitude|  = 43.7°

Year-round tilt   = 43.7° facing South
Winter tilt       = 43.7° + 15° = 58.7° facing South
Summer tilt       = 43.7° − 15° = 28.7° facing South

Rule of thumb: if panels cannot be adjusted seasonally,
use 43.7° — within ±15° of the seasonal optimum year-round.`}
          </ExampleBox>

          <TipBox>Two-axis solar trackers increase annual output by 25–40% but require maintenance and add significant cost. Single-axis trackers (East-West rotation) add 15–25%. For fixed systems, the tilt formula gives near-optimal results at zero maintenance cost.</TipBox>

          <RefList refs={[
            {code:"NREL NSRDB",title:"National Solar Radiation Database — hourly solar resource data used to validate tilt models",note:"nsrdb.nrel.gov"},
            {code:"ASHRAE IESNA",title:"ASHRAE Fundamentals Handbook — Chapter 36: Solar Energy Use — tilt and orientation methodology"},
            {code:"Duffie & Beckman",title:"Solar Engineering of Thermal Processes (4th ed.) — Wiley. Chapter 2: Radiation geometry, eq. 1.6.2"},
            {code:"IEC 61836",title:"Solar Energy — Vocabulary — defines orientation, tilt, and irradiance concepts"},
            {code:"PVGIS",title:"Photovoltaic Geographical Information System — EU JRC solar resource & optimal tilt tool",note:"re.jrc.ec.europa.eu/pvg_tools"},
          ]}/>
        </div>
      );

      // ════════════ ANNUAL PRODUCTION ════════════
      case "annual": return (
        <div>
          <SectionH icon="chart" title="Annual Energy Production Estimator" tags={[{l:"NREL PVWatts",c:C.sky},{l:"IEC 61853",c:C.green}]}/>
          <P>The Annual Energy Production estimator calculates the expected daily, monthly, and annual AC energy output of a solar array. It applies the same derate methodology used by NREL's PVWatts calculator, which is the industry standard for bankable energy production forecasts used in solar project financing.</P>

          <H4>Core Formula</H4>
          <Formula>{`Daily_kWh  = N_panels × P_panel (W) × PSH × η_system / 1000

Monthly_kWh = Daily_kWh × 30.4167    (average days/month = 365/12)

Annual_kWh  = Daily_kWh × 365`}</Formula>

          <VarTable rows={[
            ["N_panels","integer","Number of panels in the array."],
            ["P_panel","W (STC)","Rated panel power at Standard Test Conditions."],
            ["PSH","h/day","Peak Sun Hours per day for the installation location. Use the annual average for annual production; use the winter minimum for worst-case battery sizing."],
            ["η_system","decimal","Combined system derate: typically 0.75–0.85. Includes MPPT efficiency, wiring losses, inverter efficiency, soiling, temperature derating, and module mismatch. See Solar Panels section for full breakdown."],
            ["30.4167","days","Average calendar days per month (365 ÷ 12 = 30.4167)."],
          ]}/>

          <ExampleBox title="10 × 400 W panels, 5 PSH, 80% efficiency">
{`Given:  N_panels = 10 panels
        P_panel  = 400 W (STC)
        PSH      = 5.0 h/day
        η_system = 0.80

Daily_kWh   = 10 × 400 × 5.0 × 0.80 / 1000
            = 16,000 / 1,000
            = 16.0 kWh/day

Monthly_kWh = 16.0 × 30.4167 = 486.7 kWh/month
Annual_kWh  = 16.0 × 365     = 5,840 kWh/year

At $0.15/kWh savings = 5,840 × $0.15 = $876/year`}
          </ExampleBox>

          <TipBox>For bankable forecasts (loan or investor presentations), use P50/P90 production estimates from NREL PVWatts or SolarAnywhere. P50 means 50% probability of exceeding that output in a given year; P90 is a conservative value used by lenders. The formula above produces approximately the P50 estimate.</TipBox>

          <RefList refs={[
            {code:"IEC 61853-2:2016",title:"PV Module Performance Testing and Energy Rating — spectral effects, angular effects, and temperature correction"},
            {code:"NREL PVWatts v8",title:"Photovoltaic Watts Calculator — industry-standard production simulation tool",note:"pvwatts.nrel.gov"},
            {code:"IEC 61724-1:2021",title:"Photovoltaic System Performance — Part 1: Monitoring (defines performance ratio, reference yield, and final yield)"},
            {code:"SolarAnywhere",title:"Clean Power Research — satellite-derived solar irradiance data used for P50/P90 analysis"},
            {code:"ISO 9060:2018",title:"Solar Energy — specification and classification of instruments for measuring hemispherical solar and direct solar radiation"},
          ]}/>
        </div>
      );

      // ════════════ CHARGE TIME ════════════
      case "chargetime": return (
        <div>
          <SectionH icon="chargeTime" title="Battery Charge Time Estimator" tags={[{l:"IEEE 1562",c:C.sky},{l:"C-Rate Analysis",c:C.green}]}/>
          <P>The Battery Charge Time calculator determines how many peak sun hours (and calendar days) are required to fully replenish a battery bank from a given solar array. It accounts for the significant efficiency difference between MPPT and PWM charge controllers.</P>

          <H4>Core Formula</H4>
          <Formula>{`Effective_Array_W = Array_W × η_controller

Charge_Hours (PSH) = Battery_Wh / Effective_Array_W

Calendar_Days = ceil( Charge_Hours / PSH_per_day )

Controller efficiency:
  MPPT (Maximum Power Point Tracking):  η ≈ 0.95 (95%)
  PWM (Pulse Width Modulation):          η ≈ 0.75 (75%)`}</Formula>

          <VarTable rows={[
            ["Array_W","W","Total rated wattage of the solar panel array (sum of all panel ratings)."],
            ["η_controller","decimal","Charge controller efficiency. MPPT ≈ 0.95; PWM ≈ 0.75. PWM is lower because it discards all panel voltage above battery voltage as heat."],
            ["Battery_Wh","Wh","Total watt-hours to be charged. If charging from empty: Battery_Ah × System_Voltage. If charging from partial: (Target% - Current%) × Capacity_Wh."],
            ["PSH_per_day","h/day","Peak sun hours available per day for charging. Use the location-specific value from the Sunlight Hours tool."],
          ]}/>

          <H4>Understanding C-Rate in Charging</H4>
          <P>The C-rate expresses charge or discharge speed relative to battery capacity. C/10 means the battery is charged at a rate that would fill it in 10 hours. LiFePO4 can safely accept 0.5C–1C charging rates; lead-acid batteries should be charged at C/10–C/5 to maximise cycle life and prevent gassing.</P>
          {[
            ["C/20","0.05 × capacity","Very slow, gentle — extends lead-acid cycle life significantly"],
            ["C/10","0.10 × capacity","Recommended maximum for lead-acid; standard for float charging"],
            ["C/5","0.20 × capacity","Fast for lead-acid; can cause heating and reduce lifespan"],
            ["C/2","0.50 × capacity","Safe for LiFePO4; high for lead-acid — avoid"],
            ["1C","1.0 × capacity","Full charge in 1 hour — safe for quality LiFePO4 only"],
          ].map((r,i)=>(
            <div key={i} className="fg-row-awg" style={{display:"grid",gridTemplateColumns:"60px 140px 1fr",gap:10,padding:"7px 12px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:6,marginBottom:5,fontSize:12}}>
              <span style={{color:C.amber,fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>{r[0]}</span>
              <span style={{color:C.sky,fontFamily:"'JetBrains Mono',monospace"}}>{r[1]}</span>
              <span style={{color:C.mutedLight}}>{r[2]}</span>
            </div>
          ))}

          <ExampleBox title="5 kWh battery, 2,000 W array, MPPT, 5 PSH/day">
{`Given:  Battery_Wh   = 5,000 Wh
        Array_W      = 2,000 W
        η_controller = 0.95 (MPPT)
        PSH_per_day  = 5 h/day

Effective_W    = 2,000 × 0.95 = 1,900 W
Charge_Hours   = 5,000 / 1,900 = 2.63 peak sun hours
Calendar_Days  = ceil(2.63 / 5) = 1 day

→ The 5 kWh battery can be fully recharged in one sunny day.`}
          </ExampleBox>

          <WarnBox>Lithium batteries require a CC/CV (Constant Current / Constant Voltage) charge profile. When the battery reaches ~95% state of charge, the controller transitions to constant voltage mode and current tapers to near zero. The formula above estimates bulk-phase charge time; total charge time including CV tail adds 15–25%.</WarnBox>

          <RefList refs={[
            {code:"IEEE 1562-2007",title:"Guide for Array and Battery Sizing in Stand-Alone PV Systems — charge controller and C-rate recommendations"},
            {code:"IEC 61427-1:2013",title:"Secondary Cells and Batteries for Renewable Energy Storage — general requirements and test methods"},
            {code:"Victron Energy",title:"Battery Charging Basics — CC/CV charge profile documentation and C-rate guidelines",note:"victronenergy.com"},
            {code:"NREL Tech Report",title:"NREL/TP-5400-68600 — Battery Lifetime Analysis and Simulation Tool (BLAST) Validation",note:"nrel.gov"},
          ]}/>
        </div>
      );

      // ════════════ CABLE GAUGE ════════════
      case "cable": return (
        <div>
          <SectionH icon="cable" title="Cable Gauge Calculator (AWG)" tags={[{l:"NEC 310 / 690.8",c:C.sky},{l:"IEEE 835",c:C.green},{l:"Copper Conductors",c:C.amber}]}/>
          <P>The Cable Gauge Calculator determines the minimum American Wire Gauge (AWG) conductor size required to limit resistive voltage drop to a specified percentage. Undersized cables waste energy as heat, can overheat and start fires, and reduce system voltage to levels that cause appliances to malfunction. NEC Article 690.8 and IEEE 835 both recommend ≤3% voltage drop for solar DC branch circuits.</P>

          <H4>Core Formula — Circular Mils Required</H4>
          <Formula>{`V_drop_allowed (V) = System_Voltage × (VD_pct / 100)

Required_CM = (K × 2 × L × I) / V_drop_allowed

Where:
  K = 10.75  (copper resistivity constant at 75°C, Ω·CM/ft)
  2 × L      = round-trip cable length (one-way × 2)

Select the AWG gauge with circular mils ≥ Required_CM.
Also verify the selected gauge has adequate ampacity ≥ I.`}</Formula>

          <VarTable rows={[
            ["K","Ω·CM/ft","Resistivity constant for copper at 75°C. For aluminium at 75°C, use K = 17.0. Values derived from NEC Chapter 9, Table 9."],
            ["L","feet","One-way cable length from source to load (not round-trip). The formula doubles this for round-trip resistance."],
            ["I","Amperes","Maximum continuous circuit current. For solar branch circuits, use the maximum rated array current × 1.25 (NEC 690.8 factor already applied if coming from the controller sizing step)."],
            ["V_drop_allowed","Volts","Acceptable voltage reduction across the cable. For 3% on a 24 V system: 24 × 0.03 = 0.72 V."],
            ["Required_CM","circular mils","The minimum conductor cross-sectional area. Select the smallest standard AWG size whose CM value exceeds this."],
          ]}/>

          <H4>AWG Reference Table</H4>
          <div style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,overflow:"auto",marginBottom:14}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
              <thead>
                <tr style={{borderBottom:`1px solid ${C.border}`}}>
                  {["AWG","Area (CM)","Ampacity (A)","Resistance (Ω/1000ft)","Common Use"].map(h=>(
                    <th key={h} style={{padding:"7px 10px",textAlign:"left",color:C.muted,fontSize:10,fontWeight:700,textTransform:"uppercase"}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ["14","4,110","15","3.14","Branch lighting"],
                  ["12","6,530","20","1.98","Branch circuits, small PV"],
                  ["10","10,380","30","1.24","PV branch, small arrays"],
                  ["8","16,510","40","0.778","Medium array wiring"],
                  ["6","26,250","65","0.491","Main DC runs, inverter cables"],
                  ["4","41,740","85","0.308","High-current DC, battery cables"],
                  ["2","66,360","115","0.194","Battery interconnects, large inverters"],
                  ["1/0","105,600","150","0.122","Large off-grid systems"],
                  ["2/0","133,100","175","0.097","High-current battery banks"],
                  ["4/0","211,600","230","0.061","Large commercial systems"],
                ].map((r,i)=>(
                  <tr key={i} style={{borderBottom:`1px solid ${C.border}22`}}>
                    {r.map((cell,j)=>(
                      <td key={j} style={{padding:"6px 10px",color:j===0?C.amber:j===4?C.muted:C.mutedLight,fontFamily:j<4?"'JetBrains Mono',monospace":"'Barlow',sans-serif",fontSize:j<4?12:12}}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ExampleBox title="30 A circuit, 24 V system, 15 ft one-way, 3% drop">
{`Given:  I      = 30 A
        V      = 24 V
        L      = 15 ft (one-way)
        VD_pct = 3%

V_drop_allowed = 24 × 0.03 = 0.720 V

Required_CM = (10.75 × 2 × 15 × 30) / 0.720
            = (21.5 × 450) / 0.720
            = 9,675 / 0.720
            = 13,437 CM          ← not 10,104 (common doc error)

AWG 10 has 10,380 CM < 13,437 CM ✗  (fails voltage drop — actual drop = 3.88%)
AWG 8  has 16,510 CM ≥ 13,437 CM ✓

Ampacity check — AWG 8: 40 A ≥ 30 A ✓
Actual V_drop with AWG 8: (10.75 × 30 × 30) / 16,510 = 0.586 V = 2.44% ✓

→ Use AWG 8 copper conductor.`}
          </ExampleBox>

          <WarnBox>Always check BOTH the voltage drop requirement AND the ampacity requirement. A conductor may satisfy the voltage drop formula but fail the ampacity check (or vice versa). Select the conductor that meets the more stringent of the two constraints. Ampacity limits are a fire safety requirement — never undersize for ampacity.</WarnBox>
          <TipBox>The K = 10.75 constant assumes copper at 75°C conductor temperature. In hot climates or high-current applications where conductor temperature may reach 90°C, use K = 11.5 for a conservative result. In cold climates, lower conductor resistance means slightly smaller cables are acceptable — the formula provides a safe upper bound in all conditions.</TipBox>

          <RefList refs={[
            {code:"NEC 310.14",title:"Ampacity — standard ampacity tables for copper conductors in conduit"},
            {code:"NEC 690.8(B)(1)",title:"Wiring methods — conductor sizing requirements for photovoltaic source and output circuits"},
            {code:"NEC Chapter 9, Table 9",title:"Alternating-current resistance and reactance of copper conductors — source of K constant"},
            {code:"IEEE 835-1994",title:"Standard Power Cable Ampacity Tables — comprehensive ampacity derating factors"},
            {code:"NFPA 70E",title:"Standard for Electrical Safety in the Workplace — arc flash and overcurrent protection relevant to solar wiring"},
          ]}/>
        </div>
      );

      // ════════════ PAYBACK & ROI ════════════
      case "roi": return (
        <div>
          <SectionH icon="roi" title="Payback & ROI Estimator" tags={[{l:"Compound Model",c:C.sky},{l:"NREL SAM",c:C.green},{l:"Financial Analysis",c:C.amber}]}/>
          <P>The Payback & ROI calculator uses a compound annual model that simultaneously accounts for panel output degradation and electricity price inflation year over year. This is more accurate than simple payback (which ignores both factors) and aligns with the methodology used in NREL's System Advisor Model (SAM), the standard tool for solar project financial analysis.</P>

          <H4>Year-by-Year Savings Formula</H4>
          <Formula>{`Savings_yr_n = Annual_kWh × (1 − Degradation)^(n−1)
              × Price × (1 + Inflation)^(n−1)

Where:
  n           = year number (1, 2, 3 … System_Life)
  Annual_kWh  = year-1 energy production from Annual Production Calc
  Degradation = annual panel output loss (decimal; typical 0.007 = 0.7%/yr)
  Price       = electricity cost in year 1 ($/kWh or local currency/kWh)
  Inflation   = annual electricity price increase rate (decimal; typical 0.025 = 2.5%/yr)`}</Formula>

          <H4>Payback & ROI Calculation</H4>
          <Formula>{`Net_Cost    = Total_System_Cost − Incentives_and_Rebates

Payback_Year = first year n where Σ Savings_yr_1..n ≥ Net_Cost

Total_Savings = Σ Savings_yr_1 through Savings_yr_Life

ROI (%)      = (Total_Savings − Net_Cost) / Net_Cost × 100

Net_Profit   = Total_Savings − Net_Cost`}</Formula>

          <VarTable rows={[
            ["Degradation","decimal/yr","Annual output loss due to cell degradation. Industry standard (IEC 61215 Type Approval test): ≤3% in year 1, ≤0.7%/yr thereafter. Use 0.5–1.0% for quality tier-1 panels."],
            ["Inflation","decimal/yr","Annual electricity price escalation. US EIA historical average: 2–3%/yr. EU: 3–5%/yr. Conservative scenario: 2%; aggressive: 5%. Electricity inflation increases the savings in future years."],
            ["Incentives","currency","Federal/state tax credits, utility rebates, RECs (Renewable Energy Certificates). US: IRA provides 30% Investment Tax Credit (ITC) through 2032."],
            ["Net_Cost","currency","Actual out-of-pocket cost after incentives. This is the denominator of the ROI calculation."],
          ]}/>

          <H4>Why Compound Modelling Matters</H4>
          <P>Simple payback divides net cost by year-1 savings and ignores future electricity price increases. With 3% annual electricity inflation, year-10 savings are 34% higher than year-1 savings — making the compound payback 1–2 years shorter than simple payback. Over 25 years, compound inflation adds 40–100% to total lifetime savings vs the simple model.</P>

          <ExampleBox title="$12,000 net cost, 6,000 kWh/yr, $0.15/kWh, 2.5% inflation, 0.7% degradation">
{`Net_Cost    = $12,000
Year 1:  6,000 × $0.150             = $900
Year 5:  6,000 × 0.972 × $0.167     = $974   (+8%)
Year 10: 6,000 × 0.939 × $0.189     = $1,066 (+18%)
Year 15: 6,000 × 0.901 × $0.214     = $1,157 (+29%)
Year 25: 6,000 × 0.832 × $0.272     = $1,359 (+51%)

Cumulative savings:  ~$27,400 over 25 years
Net Profit:          $27,400 − $12,000 = $15,400
ROI:                 $15,400 / $12,000 = 128%
Payback year:        ~10 years (compound model)
Simple payback:      $12,000 / $900 = 13.3 years`}
          </ExampleBox>

          <RefList refs={[
            {code:"NREL SAM v2023",title:"System Advisor Model — Financial model methodology for PV systems",note:"sam.nrel.gov"},
            {code:"IEC 61215-1:2021",title:"Terrestrial PV Modules — Design Qualification: maximum allowed degradation rates per type approval"},
            {code:"US IRA 2022",title:"Inflation Reduction Act — Section 48E Investment Tax Credit (30% ITC for residential solar through 2032)"},
            {code:"DOE SETO",title:"Solar Energy Technologies Office — Electricity Cost Trends and Avoided Cost Methodology",note:"energy.gov/eere/solar"},
            {code:"Lawrence Berkeley LBNL",title:"Tracking the Sun — Annual Utility-Scale Solar Survey (degradation rate empirical data)",note:"emp.lbl.gov"},
          ]}/>
        </div>
      );

      // ════════════ SYSTEM COST ════════════
      case "cost": return (
        <div>
          <SectionH icon="tag" title="Basic System Cost Estimator" tags={[{l:"NREL Benchmark",c:C.sky},{l:"2024 Market Data",c:C.green}]}/>
          <P>The System Cost Estimator provides indicative installed cost ranges based on NREL's annual Solar Photovoltaic System Cost Benchmark reports, adjusted by system type and regional labour cost factor. These are ballpark ranges — actual quotes will vary by equipment brand, installer, permitting fees, and utility interconnection requirements.</P>

          <H4>Formula — Estimated Installed Cost</H4>
          <Formula>{`Low_Estimate  = System_kW × 1000 × Low_Rate  × Regional_Factor
High_Estimate = System_kW × 1000 × High_Rate × Regional_Factor
Mid_Estimate  = (Low_Estimate + High_Estimate) / 2

Cost rates by system type (USD per installed watt, 2024):
  Grid-Tied (no battery):        $0.70 – $1.20 /W
  Off-Grid (with battery):       $1.50 – $2.50 /W
  Off-Grid (no battery, DC):     $0.50 – $0.90 /W`}</Formula>

          <VarTable rows={[
            ["System_kW","kW DC","Total DC peak power of the solar panel array. This is N_panels × Panel_W / 1000."],
            ["Cost_Rate","$/W","Installed cost per watt including equipment (panels, inverter, racking, wiring, BOS) and labour. Source: NREL Q1 2024 Solar PV Cost Benchmark Report."],
            ["Regional_Factor","multiplier","Adjustment for local labour market, permitting costs, and market competitiveness. Ranges from 0.9× (very rural DIY-friendly markets) to 1.3× (remote island or high-cost urban markets)."],
          ]}/>

          <H4>What the Installed Cost Covers</H4>
          {[
            ["Solar Panels","25–35%","Modules (panels) — bulk of equipment cost; falling 10–15%/yr over past decade"],
            ["Inverter / MPPT Controller","10–15%","Power conversion equipment — string inverter or MPPT charge controller"],
            ["Racking & Mounting","5–10%","Roof or ground-mount racking hardware and installation labour"],
            ["Wiring & BOS","10–15%","Balance-of-system: conduit, wire, fuses, disconnects, combiner boxes"],
            ["Battery Storage","30–40% (if applicable)","Lithium battery packs — largest single cost driver for off-grid systems"],
            ["Labour","20–30%","Electrician time, commissioning, utility paperwork — varies significantly by region"],
            ["Permitting & Interconnection","3–8%","Building permits, utility interconnection applications, inspection fees"],
          ].map((r,i)=>(
            <div key={i} className="fg-row-3c" style={{display:"grid",gridTemplateColumns:"180px 80px 1fr",gap:10,padding:"7px 12px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:6,marginBottom:5,fontSize:12}}>
              <span style={{color:C.text,fontWeight:600}}>{r[0]}</span>
              <span style={{color:C.amber,fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>{r[1]}</span>
              <span style={{color:C.mutedLight}}>{r[2]}</span>
            </div>
          ))}

          <TipBox>The off-grid with battery rate ($1.50–$2.50/W) is higher because battery costs are spread across the total kW figure. A 5 kW off-grid system with 20 kWh of LiFePO4 storage might cost $18,000–$24,000 installed — roughly $3.60–$4.80/W if you divide by panel DC capacity. Get 3+ installer quotes and check your local utility's net metering terms before committing.</TipBox>

          <RefList refs={[
            {code:"NREL Q1 2024",title:"U.S. Solar Photovoltaic System and Energy Storage Cost Benchmarks, Q1 2024 — primary source for $/W ranges",note:"nrel.gov/solar/solar-installed-system-cost"},
            {code:"Lawrence Berkeley LBNL",title:"Tracking the Sun — Annual installed cost trends for residential PV",note:"emp.lbl.gov/tracking-the-sun"},
            {code:"Wood Mackenzie",title:"US Solar Market Insight — quarterly market pricing and forecasts"},
            {code:"BloombergNEF",title:"Solar PV Module Price Index — module spot market prices (useful for international comparisons)"},
          ]}/>
        </div>
      );

      // ════════════ ROOFTOP LAYOUT ════════════
      case "layout": return (
        <div>
          <SectionH icon="house" title="Rooftop Layout Planner" tags={[{l:"NEC 690.15",c:C.sky},{l:"Fire Setback Rules",c:C.red}]}/>
          <P>The Rooftop Layout Planner calculates the maximum number of solar panels that fit within a defined usable roof area, using panel physical dimensions and a chosen mounting orientation. It produces a grid preview and total DC array power. Note that this calculator finds the theoretical maximum — real installations require mandatory fire department setbacks that reduce usable area.</P>

          <H4>Core Formula — Panel Count</H4>
          <Formula>{`Panel_W_in = Panel width in the chosen orientation (portrait or landscape)
Panel_H_in = Panel height in the chosen orientation

Columns = floor( Roof_Width_ft × 12 / Panel_W_in )
Rows    = floor( Roof_Height_ft × 12 / Panel_H_in )

Total_Panels = Columns × Rows
System_kW    = Total_Panels × Panel_Watt / 1000

Note: floor() truncates to whole panels (no partial panels).
Multiply roof dimensions by 12 to convert feet to inches.`}</Formula>

          <VarTable rows={[
            ["Roof_Width_ft","feet","Usable roof width. Measure the clear span after applying fire setbacks (typically 3 ft from ridgeline, 3 ft from eave, 3 ft from rake edges in the US)."],
            ["Roof_Height_ft","feet","Usable roof height (slope distance from eave to ridge, not projected horizontal distance)."],
            ["Panel_W_in × Panel_H_in","inches","Physical dimensions from the panel datasheet. Standard residential panels: 40 in × 68 in (portrait); commercial panels: 44 in × 88 in."],
            ["floor()","—","Integer floor function — you cannot fit a fraction of a panel. Always round down."],
          ]}/>

          <H4>Mandatory Fire Department Setbacks (US)</H4>
          {[
            ["Ridge setback","36 inches (3 ft)","Clear space from the ridgeline — required for firefighter access and ventilation"],
            ["Eave setback","18 inches (1.5 ft) min","Lower edge clearance — varies by jurisdiction (some require 36 in)"],
            ["Rake edge setback","18–36 inches","Side edge clearance for firefighter access"],
            ["Pathways","36 inches wide","Required walkways to reach roof access points and mechanical equipment"],
            ["Hip roofs","3 ft from all ridges","All ridgeline segments must maintain 3 ft clearance"],
          ].map((r,i)=>(
            <div key={i} className="fg-row-3d" style={{display:"grid",gridTemplateColumns:"180px 140px 1fr",gap:10,padding:"7px 12px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:6,marginBottom:5,fontSize:12}}>
              <span style={{color:C.text,fontWeight:600}}>{r[0]}</span>
              <span style={{color:C.red,fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>{r[1]}</span>
              <span style={{color:C.mutedLight}}>{r[2]}</span>
            </div>
          ))}

          <ExampleBox title="30 ft × 20 ft roof, 40 in × 68 in panels, portrait">
{`Roof:   30 ft wide × 20 ft tall → 360 in × 240 in
Panel:  40 in wide × 68 in tall (portrait)

Columns = floor(360 / 40) = floor(9.0)   = 9
Rows    = floor(240 / 68) = floor(3.53)  = 3

Total Panels = 9 × 3 = 27 panels
System Power  = 27 × 400 W / 1000 = 10.8 kW DC

After 3 ft (36 in) setbacks all round:
Usable width  = 360 − 72 = 288 in → floor(288/40) = 7 cols
Usable height = 240 − 72 = 168 in → floor(168/68) = 2 rows
Realistic max = 7 × 2 = 14 panels (7.2 kW) with setbacks applied`}
          </ExampleBox>

          <WarnBox>The calculator assumes panels butt up against each other with no gaps. In practice, racking systems require 2–4 inches of space between panels for clip hardware. For precise counts, subtract (N_panels−1) × 3 inches per row from the available length in each direction.</WarnBox>

          <RefList refs={[
            {code:"NEC 690.15",title:"Disconnecting means — roof access and pathway requirements (references IFC Section 605.11)"},
            {code:"IFC 605.11 (2021)",title:"International Fire Code — Solar Photovoltaic Power Systems: access and pathways"},
            {code:"California OSFM",title:"California Office of the State Fire Marshal — Solar Photovoltaic Installations Guideline (most adopted nationally)"},
            {code:"SEAOC PV2-2017",title:"Wind Design for Solar Arrays — structural loading and racking design methodology"},
            {code:"Aurora Solar / PVsyst",title:"Professional layout and shading simulation software — used for bankable system designs"},
          ]}/>
        </div>
      );

      case "sunlight": return (
        <div>
          <SectionH icon="globe" title="Sunlight Hours &amp; Location Analyzer" tags={[{l:"NREL NSRDB",c:C.sky},{l:"Peak Sun Hours",c:C.amber}]}/>
          <P>Peak Sun Hours (PSH) is the key site-specific input for every solar sizing calculation. It is not the same as hours of daylight. One peak sun hour equals 1,000 W/m² of solar irradiance received over one hour. A location with 5 PSH receives the same total daily solar energy as 5 hours of perfect perpendicular sunlight.</P>

          <H4>How Peak Sun Hours Are Measured</H4>
          <Formula>{`PSH = Total Daily Solar Irradiance (Wh/m²) / 1000 W/m²

Example — Toronto, Ontario:
  Daily irradiance (annual average) ≈ 3,800 Wh/m²
  PSH = 3,800 / 1,000 = 3.8 peak sun hours/day`}</Formula>

          <VarTable rows={[
            ["PSH","hrs/day","Peak Sun Hours — effective hours of full-intensity (1,000 W/m²) sunlight. NREL NSRDB global dataset."],
            ["GHI","Wh/m²/day","Global Horizontal Irradiance — total solar energy on a flat horizontal surface per day."],
            ["DNI","Wh/m²/day","Direct Normal Irradiance — energy from direct beam only (tracking systems). Higher than GHI at most latitudes."],
            ["1,000 W/m²","STC baseline","Standard Test Condition irradiance — divides GHI to give PSH."],
          ]}/>

          <H4>PSH by Region (Annual Averages)</H4>
          {[
            ["North Africa / Middle East","5.5 – 7.5","Extreme — very high DNI, low humidity. Ideal for utility solar."],
            ["Southwest USA / Mexico","5.0 – 7.0","Excellent — Phoenix, Las Vegas, Los Angeles."],
            ["Australia (outback)","5.0 – 6.5","Excellent — Darwin, Alice Springs, Perth."],
            ["South Africa","4.5 – 6.0","Very good — Johannesburg, Cape Town."],
            ["India (Rajasthan)","5.0 – 6.5","Very good — Delhi, Jaipur."],
            ["Southern Europe","4.0 – 5.5","Good — Madrid, Rome, Athens."],
            ["Eastern USA","3.5 – 5.0","Good — Atlanta 4.9, New York 4.1."],
            ["Central Europe","2.5 – 4.0","Moderate — Berlin 3.1, Paris 3.4, London 2.9."],
            ["Canada (south)","3.0 – 4.5","Moderate — Toronto 3.8, Calgary 4.2."],
            ["Northern Europe","1.5 – 3.0","Low — Oslo 2.0, Helsinki 2.5 (seasonal variation extreme)."],
          ].map((r,i)=>(
            <div key={i} style={{display:"grid",gridTemplateColumns:"220px 100px 1fr",gap:8,padding:"6px 10px",background:i%2===0?C.card:C.cardAlt,border:`1px solid \${C.border}`,borderRadius:6,marginBottom:4,fontSize:12}}>
              <span style={{color:C.text,fontWeight:600}}>{r[0]}</span>
              <span style={{color:C.amber,fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>{r[1]}</span>
              <span style={{color:C.mutedLight}}>{r[2]}</span>
            </div>
          ))}

          <H4>Seasonal Variation</H4>
          <P>PSH varies dramatically by season at higher latitudes. A Toronto system averaging 3.8 PSH annually may see 5.5 in July and only 1.8 in December. Size your battery bank using winter PSH values if year-round reliability is required. Use annual average PSH only for annual production estimates.</P>

          <TipBox>Always use the Sunlight Hours &amp; Location Analyzer result as the PSH input in the Solar Panels Needed and Annual Energy Production calculators. The app's 297-city database uses NREL and European PVGIS validated data.</TipBox>

          <RefList refs={[
            {code:"NREL NSRDB",title:"National Solar Radiation Database — hourly irradiance data for the Americas at 4 km resolution",note:"nrel.gov/nsrdb"},
            {code:"EU PVGIS",title:"Photovoltaic Geographical Information System — irradiance data for Europe, Africa, and Asia",note:"ec.europa.eu/jrc/pvgis"},
            {code:"IEC 61724-1",title:"Photovoltaic system performance — monitoring, measurement and data exchange"},
            {code:"ASHRAE 169",title:"Climatic Data for Building Design Standards — weather and solar resource data"},
          ]}/>
        </div>
      );

      case "power": return (
        <div>
          <SectionH icon="bulb" title="What Can My Panels Power?" tags={[{l:"Load Matching",c:C.sky},{l:"Visualiser",c:C.green}]}/>
          <P>This calculator answers the practical question: given a known solar array and optional battery, which common household or mobile appliances can realistically be powered? It matches your system's daily energy output against a library of typical appliance load profiles.</P>

          <H4>Core Formula — Daily Generation Budget</H4>
          <Formula>{`Daily_Solar_Wh = Panels × Panel_W × PSH × System_Efficiency

System_Efficiency = 0.75 to 0.85 (accounts for wiring losses,
  inverter losses, soiling, temperature derating, and mismatch)

Available_Energy = Daily_Solar_Wh + Battery_Wh × DoD (if storage present)

Appliance_Runtime_hrs = Available_Energy / Appliance_W`}</Formula>

          <VarTable rows={[
            ["Daily_Solar_Wh","Wh/day","Total energy generated by the array per day under average PSH conditions."],
            ["System_Efficiency","0.75–0.85","Derate for real-world losses: wiring (2%), inverter (5–7%), temperature (5–10%), soiling (3–5%), mismatch (2–3%)."],
            ["Battery_Wh × DoD","Wh","Usable stored energy from battery (only added if battery storage is specified)."],
            ["Appliance_W","W","Nameplate or measured running wattage of the appliance."],
          ]}/>

          <ExampleBox title="400W array, 5 PSH, 100Ah/12V battery (80% DoD)">
{`Array output:  1 × 400W × 5 PSH × 0.80 eff = 1,600 Wh/day
Battery:       100Ah × 12V × 0.80 DoD     =   960 Wh usable
Total budget:                              = 2,560 Wh/day

Appliances covered (examples):
  LED Lighting (30W, 6h)   = 180 Wh  ✓
  Laptop (45W, 4h)         = 180 Wh  ✓
  Phone charging (10W, 2h) =  20 Wh  ✓
  Fan (50W, 8h)            = 400 Wh  ✓
  Small fridge (60W, 24h)  = 1,440 Wh ✓
  Total:                   = 2,220 Wh  (under budget)`}
          </ExampleBox>

          <WarnBox>Appliance wattages are typical values. Always check the nameplate on your specific appliances. Startup surge currents (especially for motors and compressors) can be 3–7× the running wattage — size your inverter for surge, not just running load.</WarnBox>

          <RefList refs={[
            {code:"ASHRAE 90.2",title:"Energy Efficient Design of Low-Rise Residential Buildings — appliance load profiles"},
            {code:"NREL LoadProfile",title:"ResStock and ComStock — statistically validated residential appliance load data"},
          ]}/>
        </div>
      );

      case "runtime": return (
        <div>
          <SectionH icon="runtime" title="Battery Runtime Calculator" tags={[{l:"Discharge Analysis",c:C.sky},{l:"DoD & Efficiency",c:C.amber}]}/>
          <P>The Battery Runtime Calculator answers the critical off-grid question: how long will my battery bank sustain a given load before it is depleted to its depth-of-discharge limit? It accounts for inverter efficiency losses between the DC battery and the AC load.</P>

          <H4>Core Formula</H4>
          <Formula>{`Usable_Wh = Battery_kWh × 1000 × DoD × Inverter_Eff

Runtime_hrs = Usable_Wh / Load_W

Runtime_days = Runtime_hrs / 24`}</Formula>

          <VarTable rows={[
            ["Battery_kWh","kWh","Nominal battery bank capacity (nameplate rating from manufacturer)."],
            ["DoD","%","Depth of Discharge — fraction of capacity used. LiFePO4: 0.80–0.90 recommended. Lead-acid: 0.50 recommended."],
            ["Inverter_Eff","%","DC-to-AC conversion efficiency. Premium pure sine: 0.93–0.96. Budget: 0.85–0.90."],
            ["Load_W","W","Continuous AC load in watts (sum of all running appliances)."],
            ["Usable_Wh","Wh","Energy available to the load after DoD and inverter losses."],
            ["Runtime_hrs","hours","Hours until battery reaches its DoD limit."],
          ]}/>

          <ExampleBox title="10 kWh LiFePO4, 80% DoD, 93% inverter, 500W load">
{`Usable_Wh = 10,000 Wh × 0.80 × 0.93 = 7,440 Wh

Runtime = 7,440 Wh / 500 W = 14.88 hours ≈ 14 hrs 53 min

Or: 7,440 / 24 = 0.31 days (about 7.4 hrs per day if running intermittently)`}
          </ExampleBox>

          <H4>DoD Quick Reference</H4>
          {[
            ["LiFePO4 (LFP)","80–90%","Deep cycling is safe. 80% is conservative for longest life; 90% for maximum runtime."],
            ["NMC / NCA Lithium","70–80%","Slightly lower DoD recommended vs LFP for longevity at high cycle count."],
            ["AGM Lead-Acid","50%","Cycling below 50% severely shortens lifespan (typically 300–500 cycles at 50%)."],
            ["Flooded Lead-Acid","50%","Same rule as AGM. Never discharge below 50% for daily cycling applications."],
            ["Gel Lead-Acid","50–60%","Marginally better deep cycle tolerance than flooded, but still 50% recommended."],
          ].map((r,i)=>(
            <div key={i} style={{display:"grid",gridTemplateColumns:"180px 80px 1fr",gap:8,padding:"6px 10px",background:i%2===0?C.card:C.cardAlt,border:`1px solid \${C.border}`,borderRadius:6,marginBottom:4,fontSize:12}}>
              <span style={{color:C.text,fontWeight:600}}>{r[0]}</span>
              <span style={{color:C.amber,fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>{r[1]}</span>
              <span style={{color:C.mutedLight}}>{r[2]}</span>
            </div>
          ))}

          <TipBox>Runtime scales linearly with battery size. Double the battery → double the runtime. To increase runtime without adding batteries, reduce load by switching to more efficient appliances first (LED lighting, DC fridges, laptop vs desktop).</TipBox>

          <RefList refs={[
            {code:"IEEE 1013",title:"Recommended Practice for Sizing Lead-Acid Batteries for Stand-Alone PV Systems"},
            {code:"IEEE 1561",title:"Guide for Optimizing the Performance of Lead-Acid Batteries in Remote Hybrid Power Systems"},
            {code:"IEC 62619",title:"Secondary lithium cells and batteries for use in portable applications — Safety requirements"},
          ]}/>
        </div>
      );

      case "co2": return (
        <div>
          <SectionH icon="co2" title="CO₂ Offset Estimator" tags={[{l:"Environmental Impact",c:C.green},{l:"Grid Emission Factors",c:C.sky}]}/>
          <P>The CO₂ Offset Estimator quantifies the environmental benefit of a solar installation by calculating the mass of carbon dioxide emissions avoided each year. It uses nationally published grid emission factors — the average CO₂ intensity of the electricity grid the solar system displaces.</P>

          <H4>Core Formula</H4>
          <Formula>{`Annual_CO2_kg  = Annual_kWh × Grid_Emission_Factor_kg_per_kWh

Lifetime_CO2_kg = Annual_CO2_kg × System_Lifetime_years

Trees_Equivalent = Annual_CO2_kg / 22
  (1 mature tree sequesters approximately 22 kg CO₂ per year — US EPA figure)

Driving_km_Avoided = (Annual_CO2_kg × 1000) / 192
  (average car emits ~192 g CO₂ per km — IEA global average)`}</Formula>

          <VarTable rows={[
            ["Grid_Emission_Factor","kg CO₂/kWh","Mass of CO₂ emitted per kWh of grid electricity. Published annually by national energy agencies."],
            ["Annual_kWh","kWh/yr","Annual solar generation — use the Annual Energy Production Estimator output."],
            ["22 kg/tree/yr","kg CO₂","US EPA average for a mature deciduous tree sequestering carbon (EPA: 'Greenhouse Gas Equivalencies Calculator')."],
            ["192 g/km","g CO₂/km","IEA 2023 global average for passenger car emissions."],
          ]}/>

          <H4>Grid Emission Factors by Region (2023)</H4>
          {[
            ["USA (national avg)","0.386","US EPA eGRID — varies significantly by state (WA: 0.08, WV: 0.82)"],
            ["Canada (national avg)","0.120","NRCan — heavily hydro-dominated grid"],
            ["United Kingdom","0.233","DESNZ — Carbon Factors (2023)"],
            ["Australia (NEM avg)","0.480","AEMO — National Electricity Market, coal-heavy"],
            ["Germany","0.380","UBA — Umweltbundesamt"],
            ["India (national avg)","0.709","CEA — Central Electricity Authority, coal-heavy"],
            ["South Africa","0.928","IPCC — Eskom coal-dominated grid"],
            ["World average","0.500","IEA World Energy Outlook 2023"],
            ["France","0.056","RTE — Nuclear-dominated, lowest in G7"],
          ].map((r,i)=>(
            <div key={i} style={{display:"grid",gridTemplateColumns:"220px 100px 1fr",gap:8,padding:"6px 10px",background:i%2===0?C.card:C.cardAlt,border:`1px solid \${C.border}`,borderRadius:6,marginBottom:4,fontSize:12}}>
              <span style={{color:C.text,fontWeight:600}}>{r[0]}</span>
              <span style={{color:C.green,fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>{r[1]} kg/kWh</span>
              <span style={{color:C.mutedLight}}>{r[2]}</span>
            </div>
          ))}

          <ExampleBox title="5 kW system, Ontario Canada, 25-year life">
{`Annual production: 5,000W × 4.2 PSH × 365 × 0.80 eff = 6,132 kWh/yr
Grid factor (ON): 0.030 kg/kWh (Ontario: almost entirely hydro + nuclear)

Annual CO₂ offset = 6,132 × 0.030 = 184 kg/yr
25-year offset    = 184 × 25     = 4,600 kg (4.6 tonnes)
Trees equivalent  = 184 / 22     = 8 trees/yr

Note: Ontario has an exceptionally clean grid.
Using the Canadian national average (0.120): 736 kg/yr, 18,400 kg lifetime.`}
          </ExampleBox>

          <RefList refs={[
            {code:"US EPA eGRID",title:"Emissions & Generation Resource Integrated Database — US state-level grid emission factors (epa.gov/egrid)"},
            {code:"IEA World Energy",title:"World Energy Outlook — global and regional electricity emission intensities (iea.org)"},
            {code:"DESNZ UK",title:"UK Government GHG Conversion Factors for Company Reporting"},
            {code:"IPCC AR6",title:"Intergovernmental Panel on Climate Change — Sixth Assessment Report, Chapter 6: Energy Systems"},
            {code:"US EPA GHG Calc",title:"Greenhouse Gas Equivalencies Calculator — tree and vehicle equivalency factors (epa.gov)"},
          ]}/>
        </div>
      );

      case "gensizing": return (
        <div>
          <SectionH icon="generator" title="Generator Sizing Guide" tags={[{l:"Altitude Derating",c:C.amber},{l:"Temp Derating",c:C.red},{l:"Fuel Consumption",c:C.muted}]}/>
          <P>A backup generator complements a solar + battery system by providing power during extended cloudy periods that exhaust battery storage. Correct generator sizing requires adding a safety headroom margin above the continuous load, then applying derating factors for altitude and ambient temperature — both of which reduce a generator's rated output.</P>

          <H4>Sizing Formula</H4>
          <Formula>{`Required_kW_continuous = Continuous_Load_W × 1.20 / 1000
  (20% headroom above continuous load — standard industry practice)

Required_kW_peak = Peak_Load_W × 1.10 / 1000
  (10% headroom above peak/startup load)

Recommended_kW = max(Required_kW_continuous, Required_kW_peak)

Then apply combined derating:
Recommended_kW_derated = Recommended_kW / (Altitude_Derate × Temp_Derate)`}</Formula>

          <H4>Derating Factors</H4>
          <Formula>{`Altitude_Derate = max(0.60,  1 − (Elevation_m / 300) × 0.03)
  → 3% power loss per 300m above sea level
  → capped at 40% total derating (60% output minimum)

Temp_Derate = max(0.70,  1 − ((Temp_C − 25) / 10) × 0.04)   if Temp_C > 25°C
           = 1.00                                             if Temp_C ≤ 25°C
  → 4% power loss per 10°C above 25°C (IEC 60034 standard)
  → capped at 30% total derating (70% output minimum)`}</Formula>

          <VarTable rows={[
            ["Continuous_Load_W","W","Sum of all appliances that will run simultaneously for extended periods."],
            ["Peak_Load_W","W","Maximum instantaneous draw, including motor startup surges (typically 2–3× motor nameplate)."],
            ["1.20 headroom","—","20% above continuous load = NEC-standard safety margin for generator sizing."],
            ["Altitude_Derate","0.60–1.00","Air becomes thinner at altitude → engine makes less power. 3% loss per 300m is a common engine manufacturer guideline."],
            ["Temp_Derate","0.70–1.00","Hot air is less dense → engine loses power. Applies above 25°C. 4% per 10°C based on IEC 60034."],
          ]}/>

          <H4>Fuel Consumption Estimates (at 75% rated load)</H4>
          {[
            ["Gasoline","0.30 L/kW/hr","Most common portable generator fuel. Volatile in heat."],
            ["Diesel","0.26 L/kW/hr","More efficient per kW, better longevity, higher initial cost."],
            ["Propane (LPG)","0.38 L/kW/hr","Good for long-term storage. Widely available off-grid."],
            ["Natural Gas","0.45 m³/kW/hr","Requires pipeline connection. Not typically portable."],
          ].map((r,i)=>(
            <div key={i} style={{display:"grid",gridTemplateColumns:"160px 140px 1fr",gap:8,padding:"6px 10px",background:i%2===0?C.card:C.cardAlt,border:`1px solid \${C.border}`,borderRadius:6,marginBottom:4,fontSize:12}}>
              <span style={{color:C.text,fontWeight:600}}>{r[0]}</span>
              <span style={{color:C.amber,fontFamily:"'JetBrains Mono',monospace",fontWeight:700}}>{r[1]}</span>
              <span style={{color:C.mutedLight}}>{r[2]}</span>
            </div>
          ))}

          <ExampleBox title="1,500W continuous, 3,500W peak, 1,500m altitude, 35°C">
{`Continuous required:  1,500 × 1.20 / 1000 = 1.80 kW (at sea level, 25°C)
Peak required:        3,500 × 1.10 / 1000 = 3.85 kW (at sea level, 25°C)
Base recommended:     max(1.80, 3.85)       = 3.85 kW

Altitude derate:  1 − (1500/300 × 0.03) = 1 − 0.15 = 0.85
Temp derate:      1 − ((35−25)/10 × 0.04) = 1 − 0.04 = 0.96

Combined derate: 0.85 × 0.96 = 0.816

Derated size: 3.85 / 0.816 = 4.72 kW → buy a 5 kW generator`}
          </ExampleBox>

          <WarnBox>Never run a generator at more than 80% of its rated load for extended periods. This is why the 20% headroom is applied before derating — the combined effect ensures the unit runs safely within its thermal limits.</WarnBox>

          <RefList refs={[
            {code:"IEC 60034-1",title:"Rotating Electrical Machines — Rating and Performance (temperature derating basis)"},
            {code:"ISO 8528-1",title:"Reciprocating Internal Combustion Engine Driven AC Generating Sets — standard ratings"},
            {code:"NEC 445.13",title:"Generators — overcurrent protection and conductor sizing"},
            {code:"NFPA 110",title:"Standard for Emergency and Standby Power Systems — installation and performance requirements"},
          ]}/>
        </div>
      );

      default: return <div style={{color:C.muted,padding:20}}>Select a calculator from the list.</div>;
    }
  };

  return (
    <div className="fg-sidebar" style={{display:"grid",gridTemplateColumns:"200px 1fr",gap:20,alignItems:"start"}}>

      {/* ── Sidebar navigation — sticky ── */}
      <div className="fg-sticky"
        style={{position:"sticky",top:76,background:C.cardAlt,
          border:`1px solid ${C.border}`,borderRadius:10,padding:8,
          display:"flex",flexDirection:"column",gap:2,
          maxHeight:"calc(100vh - 120px)",overflowY:"auto",
          boxShadow:`0 0 0 1px ${activeColorBorder}, 0 4px 18px ${activeColorGlow}`,
          transition:"box-shadow .4s ease"}}>

        {/* Section count label */}
        <div style={{padding:"6px 10px 8px",borderBottom:`1px solid ${C.border}33`,marginBottom:4}}>
          <div style={{fontSize:10,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:".08em"}}>
            Formula Guide
          </div>
          <div style={{fontSize:11,color:activeColor,fontWeight:600,marginTop:2,transition:"color .3s",display:"flex",alignItems:"center",gap:4}}>
            {ICON_DEFS[activeItem.icon] ? <Icon id={activeItem.icon} size={12}/> : <span>{activeItem.icon}</span>}
            {activeItem.label}
          </div>
        </div>

        {navItems.map(item=>{
          const isActive = activeId === item.id;
          const isPulse  = pulseId === item.id;
          return (
            <button key={item.id} onClick={()=>handleSelect(item)}
              style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",borderRadius:7,
                border:"none",
                background:isActive ? item.color+"22" : "transparent",
                color:isActive ? item.color : C.mutedLight,
                cursor:"pointer",fontSize:12,fontFamily:"'Barlow',sans-serif",
                fontWeight:isActive?700:400,
                textAlign:"left",
                transition:"background .2s,color .2s,border-color .2s",
                borderLeft:`3px solid ${isActive ? item.color : "transparent"}`,
                /* Subtle right-side accent when active */
                boxShadow:isActive ? `inset 0 0 12px ${item.color}18` : "none"}}>
              <span className={isPulse?"fg-nav-icon pulse":"fg-nav-icon"}
                style={{fontSize:14,flexShrink:0,display:"inline-flex",alignItems:"center"}}>
                {ICON_DEFS[item.icon] ? <Icon id={item.icon} size={14}/> : item.icon}
              </span>
              <span style={{lineHeight:1.2}}>{item.label}</span>
              {isActive&&(
                <span style={{marginLeft:"auto",width:5,height:5,borderRadius:"50%",
                  background:item.color,boxShadow:`0 0 6px ${item.color}`,flexShrink:0}}/>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Content area — scrollable ── */}
      <div ref={contentRef}
        className={`fg-content-panel${glowing?" glow-active":""}`}
        style={{
          "--fg-glow": activeColor,
          "--fg-glow-bg": activeColorBg,
          background: C.card,
          border: `1px solid ${glowing ? activeColorBorder : C.border}`,
          overflowY: "auto",
          maxHeight: "calc(100vh - 120px)",
          boxShadow: glowing
            ? `0 0 0 2px ${activeColorBorder}, 0 8px 32px ${activeColor}20`
            : `0 4px 24px rgba(0,0,0,.12)`,
          transition: "border-color .35s ease, box-shadow .35s ease",
        }}>

        {/* Breadcrumb / category identifier strip */}
        <div className="fg-breadcrumb"
          style={{
            "--fg-glow": activeColor,
            "--fg-glow-bg": activeColorBg,
          }}>
          <span style={{display:"inline-flex",alignItems:"center"}}>{ICON_DEFS[activeItem.icon] ? <Icon id={activeItem.icon} size={16}/> : <span style={{fontSize:16,lineHeight:1}}>{activeItem.icon}</span>}</span>
          <span style={{color:activeColor,fontFamily:"'Barlow Condensed',sans-serif",
            fontSize:13,fontWeight:800,letterSpacing:".06em",textTransform:"uppercase"}}>
            {activeItem.label}
          </span>
          <span style={{color:C.muted,fontWeight:400,textTransform:"none",letterSpacing:0,fontSize:11,marginLeft:4}}>
            — Formula Reference
          </span>
          {/* Live colour dot */}
          <span style={{marginLeft:"auto",display:"inline-flex",alignItems:"center",gap:4,flexShrink:0}}>
            <span style={{width:7,height:7,borderRadius:"50%",background:activeColor,
              boxShadow:`0 0 8px ${activeColor}`,display:"inline-block"}}/>
          </span>
        </div>

        {/* Actual content with fade-in animation on every category change */}
        <div key={activeId} className="fg-content-body">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

function ResourcesSection() {
  const [gTerm,setGTerm]=useState("");const [gDef,setGDef]=useState("");const [sysActive,setSysActive]=useState(null);
  const sysNodes=[
    {id:"sun",icon:"sun",label:"Sun",desc:"The ultimate energy source. Photons strike solar panels at 186,000 miles per second to kick off the photovoltaic effect. The sun delivers about 1,000 W/m² at peak intensity."},
    {id:"panel",icon:"panel",label:"Panel",desc:"Converts sunlight into DC electricity via the photovoltaic effect. Panels are rated in watts at STC (Standard Test Conditions: 1,000 W/m², 25°C). Real-world output is 75–85% of STC rating due to heat, soiling, and angle losses."},
    {id:"ctrl",icon:"settings",label:"Controller",desc:"Regulates charging between panels and batteries. MPPT controllers are 25–30% more efficient by converting excess panel voltage to usable current. Always use MPPT for 24V/48V systems or when panels exceed battery voltage by more than 5V."},
    {id:"batt",icon:"battery",label:"Battery",desc:"Stores DC energy for use at night or during cloudy periods. LiFePO4 (lithium) offers 80–90% usable DoD and 2,000–6,000+ cycles vs 50% DoD and 300–500 cycles for lead-acid. Size for 2–3 days of autonomy for off-grid systems."},
    {id:"inv",icon:"inverter",label:"Inverter",desc:"Converts 12/24/48V DC to 120/240V AC for household appliances. Pure sine wave inverters work with all devices including sensitive electronics and motors. Must handle both continuous watts AND startup surge currents (2–3×)."},
    {id:"load",icon:"house",label:"Load",desc:"Your appliances. Total daily load (Wh/day) is the foundation of every calculation — always start here with the Total Load Calculator before sizing any other component."},
  ];
  const tips=[
    {icon:"compass",title:"Optimal Tilt",desc:"Face panels toward the equator at an angle equal to your latitude. Adjust ±15° for seasonal optimization."},
    {icon:"snowflake",title:"Avoid Shading",desc:"Even 10% shade on one cell can reduce an entire string's output by 50%. Conduct a shade analysis at different times of day."},
    {icon:"wind",title:"Ensure Airflow",desc:"Panels lose ~0.5% efficiency per °C above 25°C. Allow 4–6\" clearance beneath panels for cooling airflow."},
    {icon:"wrench",title:"Regular Cleaning",desc:"Dust and soiling can reduce output 10–25%. Clean with soft brush and water every 3–6 months in dry climates."},
    {icon:"cable",title:"Correct Wire Sizing",desc:"Undersized wires waste energy as heat. Use Cable Gauge Calculator — 3% voltage drop max for solar DC runs."},
    {icon:"settings",title:"Use MPPT Controllers",desc:"MPPT recovers 25–30% more power than PWM, especially effective in cold or variable conditions."},
  ];
  const [resTab,setResTab]=useState("system");
  const resTabs=[
    {id:"system",  icon:"zap", label:"How It Works"},
    {id:"formulas",icon:"microscope", label:"Formula Guide"},
    {id:"glossary",icon:"book", label:"Solar Glossary"},
    {id:"tips",    icon:"bulb", label:"Optimization Tips"},
    {id:"bill",    icon:"clipboard", label:"Electricity Bill"},
  ];
  return (
    <div className="scp-section" style={{padding:"48px 24px",background:C.bg}}>
      <div style={{maxWidth:"var(--content-w)",margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <h2 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:36,fontWeight:800,color:C.text,margin:"0 0 8px",textTransform:"uppercase"}}>Solar Resources & Guides</h2>
        </div>

        {/* Tab bar — sticky */}
        <div className="scp-tabs" style={{display:"flex",gap:6,marginBottom:20,flexWrap:"wrap",
          position:"sticky",top:58,zIndex:40,
          background:C.bg,paddingBottom:12,
          borderBottom:`1px solid ${C.border}44`}}>
          {resTabs.map(t=>(
            <button key={t.id} onClick={()=>setResTab(t.id)}
              className="scp-tab"
              style={{
                border:`1px solid ${resTab===t.id?C.amber:C.border}`,
                background:resTab===t.id?C.amberGlow:"transparent",
                color:resTab===t.id?C.amber:C.mutedLight,
                cursor:"pointer",fontWeight:600,
                fontFamily:"'Barlow',sans-serif",transition:"all .2s",
              }}>
              <Icon id={t.icon} size={14}/>
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* ── Tab: How a Solar System Works ── */}
        {resTab==="system"&&(
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:24}}>
            <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:20,fontWeight:700,color:C.text,margin:"0 0 6px",textTransform:"uppercase"}}>⚡ How a Solar System Works</h3>
            <p style={{color:C.muted,fontSize:13,margin:"0 0 20px"}}>Power flows top to bottom through each component. Click any node to learn its role.</p>
            <div className="fg-sidebar" style={{display:"grid",gridTemplateColumns:"220px 1fr",gap:20,alignItems:"start"}}>
              <div style={{display:"flex",flexDirection:"column",alignItems:"stretch"}}>
                {sysNodes.map((n,i)=>{
                  const isDC=i<4;
                  const connClass=isDC?"flow-vconn":"flow-vconn sky-vconn";
                  const tag=i===0?null:isDC?"DC":"AC";
                  return (
                    <div key={n.id}>
                      <button className={`sys-node${sysActive===n.id?" active":""}${n.id==="sun"?" sun-node":""}`} onClick={()=>setSysActive(sysActive===n.id?null:n.id)}>
                        <span className="sn-icon"><Icon id={n.icon} size={24} color="currentColor"/></span>
                        <span className="sn-label">{n.label}</span>
                        {tag&&<span className={`sn-tag ${isDC?"dc":"ac"}`}>{tag}</span>}
                      </button>
                      {i<sysNodes.length-1&&<div className={connClass}><span className="vdot"/></div>}
                    </div>
                  );
                })}
              </div>
              <div>
                {sysActive?(
                  <div style={{background:C.cardAlt,border:`1px solid ${C.amber}44`,borderRadius:10,padding:18}}>
                    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12,borderBottom:`1px solid ${C.border}`,paddingBottom:10}}>
                      <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center"}}><Icon id={sysNodes.find(n=>n.id===sysActive)?.icon||"zap"} size={28}/></span>
                      <div>
                        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:18,fontWeight:700,color:C.amber,textTransform:"uppercase",letterSpacing:".04em",lineHeight:1}}>{sysNodes.find(n=>n.id===sysActive)?.label}</div>
                        <div style={{fontSize:11,color:C.muted,marginTop:2}}>{sysNodes.findIndex(n=>n.id===sysActive)<4?"DC component":"AC component"}</div>
                      </div>
                    </div>
                    <p style={{color:C.mutedLight,fontSize:14,margin:0,lineHeight:1.75,textAlign:"justify",hyphens:"auto"}}>{sysNodes.find(n=>n.id===sysActive)?.desc}</p>
                  </div>
                ):(
                  <div style={{background:C.cardAlt,border:`1px solid ${C.border}`,borderRadius:10,padding:20,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:160,textAlign:"center"}}>
                    <div style={{fontSize:28,marginBottom:8,opacity:.4}}>👆</div>
                    <p style={{color:C.muted,fontSize:13,margin:0,lineHeight:1.6}}>Click any component<br/>to learn its role</p>
                    <div style={{marginTop:16,display:"flex",flexDirection:"column",gap:6,width:"100%"}}>
                      <div style={{display:"flex",alignItems:"center",gap:8,justifyContent:"center"}}>
                        <div style={{width:20,height:4,background:C.amber,borderRadius:2}}/><span style={{fontSize:11,color:C.muted}}>DC — direct current</span>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:8,justifyContent:"center"}}>
                        <div style={{width:20,height:4,background:C.sky,borderRadius:2}}/><span style={{fontSize:11,color:C.muted}}>AC — alternating current</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── Tab: Solar Glossary ── */}
        {resTab==="glossary"&&(
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:24}}>
            <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:20,fontWeight:700,color:C.text,margin:"0 0 4px",textTransform:"uppercase"}}>📚 Solar Glossary</h3>
            <p style={{color:C.muted,fontSize:13,margin:"0 0 16px"}}>Definitions and common questions. {Object.keys(GLOSSARY).length} entries across solar concepts and FAQ.</p>
            <div style={{display:"flex",gap:8,marginBottom:14}}>
              <Inp value={gTerm} onChange={e=>setGTerm(e.target.value)} placeholder="Search or type a term…"
                onKeyDown={e=>{if(e.key==="Enter"){const d=GLOSSARY[gTerm];setGDef(d||`"${gTerm}" is not in the glossary yet.`);}}}/>
              <Btn onClick={()=>{const d=GLOSSARY[gTerm];setGDef(d||`"${gTerm}" is not in the glossary yet. Try selecting a term from the list.`);}} sm>Look Up</Btn>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"minmax(160px,220px) 1fr",gap:0,border:`1px solid ${C.border}`,borderRadius:8,overflow:"hidden"}}>
              <div style={{background:C.cardAlt,borderRight:`1px solid ${C.border}`,overflowY:"auto",maxHeight:420}}>
                {(()=>{
                  const faqKeys=["How many solar panels do I need?","MPPT vs PWM — which is better?","Is solar worth it for an RV or van?","How long do solar batteries last?","What size inverter do I need?","Do solar panels work on cloudy days?","Can I go fully off-grid with solar?","What maintenance do solar panels need?","How does net metering work?","What's the best battery type for solar?","How do I size a battery for backup power?"];
                  const termKeys=Object.keys(GLOSSARY).filter(k=>!faqKeys.includes(k)).sort();
                  const isFAQ=t=>faqKeys.includes(t);
                  const renderBtn=(t)=>(
                    <button key={t} onClick={()=>{setGTerm(t);setGDef(GLOSSARY[t]);}}
                      style={{display:"block",width:"100%",textAlign:"left",padding:"9px 14px",
                        background:gTerm===t?(isFAQ(t)?`${C.sky}22`:C.amberGlow):"transparent",
                        borderBottom:`1px solid ${C.border}22`,border:"none",
                        borderLeft:gTerm===t?`3px solid ${isFAQ(t)?C.sky:C.amber}`:"3px solid transparent",
                        color:gTerm===t?(isFAQ(t)?C.sky:C.amber):C.mutedLight,
                        fontSize:12,fontWeight:gTerm===t?700:400,fontFamily:"'Barlow',sans-serif",
                        cursor:"pointer",lineHeight:1.4,transition:"background .12s,color .12s"}}
                      onMouseEnter={e=>{if(gTerm!==t){e.currentTarget.style.background=C.cardAlt;e.currentTarget.style.color=C.text;}}}
                      onMouseLeave={e=>{if(gTerm!==t){e.currentTarget.style.background="transparent";e.currentTarget.style.color=C.mutedLight;}}}
                    >{t}</button>
                  );
                  return (<>
                    <div style={{padding:"7px 14px 5px",fontSize:9,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:".08em",borderBottom:`1px solid ${C.border}22`}}>Terms</div>
                    {termKeys.map(renderBtn)}
                    <div style={{padding:"8px 14px 5px",fontSize:9,color:C.sky,fontWeight:700,textTransform:"uppercase",letterSpacing:".08em",borderBottom:`1px solid ${C.border}22`,borderTop:`1px solid ${C.border}33`,marginTop:4}}>Common Questions</div>
                    {faqKeys.map(renderBtn)}
                  </>);
                })()}
              </div>
              <div style={{background:C.cardAlt,padding:20,minHeight:180,display:"flex",flexDirection:"column",justifyContent:gDef?"flex-start":"center"}}>
                {gDef?(
                  <>
                    {(()=>{
                      const isFAQ=["How many solar panels do I need?","MPPT vs PWM — which is better?","Is solar worth it for an RV or van?","How long do solar batteries last?","What size inverter do I need?","Do solar panels work on cloudy days?","Can I go fully off-grid with solar?","What maintenance do solar panels need?","How does net metering work?","What's the best battery type for solar?","How do I size a battery for backup power?"].includes(gTerm);
                      return (<>
                        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10,paddingBottom:8,borderBottom:`1px solid ${C.border}`}}>
                          {isFAQ&&<span style={{fontSize:10,color:C.sky,fontWeight:700,padding:"2px 7px",border:`1px solid ${C.sky}55`,borderRadius:10,textTransform:"uppercase",letterSpacing:".06em",flexShrink:0}}>FAQ</span>}
                          <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:17,fontWeight:700,color:isFAQ?C.sky:C.amber,textTransform:isFAQ?"none":"uppercase",letterSpacing:isFAQ?".01em":".04em"}}>{gTerm}</span>
                        </div>
                        <p style={{color:C.text,fontSize:14,lineHeight:1.8,margin:0,textAlign:"justify",hyphens:"auto"}}>{gDef}</p>
                      </>);
                    })()}
                  </>
                ):(
                  <div style={{textAlign:"center",color:C.muted}}>
                    <div style={{fontSize:28,marginBottom:8}}>📖</div>
                    <div style={{fontSize:13,lineHeight:1.6}}>Select a term from the list<br/>to read its definition.</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── Tab: Optimization Tips ── */}
        {resTab==="tips"&&(
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:24}}>
            <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:20,fontWeight:700,color:C.text,margin:"0 0 16px",textTransform:"uppercase"}}>💡 Optimization Tips</h3>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:12}}>
              {tips.map(t=>(
                <div key={t.title} style={{background:C.cardAlt,border:`1px solid ${C.border}`,borderRadius:8,padding:16}}>
                  <div style={{marginBottom:8,color:C.amber}}><Icon id={t.icon} size={22}/></div>
                  <h4 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:14,fontWeight:700,color:C.amber,margin:"0 0 6px",textTransform:"uppercase"}}>{t.title}</h4>
                  <p style={{color:C.muted,fontSize:13,margin:0,lineHeight:1.6,textAlign:"justify",hyphens:"auto"}}>{t.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Tab: Reading Your Electricity Bill ── */}
        {resTab==="bill"&&(
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:24}}>
            <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:20,fontWeight:700,color:C.text,margin:"0 0 10px",textTransform:"uppercase"}}>📄 Reading Your Electricity Bill</h3>
            <p style={{color:C.muted,fontSize:14,margin:"0 0 20px",lineHeight:1.7,textAlign:"justify"}}>Your monthly kWh consumption is the most important solar sizing input. Divide by the number of billing days to get your daily average, then multiply by 1,000 to convert to Wh/day — the figure used by most calculators on this site.</p>
            <div style={{background:C.cardAlt,border:`1px solid ${C.border}`,borderRadius:8,padding:20,fontFamily:"'JetBrains Mono',monospace",fontSize:13,marginBottom:16}}>
              <div style={{color:C.mutedLight,marginBottom:14,borderBottom:`1px solid ${C.border}`,paddingBottom:10,fontWeight:600}}>Utility Power Co. — Monthly Statement</div>
              {[
                {label:"Total Consumption",value:"750 kWh",note:"← Target for solar generation"},
                {label:"Billing Period",value:"30 Days",note:""},
                {label:"Daily Average",value:"25 kWh/day",note:"→ 25,000 Wh/day for calculators"},
                {label:"Average Rate",value:"$0.15/kWh",note:"← Use in ROI Calculator"},
              ].map(r=>(
                <div key={r.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8,flexWrap:"wrap",gap:4}}>
                  <span style={{color:C.muted}}>{r.label}:</span>
                  <span style={{color:C.amber}}>{r.value}</span>
                  {r.note&&<span style={{color:C.muted,fontSize:10,marginLeft:8,fontStyle:"italic"}}>{r.note}</span>}
                </div>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:10}}>
              {[
                {step:"①",title:"Find Monthly kWh","desc":"Look for 'Total Energy Used', 'kWh Consumed', or 'Usage' on your bill. This is your baseline."},
                {step:"②",title:"Calculate Daily Average","desc":"Divide monthly kWh by the number of days in the billing period (usually 28–31)."},
                {step:"③",title:"Convert to Wh","desc":"Multiply daily kWh by 1,000 to get Wh/day. Enter this into the Total Load Calculator or Solar Panels Needed."},
                {step:"④",title:"Note the Rate","desc":"Your $/kWh rate is needed for the Payback & ROI Calculator to estimate annual savings accurately."},
              ].map(s=>(
                <div key={s.step} style={{background:C.cardAlt,border:`1px solid ${C.border}`,borderRadius:8,padding:14}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                    <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:20,fontWeight:800,color:C.amber}}>{s.step}</span>
                    <h4 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:14,fontWeight:700,color:C.text,margin:0,textTransform:"uppercase"}}>{s.title}</h4>
                  </div>
                  <p style={{color:C.muted,fontSize:12,margin:0,lineHeight:1.6,textAlign:"justify",hyphens:"auto"}}>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {resTab==="formulas"&&(
          <FormulaGuideTab/>
        )}

      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   CONTACT SECTION
   Security layers:
   1. Honeypot          — hidden field bots fill, humans never see
   2. Timing guard      — <3 s submissions silently blocked
   3. Maths CAPTCHA     — random arithmetic, verified client-side
   4. Rate limiter      — max 3 opens/hour tracked in sessionStorage
   5. Input sanitiser   — strips HTML tags, enforces length caps
   6. Mailto delivery   — opens user's own email client (Outlook,
                          Gmail, Apple Mail etc). No API key stored
                          in source code. No backend required.
══════════════════════════════════════════════════════════ */

/* ── Rate limiter — tracks mailto opens in sessionStorage ─────
   Max MAX_CONTACT_PER_HOUR attempts per browser session per hour.
   After limit hit, shows a cooldown timer.                     */
const MAX_CONTACT_PER_HOUR = 3;
const RATE_KEY = "scp_contact_rate";

function getRateData() {
  try {
    const d = JSON.parse(sessionStorage.getItem(RATE_KEY) || "{}");
    const now = Date.now();
    // Keep only attempts in the last 60 minutes
    const recent = (d.attempts || []).filter(t => now - t < 3600000);
    return { attempts: recent };
  } catch { return { attempts: [] }; }
}
function recordAttempt() {
  try {
    const d = getRateData();
    d.attempts.push(Date.now());
    sessionStorage.setItem(RATE_KEY, JSON.stringify(d));
  } catch {}
}
function getRemainingCooldown() {
  const d = getRateData();
  if (d.attempts.length < MAX_CONTACT_PER_HOUR) return 0;
  const oldest = Math.min(...d.attempts);
  const ms = 3600000 - (Date.now() - oldest);
  return Math.max(0, Math.ceil(ms / 60000)); // minutes remaining
}

/* ── Math challenge generator ─────────────────────────────── */
function makeMathQ() {
  const ops = ["+", "-", "×"];
  const op  = ops[Math.floor(Math.random() * ops.length)];
  let a, b, answer;
  if (op === "+") { a = Math.floor(Math.random()*20)+1;  b = Math.floor(Math.random()*20)+1; answer = a+b; }
  else if (op==="-") { a = Math.floor(Math.random()*20)+10; b = Math.floor(Math.random()*10)+1; answer = a-b; }
  else { a = Math.floor(Math.random()*9)+2; b = Math.floor(Math.random()*9)+2; answer = a*b; }
  return { question:`${a} ${op} ${b}`, answer };
}

/* ── Contact email address (set this before going live) ──────
   Replace with your actual email address.                    */
const CONTACT_EMAIL = "hello@solarcalculatorpros.com";

function ContactSection() {
  const [form, setForm]       = useState({name:"", email:"", message:""});
  const [honey, setHoney]     = useState("");
  const [mathQ]               = useState(makeMathQ);
  const [mathAns, setMathAns] = useState("");
  const [startTime]           = useState(Date.now());
  const [status, setStatus]   = useState("idle"); // idle | sent | blocked | rate
  const [errMsg, setErrMsg]   = useState("");
  const [cooldown, setCooldown] = useState(() => getRemainingCooldown());

  // Refresh cooldown display every 30 s
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => {
      const c = getRemainingCooldown();
      setCooldown(c);
      if (c === 0) clearInterval(t);
    }, 30000);
    return () => clearInterval(t);
  }, [cooldown]);

  const valid = form.name.trim() && form.email.trim() && form.message.trim() && mathAns.trim();

  const handleSubmit = () => {
    if (!valid) return;

    // ── Layer 1: Honeypot ────────────────────────────────────
    if (honey) { setStatus("sent"); return; } // silent block

    // ── Layer 2: Timing guard (<3 s = bot) ──────────────────
    if ((Date.now() - startTime) / 1000 < 3) { setStatus("sent"); return; }

    // ── Layer 3: Rate limit ──────────────────────────────────
    const c = getRemainingCooldown();
    if (c > 0) { setCooldown(c); setStatus("rate"); return; }

    // ── Layer 4: Math CAPTCHA ────────────────────────────────
    const ans = parseInt(mathAns.trim(), 10);
    if (isNaN(ans) || ans !== mathQ.answer) {
      setErrMsg(`Incorrect — try again. (Hint: ${mathQ.question} = ?)`);
      setMathAns("");
      return;
    }

    // ── Layer 5: Sanitise inputs ─────────────────────────────
    const clean = s => s.replace(/<[^>]*>/g,"").trim().slice(0,2000);
    const name    = clean(form.name);
    const email   = clean(form.email);
    const message = clean(form.message);

    // ── Layer 6: Open user's email client ───────────────────
    const subject = encodeURIComponent(`Message from ${name} — Solar Calculator Pros`);
    const body    = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n\n` +
      `---\nSent via solarcalculatorpros.com`
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

    recordAttempt();
    setStatus("sent");
  };

  // ── Rate-limited state ───────────────────────────────────────────────────
  if (status === "rate" || cooldown > 0) return (
    <div className="scp-section" style={{padding:"48px 24px",background:C.bg}}>
      <div style={{maxWidth:"min(580px,var(--content-w))",margin:"0 auto",textAlign:"center"}}>
        <Icon id="warn" size={40} style={{margin:"0 auto 12px"}}/>
        <h2 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:28,fontWeight:800,
          color:C.amber,margin:"0 0 8px",textTransform:"uppercase"}}>Too Many Attempts</h2>
        <p style={{color:C.muted,fontSize:14}}>
          You've reached the limit of {MAX_CONTACT_PER_HOUR} messages per hour.
          {cooldown > 0 ? ` Please try again in about ${cooldown} minute${cooldown!==1?"s":""}.` : ""}
        </p>
      </div>
    </div>
  );

  return (
    <div className="scp-section" style={{padding:"48px 24px",background:C.bg}}>
      <div style={{maxWidth:"min(580px,var(--content-w))",margin:"0 auto"}}>

        {/* Header */}
        <div style={{textAlign:"center",marginBottom:32}}>
          <h2 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:36,fontWeight:800,
            color:C.text,margin:"0 0 8px",textTransform:"uppercase"}}>Contact Us</h2>
          <p style={{color:C.muted,fontSize:15,margin:0}}>
            Questions, feedback, or suggestions? We'd love to hear from you.
          </p>
        </div>

        {/* Success */}
        {status==="sent" ? (
          <div style={{background:`${C.green}22`,border:`1px solid ${C.green}66`,
            borderRadius:12,padding:32,textAlign:"center"}}>
            <Icon id="checkCircle" size={40} style={{margin:"0 auto 12px"}}/>
            <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",color:C.green,
              fontSize:22,fontWeight:700,margin:"0 0 8px"}}>Email Client Opening…</h3>
            <p style={{color:C.muted,fontSize:14,margin:"0 0 10px"}}>
              Your email app (Outlook, Gmail, Apple Mail, etc.) should open with your
              message pre-filled. Just hit Send.
            </p>
            <p style={{color:C.muted,fontSize:12,margin:0,opacity:.7}}>
              Nothing was sent yet — your email client handles delivery.
            </p>
          </div>
        ) : (
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:28}}>

            {/* Email client notice */}
            <div style={{background:`${C.sky}14`,border:`1px solid ${C.sky}44`,borderRadius:6,
              padding:"10px 14px",marginBottom:18,fontSize:12,color:C.sky,lineHeight:1.6}}>
              <strong>How this works:</strong> Clicking Send opens your email client
              (Outlook, Gmail, Apple Mail, etc.) with your message pre-filled.
              You send it from your own account — we never handle your message on a server.
            </div>

            {/* Honeypot — invisible to humans */}
            <div style={{position:"absolute",left:"-9999px",height:0,overflow:"hidden"}}
              aria-hidden="true">
              <input type="text" name="website" value={honey}
                onChange={e=>setHoney(e.target.value)} tabIndex={-1} autoComplete="off"/>
            </div>

            <Fld label="Name">
              <Inp value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
                placeholder="Your name" autoComplete="name" maxLength={100}/>
            </Fld>
            <Fld label="Your Email (so we can reply)">
              <Inp type="email" value={form.email}
                onChange={e=>setForm(f=>({...f,email:e.target.value}))}
                placeholder="you@example.com" autoComplete="email" maxLength={200}/>
            </Fld>
            <Fld label="Message">
              <textarea value={form.message}
                onChange={e=>setForm(f=>({...f,message:e.target.value}))}
                placeholder="Your message..." maxLength={2000}
                style={{width:"100%",background:C.card,border:`1px solid ${C.border}`,
                  color:C.text,padding:"10px 12px",borderRadius:6,fontSize:14,
                  fontFamily:"'Barlow',sans-serif",resize:"vertical",minHeight:120,
                  boxSizing:"border-box"}}/>
              <div style={{textAlign:"right",fontSize:11,color:C.muted,marginTop:2}}>
                {form.message.length}/2000
              </div>
            </Fld>

            {/* Math CAPTCHA */}
            <Fld label={`Spam check — what is ${mathQ.question}?`}>
              <Inp type="number" value={mathAns}
                onChange={e=>{setMathAns(e.target.value);setErrMsg("");}}
                placeholder="Enter answer" style={{maxWidth:160}}/>
            </Fld>

            {errMsg && (
              <div style={{background:`${C.red}18`,border:`1px solid ${C.red}44`,
                borderRadius:6,padding:"10px 14px",marginBottom:14,fontSize:13,color:C.red}}>
                {errMsg}
              </div>
            )}

            <Btn onClick={handleSubmit} full disabled={!valid}>
              <Icon id="mail" size={14}/> Send via Email Client →
            </Btn>

            <p style={{fontSize:11,color:C.muted,marginTop:12,marginBottom:0,textAlign:"center"}}>
              Opens your default email app. Your message stays between you and us.
            </p>
          </div>
        )}

        {/* Trust badges */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginTop:24}}>
          {[
            {icon:"shield",title:"No Server",desc:"Your message is never handled by our server — sent directly from your email app."},
            {icon:"lock",title:"No API Keys",desc:"Zero credentials stored in the app source code."},
          ].map(c=>(
            <div key={c.title} style={{background:C.card,border:`1px solid ${C.border}`,
              borderRadius:8,padding:16,display:"flex",flexDirection:"column",gap:6}}>
              <Icon id={c.icon} size={20}/>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:14,
                fontWeight:700,color:C.text,textTransform:"uppercase"}}>{c.title}</div>
              <div style={{fontSize:12,color:C.muted,lineHeight:1.5}}>{c.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   ABOUT SECTION
══════════════════════════════════════════════════════════ */
function AboutSection({onNavigate}) {
  const benefits=[
    {icon:"windmill",title:"Renewable & Sustainable",desc:"Solar is derived from the sun — abundant, clean, and free from finite fossil fuels."},
    {icon:"dollar",title:"Reduce Electricity Bills",desc:"Generate your own electricity and significantly cut or eliminate monthly energy costs."},
    {icon:"oilDrop",title:"Low Maintenance",desc:"Once installed, solar systems require very little maintenance and last 25–30 years."},
    {icon:"leaf",title:"Environmentally Friendly",desc:"Zero greenhouse gas emissions during operation, helping combat climate change directly."},
    {icon:"house",title:"Increase Property Value",desc:"Homes with solar installations attract higher valuations and eco-conscious buyers."},
    {icon:"zap",title:"Energy Independence",desc:"Reduce dependence on utility providers and shield yourself from rising energy prices."},
  ];
  return (
    <div className="scp-section" style={{padding:"48px 24px",background:C.bg}}>
      <div style={{maxWidth:"var(--content-w)",margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:40}}>
          <h2 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:36,fontWeight:800,color:C.text,margin:"0 0 16px",textTransform:"uppercase"}}>About Solar Calculator Pros</h2>
          <p style={{color:C.mutedLight,fontSize:16,lineHeight:1.65,maxWidth:"min(700px,var(--content-w))",margin:"0 auto"}}>Empowering solar adoption with precision tools, verified formulas, and zero AI dependency.</p>
        </div>
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:28,marginBottom:28}}>
          <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:22,fontWeight:700,color:C.amber,margin:"0 0 12px"}}>Our Mission</h3>
          <p style={{color:C.mutedLight,fontSize:15,lineHeight:1.7,margin:0}}>
            At Solar Calculator Pros, our mission is to demystify the process of going solar. We believe everyone should have access to the tools and information needed to make confident, informed decisions about their energy future — whether you're a homeowner, RV adventurer, or professional installer. All our calculators use industry-standard formulas (NEC/IEEE), work fully offline, and require no account or AI service.
          </p>
        </div>
        <h3 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:24,fontWeight:700,color:C.text,margin:"0 0 20px",textTransform:"uppercase"}}>Why Go Solar?</h3>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:14}}>
          {benefits.map(b=>(
            <div key={b.title} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:18,transition:"all .2s"}} className="calc-card">
              <div style={{marginBottom:8,color:C.amber}}><Icon id={b.icon} size={24}/></div>
              <h4 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:16,fontWeight:700,color:C.text,margin:"0 0 5px",textTransform:"uppercase"}}>{b.title}</h4>
              <p style={{color:C.muted,fontSize:13,margin:0,lineHeight:1.55}}>{b.desc}</p>
            </div>
          ))}
        </div>

        {/* Legal notice */}
        <div style={{marginTop:40,borderTop:`1px solid ${C.border}`,paddingTop:24,textAlign:"center"}}>
          <p style={{color:C.muted,fontSize:12,margin:0,lineHeight:1.8}}>
            © {new Date().getFullYear()} Solar Calculator Pros · All Rights Reserved
          </p>
          <p style={{color:C.muted,fontSize:12,margin:"6px 0 0",lineHeight:1.8}}>
            All calculators are for educational and estimation purposes only.{" "}
            <span
              onClick={()=>onNavigate?.("disclaimer")}
              style={{color:C.mutedLight,textDecoration:"underline",cursor:"pointer"}}
              onMouseEnter={e=>e.currentTarget.style.color=C.amber}
              onMouseLeave={e=>e.currentTarget.style.color=C.mutedLight}
            >See full disclaimer.</span>{" "}
            Always consult a licensed professional before any solar installation.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   DISCLAIMER SECTION
══════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════
   LEGAL & PRIVACY SECTION — tabbed: Terms | Disclaimer | Privacy
══════════════════════════════════════════════════════════ */
function LegalSection({initialTab}) {
  const [tab,setTab]=useState(()=>{
    if(initialTab==="terms")return"terms";
    if(initialTab==="privacy")return"privacy";
    return "disclaimer";
  });

  const tabs=[
    {id:"disclaimer",label:"Disclaimer",icon:"warn"},
    {id:"terms",label:"Terms of Service",icon:"shield"},
    {id:"privacy",label:"Privacy Policy",icon:"lock"},
  ];

  const disclaimerBlocks=[
    {icon:"microscope",title:"Educational Use Only",body:"All calculators, tools, estimates, and outputs provided on Solar Calculator Pros are for educational and informational purposes only. They are not a substitute for professional engineering, electrical, structural, or financial advice. Results are approximations based on standard formulas and user-supplied inputs."},
    {icon:"warn",title:"No Professional Advice",body:"Nothing on this site constitutes professional solar design, electrical engineering, structural assessment, or financial planning advice. Solar installations involve high voltages, structural roof loads, grid interconnection, and local code compliance. Always engage a licensed and qualified professional before making any installation or financial decisions."},
    {icon:"bulb",title:"Accuracy of Calculations",body:"While we use industry-standard formulas (NEC, IEEE, and widely accepted engineering practices), real-world performance depends on many factors outside our control including panel soiling, shading, temperature variation, inverter efficiency curves, wiring quality, and local weather patterns. Actual results may differ materially from estimates."},
    {icon:"roi",title:"Financial Estimates",body:"Cost estimates, payback projections, and ROI figures are based on generalised market data and user inputs. Actual costs vary significantly by location, installer, equipment choice, and available incentives. Always obtain multiple quotes from licensed installers. Tax credit and rebate eligibility depends on your specific jurisdiction — consult a qualified tax adviser."},
    {icon:"tag",title:"Product References",body:"Any reference to specific wattages, product categories, or equipment types is for illustrative sizing purposes only and does not constitute an endorsement of any particular brand or product. Always verify specifications with actual product datasheets before purchasing."},
    {icon:"globe",title:"Third-Party Links",body:"This site may reference external resources for informational purposes. We have no control over the content, accuracy, or availability of external websites and accept no responsibility for them."},
    {icon:"calendar",title:"Currency of Information",body:"Solar technology, equipment costs, incentive programmes, and grid regulations change frequently. While we aim to keep information current, we make no guarantee that any specific data point reflects the current market at the time of your visit."},
    {icon:"ban",title:"Limitation of Liability",body:"Solar Calculator Pros, its contributors, and operators accept no liability for any loss, damage, injury, or cost arising from the use of, reliance on, or misinterpretation of any tool, calculation, estimate, or information provided on this site. Use this service entirely at your own risk."},
  ];

  const termsBlocks=[
    {title:"Acceptance of Terms",body:"By accessing and using Solar Calculator Pros (solarcalculatorpros.com), you accept and agree to be bound by these Terms of Service. If you do not agree, please discontinue use immediately."},
    {title:"Use of Calculators",body:"All calculators and tools are for educational and estimation purposes only. Results are not a substitute for professional engineering, electrical, or financial advice. Always consult a licensed professional before making any financial commitments or beginning any solar system installation."},
    {title:"Accuracy of Information",body:"While we make every effort to ensure our formulas are accurate and up to date with NEC/IEEE standards, Solar Calculator Pros makes no warranty about the completeness, accuracy, or reliability of any calculation. You rely on results entirely at your own risk."},
    {title:"Intellectual Property",body:"All content on this site — including calculators, text, design, code, and the Solar Calculator Pros brand — is the intellectual property of Solar Calculator Pros. You may not reproduce, distribute, or create derivative works without express written permission."},
    {title:"User Data",body:"All calculation data and project results are stored exclusively in your own browser. We do not collect, store, or transmit your calculation inputs or results. See our Privacy Policy for full details."},
    {title:"Third-Party Links & Affiliates",body:"This site may contain affiliate links to third-party products (e.g. Amazon Associates). We may earn a commission if you purchase through these links at no additional cost to you. Affiliate links do not influence our formula outputs."},
    {title:"Limitation of Liability",body:"To the fullest extent permitted by law, Solar Calculator Pros shall not be liable for any direct, indirect, incidental, consequential, or punitive damages arising from your use of this site."},
    {title:"Changes to Terms",body:"We reserve the right to update these Terms of Service at any time. Changes will be posted on this page. Your continued use of the site after changes constitutes acceptance of the new terms."},
    {title:"Contact",body:"If you have any questions about these Terms of Service, please contact us via the Contact page."},
  ];

  const privacyBlocks=[
    {icon:"lock",title:"No Account Required",body:"Solar Calculator Pros requires no account, login, email address, or personal registration of any kind. You can use every calculator and feature completely anonymously."},
    {icon:"save",title:"Local Storage Only",body:"All project data, calculator results, and settings are stored exclusively in your browser's local storage. Your data never leaves your device — we do not transmit, sync, or back up your project data to any external server."},
    {icon:"ban",title:"No AI or External API Calls",body:"Solar Calculator Pros operates entirely offline once loaded. No calculation, input, or result is sent to any AI service, analytics platform, or third-party API. All formulas execute locally in your browser."},
    {icon:"chart",title:"No Tracking or Analytics",body:"We do not use cookies for tracking, behavioural analytics, advertising networks, or user profiling. We do not integrate Google Analytics, Meta Pixel, or similar tracking technologies in our core application."},
    {icon:"cookie",title:"Cookies",body:"This site does not place advertising or tracking cookies on your device. Technical session cookies, if any, are used solely to maintain basic site functionality and are not shared with third parties."},
    {icon:"globe",title:"Third-Party Services",body:"If you access this site through a CDN or hosting provider, that provider may collect standard server-side access logs (IP addresses, browser type, page requests). This data is subject to that provider's own privacy policy."},
    {icon:"mail",title:"Contact Form Data",body:"If you use our contact form, your message is opened in your own email client and sent directly to us. We do not handle your message on a server. Information you provide is used solely to respond to your enquiry and is never shared with third parties."},
    {icon:"key",title:"Data Deletion",body:"Since all application data is stored locally on your device, you can delete it at any time by clearing your browser's local storage or site data. We hold no server-side copy of your projects or results."},
    {icon:"child",title:"Children's Privacy",body:"This site is not directed at children under the age of 13. We do not knowingly collect any personal information from children."},
  ];

  const BlockList=({blocks,accent=C.sky})=>(<div style={{display:"flex",flexDirection:"column",gap:10}}>
    {blocks.map((b,i)=>(
      <div key={i} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:20}}>
        <div style={{display:"flex",alignItems:"flex-start",gap:14}}>
          {b.icon&&<div style={{flexShrink:0,marginTop:2,color:accent}}><Icon id={b.icon} size={20}/></div>}
          <div>
            <h4 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:15,fontWeight:700,color:C.amber,margin:"0 0 5px",textTransform:"uppercase"}}>{b.title}</h4>
            <p style={{color:C.mutedLight,fontSize:13.5,margin:0,lineHeight:1.75}}>{b.body}</p>
          </div>
        </div>
      </div>
    ))}
  </div>);

  return (
    <div className="scp-section" style={{padding:"48px 24px",background:C.bg}}>
      <div style={{maxWidth:"min(800px,var(--content-w))",margin:"0 auto"}}>
        {/* Page heading */}
        <div style={{textAlign:"center",marginBottom:28}}>
          <h2 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:36,fontWeight:800,
            color:C.text,margin:"0 0 8px",textTransform:"uppercase"}}>Legal & Privacy</h2>
          <p style={{color:C.muted,fontSize:14,margin:0}}>
            Our commitments to transparency, accuracy, and your privacy.
          </p>
        </div>

        {/* Tab bar */}
        <div style={{display:"flex",gap:6,marginBottom:24,borderBottom:`1px solid ${C.border}`,paddingBottom:0}}>
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)}
              style={{display:"flex",alignItems:"center",gap:6,padding:"10px 18px",
                borderRadius:"6px 6px 0 0",border:`1px solid ${tab===t.id?C.amber:C.border}`,
                borderBottom:tab===t.id?`2px solid ${C.amber}`:`1px solid ${C.border}`,
                background:tab===t.id?C.amberGlow:C.cardAlt,
                color:tab===t.id?C.amber:C.muted,cursor:"pointer",
                fontSize:13,fontWeight:600,fontFamily:"'Barlow',sans-serif",
                transition:"all .15s",marginBottom:-1}}>
              <Icon id={t.icon} size={14}/>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab: Disclaimer */}
        {tab==="disclaimer"&&(<>
          <div style={{background:`${C.amber}15`,border:`1px solid ${C.amber}44`,borderRadius:8,
            padding:"12px 16px",marginBottom:20,fontSize:13,color:C.amber,lineHeight:1.6}}>
            ⚠ Please read this disclaimer carefully before using any tool or relying on any information provided on Solar Calculator Pros.
          </div>
          <BlockList blocks={disclaimerBlocks} accent={C.amber}/>
          <div style={{marginTop:20,background:C.amberGlow,border:`1px solid ${C.amber}44`,
            borderRadius:8,padding:14,fontSize:12,color:C.mutedLight,lineHeight:1.65,textAlign:"center"}}>
            By using Solar Calculator Pros, you acknowledge that you have read, understood, and agreed to this disclaimer in full.
            &nbsp;Last updated: {new Date().getFullYear()}.
          </div>
        </>)}

        {/* Tab: Terms of Service */}
        {tab==="terms"&&(<>
          <div style={{marginBottom:16,fontSize:12,color:C.muted,textAlign:"right"}}>
            Last updated: {new Date().getFullYear()}
          </div>
          <BlockList blocks={termsBlocks} accent={C.sky}/>
        </>)}

        {/* Tab: Privacy Policy */}
        {tab==="privacy"&&(<>
          <div style={{background:`${C.green}15`,border:`1px solid ${C.green}44`,borderRadius:8,
            padding:"12px 16px",marginBottom:20,fontSize:13,color:C.green,lineHeight:1.6,fontWeight:500}}>
            Summary: No account needed · No data sent anywhere · Works offline · No AI calls · No tracking cookies · Local storage only
          </div>
          <BlockList blocks={privacyBlocks} accent={C.sky}/>
          <div style={{marginTop:20,background:`${C.sky}11`,border:`1px solid ${C.sky}33`,
            borderRadius:8,padding:14,fontSize:12,color:C.mutedLight,lineHeight:1.65,textAlign:"center"}}>
            This privacy policy applies to the Solar Calculator Pros web application.
            &nbsp;Last updated: {new Date().getFullYear()}.
          </div>
        </>)}

      </div>
    </div>
  );
}

function DisclaimerSection(){return <LegalSection initialTab="disclaimer"/>;}
function PrivacySection(){return <LegalSection initialTab="privacy"/>;}
function TermsSection(){return <LegalSection initialTab="terms"/>;}



/* ══════════════════════════════════════════════════════════
   SEO — per-section meta injection (no react-helmet needed)
   Updates document.title, meta description, canonical, og:*,
   twitter:*, and injects/removes JSON-LD structured data.
══════════════════════════════════════════════════════════ */
const SITE_URL = "https://solarcalculatorpros.com"; // update at deploy

const SEO_META = {
  home:{
    title:"Solar Calculator Pros — Free Solar System Sizing Tools",
    description:"17 free professional solar calculators: solar panels, battery bank, inverter sizing, ROI, cable gauge, charge controller, and more. Works offline. No AI. No account needed.",
    keywords:"solar calculator, solar panel calculator, battery bank sizer, inverter sizing, off-grid solar, solar ROI calculator",
  },
  calculators:{
    title:"Solar Calculators — 17 Free Tools | Solar Calculator Pros",
    description:"Free solar sizing calculators: Total Load, Battery Bank Sizer, Solar Panels Needed, Charge Controller, Inverter Sizing, Payback & ROI, Battery Runtime, CO₂ Offset, Generator Sizing, Cable Gauge, Panel Tilt, and more.",
    keywords:"solar panel calculator, battery bank calculator, solar inverter sizing, charge controller sizer, solar system calculator",
  },
  projects:{
    title:"My Solar Projects | Solar Calculator Pros",
    description:"Save and organize your solar system calculations into projects. Export branded PDF reports for your off-grid, RV, or residential solar system design.",
    keywords:"solar system design, solar project, solar PDF report",
  },
  resources:{
    title:"Solar Resources & Guides | Solar Calculator Pros",
    description:"How solar systems work, solar glossary, optimization tips, and how to read your electricity bill. Free educational resources for solar planning.",
    keywords:"solar resources, solar glossary, how solar works, solar optimization tips",
  },
  about:{
    title:"About Solar Calculator Pros",
    description:"Our mission: free, accurate, offline solar sizing tools for homeowners, RV adventurers, and off-grid installers. No AI, no account, no tracking.",
    keywords:"about solar calculator pros, solar tools mission",
  },
  contact:{
    title:"Contact Us | Solar Calculator Pros",
    description:"Get in touch with the Solar Calculator Pros team. Questions, feedback, or suggestions welcome.",
    keywords:"contact solar calculator pros",
  },
  disclaimer:{
    title:"Disclaimer | Solar Calculator Pros",
    description:"Important disclaimer for Solar Calculator Pros. All calculators are for educational and estimation purposes only. Always consult a licensed professional.",
    keywords:"solar calculator disclaimer",
  },
  privacy:{
    title:"Privacy Policy | Solar Calculator Pros",
    description:"Solar Calculator Pros privacy policy. No account required. No tracking. All data stored locally on your device. Works fully offline.",
    keywords:"solar calculator privacy policy, no tracking solar tool",
  },
};

// Schema.org structured data — injected as JSON-LD into <head>
const SCHEMA_WEBAPP = {
  "@context":"https://schema.org",
  "@type":"WebApplication",
  "name":"Solar Calculator Pros",
  "url":SITE_URL,
  "description":"17 free professional solar system sizing calculators. Works offline. No AI. No account required.",
  "applicationCategory":"UtilityApplication",
  "operatingSystem":"Any",
  "browserRequirements":"Requires JavaScript",
  "offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},
  "author":{"@type":"Organization","name":"Solar Calculator Pros","url":SITE_URL},
  "featureList":[
    "Total Load Calculator","Battery Bank Sizer","Solar Panels Needed",
    "Charge Controller Sizer","Inverter Sizing Calculator","Panel Tilt Optimizer",
    "Annual Energy Production Estimator","Battery Charge Time","Cable Gauge Calculator",
    "Payback & ROI Estimator","Basic System Cost Estimator","Rooftop Layout Planner",
    "Sunlight Hours Analyzer","What Can My Panels Power",
    "Battery Runtime Calculator","CO₂ Offset Estimator","Generator Sizing Guide",
  ],
};

const SCHEMA_FAQ = {
  "@context":"https://schema.org",
  "@type":"FAQPage",
  "mainEntity":[
    {q:"How many solar panels do I need for my home?",a:"Start with the Total Load Calculator. A typical US home uses 25–30 kWh/day and needs 20–30 panels (400W each) with 5 peak sun hours."},
    {q:"What is a peak sun hour?",a:"A peak sun hour equals 1,000 W/m² of solar irradiance for one hour — it is not the same as hours of daylight. Use it to size your solar array accurately."},
    {q:"What is the difference between MPPT and PWM charge controllers?",a:"MPPT controllers recover 25–30% more energy than PWM by converting excess panel voltage into usable charging current. Always choose MPPT for 24V/48V systems."},
    {q:"How long do solar batteries last?",a:"LiFePO4 batteries last 2,000–6,000+ cycles (10–15 years). Lead-acid batteries last 300–500 cycles (3–5 years)."},
    {q:"Can I go fully off-grid with solar?",a:"Yes, with proper sizing. You need panels to cover daily load, battery storage for nights and cloudy days, and an optional backup generator for extended low-sun periods."},
    {q:"Is solar worth it for an RV?",a:"Yes. A 400W system with a 100Ah LiFePO4 battery covers LED lighting, laptop, phone charging, a fan, and a small fridge for a typical day, paying back in 2–4 years."},
  ].map(({q,a})=>({"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}})),
};

const SCHEMA_HOWTO = {
  "@context":"https://schema.org",
  "@type":"HowTo",
  "name":"How to Size an Off-Grid Solar System",
  "description":"Step-by-step guide to sizing an off-grid solar system using free calculators.",
  "step":[
    {"@type":"HowToStep","name":"Calculate Daily Load","text":"List all appliances and their daily usage hours in the Total Load Calculator to find your daily Wh consumption."},
    {"@type":"HowToStep","name":"Size the Battery Bank","text":"Enter your daily Wh and desired autonomy days into the Battery Bank Sizer to find the required Ah capacity."},
    {"@type":"HowToStep","name":"Calculate Solar Panels","text":"Use the Solar Panels Needed calculator with your daily Wh and local peak sun hours to find the number of panels required."},
    {"@type":"HowToStep","name":"Size the Charge Controller","text":"Enter your array wattage and battery voltage into the Charge Controller Sizer to find the correct amperage."},
    {"@type":"HowToStep","name":"Size the Inverter","text":"Enter your continuous and peak loads into the Inverter Sizing Calculator to find the right inverter wattage."},
    {"@type":"HowToStep","name":"Check Cable Gauge","text":"Use the Cable Gauge Calculator to ensure wiring is sized for safe voltage drop across your system."},
    {"@type":"HowToStep","name":"Calculate Battery Runtime","text":"Use the Battery Runtime Calculator to verify how long your battery will power your loads before needing recharge."},
    {"@type":"HowToStep","name":"Estimate CO₂ Savings","text":"Use the CO₂ Offset Estimator to calculate your system's annual and lifetime environmental impact."},
  ],
};

function useSEO(section) {
  useEffect(()=>{
    const m = SEO_META[section] || SEO_META.home;
    const url = `${SITE_URL}/${section==="home"?"":section}`;

    // ── <title> ──
    document.title = m.title;

    const setMeta = (sel, attr, val) => {
      let el = document.querySelector(sel);
      if(!el){ el=document.createElement("meta"); document.head.appendChild(el); }
      el.setAttribute(attr, val);
    };
    const setLink = (rel, href) => {
      let el = document.querySelector(`link[rel="${rel}"]`);
      if(!el){ el=document.createElement("link"); el.rel=rel; document.head.appendChild(el); }
      el.href = href;
    };

    // ── Core meta ──
    setMeta('meta[name="description"]',         "name",    "description");
    document.querySelector('meta[name="description"]').setAttribute("content", m.description);
    setMeta('meta[name="keywords"]',            "name",    "keywords");
    document.querySelector('meta[name="keywords"]').setAttribute("content", m.keywords);
    setMeta('meta[name="robots"]',              "name",    "robots");
    document.querySelector('meta[name="robots"]').setAttribute("content", "index, follow");
    setMeta('meta[name="viewport"]',            "name",    "viewport");
    document.querySelector('meta[name="viewport"]').setAttribute("content", "width=device-width, initial-scale=1");

    // ── Canonical ──
    setLink("canonical", url);

    // ── Open Graph ──
    setMeta('meta[property="og:type"]',         "property","og:type");        document.querySelector('meta[property="og:type"]').setAttribute("content","website");
    setMeta('meta[property="og:url"]',          "property","og:url");         document.querySelector('meta[property="og:url"]').setAttribute("content",url);
    setMeta('meta[property="og:title"]',        "property","og:title");       document.querySelector('meta[property="og:title"]').setAttribute("content",m.title);
    setMeta('meta[property="og:description"]',  "property","og:description"); document.querySelector('meta[property="og:description"]').setAttribute("content",m.description);
    setMeta('meta[property="og:image"]',        "property","og:image");       document.querySelector('meta[property="og:image"]').setAttribute("content",`${SITE_URL}/og-image.png`);
    setMeta('meta[property="og:site_name"]',    "property","og:site_name");   document.querySelector('meta[property="og:site_name"]').setAttribute("content","Solar Calculator Pros");

    // ── Twitter Card ──
    setMeta('meta[name="twitter:card"]',        "name","twitter:card");       document.querySelector('meta[name="twitter:card"]').setAttribute("content","summary_large_image");
    setMeta('meta[name="twitter:title"]',       "name","twitter:title");      document.querySelector('meta[name="twitter:title"]').setAttribute("content",m.title);
    setMeta('meta[name="twitter:description"]', "name","twitter:description");document.querySelector('meta[name="twitter:description"]').setAttribute("content",m.description);
    setMeta('meta[name="twitter:image"]',       "name","twitter:image");      document.querySelector('meta[name="twitter:image"]').setAttribute("content",`${SITE_URL}/og-image.png`);

    // ── manifest & theme ──
    setLink("manifest", "/manifest.json");
    setMeta('meta[name="theme-color"]',"name","theme-color");
    document.querySelector('meta[name="theme-color"]').setAttribute("content","#f97316");
    setMeta('meta[name="apple-mobile-web-app-capable"]',"name","apple-mobile-web-app-capable");
    document.querySelector('meta[name="apple-mobile-web-app-capable"]').setAttribute("content","yes");

    // ── JSON-LD: always inject WebApp schema; add FAQ schema on calculators/home ──
    const injectSchema = (id, data) => {
      let el = document.getElementById(id);
      if(!el){ el=document.createElement("script"); el.type="application/ld+json"; el.id=id; document.head.appendChild(el); }
      el.textContent = JSON.stringify(data);
    };
    const removeSchema = id => { const el=document.getElementById(id); if(el)el.remove(); };

    injectSchema("schema-webapp",  SCHEMA_WEBAPP);
    if(section==="home"||section==="calculators"){
      injectSchema("schema-faq",   SCHEMA_FAQ);
      injectSchema("schema-howto", SCHEMA_HOWTO);
    } else {
      removeSchema("schema-faq");
      removeSchema("schema-howto");
    }

    // ── html lang ──
    document.documentElement.lang = "en";

  },[section]);
}

/* ─── Draggable Theme Toggle ─────────────────────────────── */
function DraggableThemeToggle({isDark, toggleTheme}) {
  // Store as {bottom, right} offset from viewport edges.
  // This approach is immune to CSS transform ancestors breaking position:fixed.
  const [offset, setOffset] = useState(()=>{
    try {
      const saved = localStorage.getItem("scp_toggle_pos3");
      if(saved){
        const p = JSON.parse(saved);
        // Sanity-check saved values are on-screen
        if(p.bottom>=8 && p.bottom<=600 && p.right>=8 && p.right<=600)
          return p;
      }
    } catch {}
    return {bottom: 82, right: 28}; // just above scroll-to-top button
  });

  const dragging = useRef(false);
  const dragStart = useRef({clientX:0, clientY:0, bottom:0, right:0});
  const moved = useRef(false);

  const onPointerDown = (e) => {
    if(e.button !== 0) return;
    dragging.current = true;
    moved.current = false;
    dragStart.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      bottom: offset.bottom,
      right: offset.right,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.preventDefault();
  };

  const onPointerMove = (e) => {
    if(!dragging.current) return;
    moved.current = true;
    const dx = e.clientX - dragStart.current.clientX;
    const dy = e.clientY - dragStart.current.clientY;
    const newRight  = Math.max(8, Math.min(window.innerWidth  - 50, dragStart.current.right  - dx));
    const newBottom = Math.max(8, Math.min(window.innerHeight - 50, dragStart.current.bottom - dy));
    setOffset({bottom: newBottom, right: newRight});
  };

  const onPointerUp = () => {
    if(!dragging.current) return;
    dragging.current = false;
    try { localStorage.setItem("scp_toggle_pos3", JSON.stringify(offset)); } catch {}
    if(!moved.current) toggleTheme();
  };

  return (
    <div
      role="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      style={{
        position:"fixed",
        bottom: offset.bottom,
        right:  offset.right,
        zIndex: 9999,
        width:36, height:36,
        borderRadius:"50%",
        background: isDark ? "#1e293b" : "#f8fafc",
        border:`1.5px solid ${isDark ? "rgba(251,191,36,0.5)" : "rgba(100,116,139,0.35)"}`,
        boxShadow: isDark
          ? "0 2px 8px rgba(0,0,0,0.45), 0 0 0 1px rgba(251,191,36,0.15)"
          : "0 2px 8px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06)",
        cursor:"grab",
        fontSize:16,
        display:"flex", alignItems:"center", justifyContent:"center",
        userSelect:"none",
        touchAction:"none",
        opacity:0.82,
        transition:"opacity .2s, box-shadow .2s, transform .15s",
      }}
      onMouseEnter={e=>{
        e.currentTarget.style.opacity="1";
        e.currentTarget.style.transform="scale(1.08)";
        e.currentTarget.style.boxShadow=isDark
          ? "0 3px 12px rgba(0,0,0,0.5), 0 0 0 2px rgba(251,191,36,0.4)"
          : "0 3px 12px rgba(0,0,0,0.22), 0 0 0 2px rgba(100,116,139,0.25)";
      }}
      onMouseLeave={e=>{
        e.currentTarget.style.opacity="0.82";
        e.currentTarget.style.transform="scale(1)";
        e.currentTarget.style.boxShadow=isDark
          ? "0 2px 8px rgba(0,0,0,0.45), 0 0 0 1px rgba(251,191,36,0.15)"
          : "0 2px 8px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06)";
      }}
    >
      {isDark ? "☀️" : "🌙"}
    </div>
  );
}


export default function SolarApp() {
  const [section,setSection]=useState("home");
  useSEO(section); // inject per-section title, meta, og:*, twitter:*, json-ld

  // ── Theme ──────────────────────────────────────────────────
  const [isDark,setIsDark]=useState(()=>{
    try{ return localStorage.getItem("scp_theme")==="dark"; }catch{ return false; }
  });
  const toggleTheme=useCallback(()=>{
    setIsDark(d=>{
      const next=!d;
      try{ localStorage.setItem("scp_theme",next?"dark":"light"); }catch{}
      return next;
    });
  },[]);
  // Mutate C before every render so all components pick up new values
  Object.assign(C, isDark ? DARK : LIGHT);
  // Keep body bg in sync for browser chrome (scrollbar area, etc.)
  useEffect(()=>{ document.body.style.background = C.bg; },[isDark]);

  const [targetCalc,setTargetCalc]=useState(null);
  const [projects,setProjectsState]=useState([]);
  const [sharedOutputs,setSharedOutputs]=useState({});
  const [toast,setToast]=useState(null);
  const [loaded,setLoaded]=useState(false);
  const [journeyCtx,setJourneyCtx]=useState(null);
  const [fromJourney,setFromJourney]=useState(false);
  const [journeyProjectId,setJourneyProjectId]=useState(null);

  // Load projects from storage on mount — always set loaded=true even on error
  useEffect(()=>{
    // Safety timeout — app MUST load within 3s regardless of storage state
    const timeout = setTimeout(()=>setLoaded(true), 3000);
    Storage.load("scp_projects")
      .then(data=>{
        if(data&&Array.isArray(data))setProjectsState(data);
      })
      .catch(()=>{/* corrupt/encrypted data — start fresh */})
      .finally(()=>{ clearTimeout(timeout); setLoaded(true); });
  },[]);

  // Persist projects whenever they change
  const setProjects=useCallback((updater)=>{
    setProjectsState(prev=>{
      const next=typeof updater==="function"?updater(prev):updater;
      Storage.save("scp_projects",next);
      return next;
    });
  },[]);

  const onSharedOutput=useCallback((calcId,data)=>{
    setSharedOutputs(prev=>({...prev,[calcId]:{...prev[calcId],...data}}));
  },[]);

  const onToast=useCallback((msg)=>{setToast(msg);},[]);

  const onNavigate=useCallback((sec,calcId=null,journeySnap=null)=>{
    setSection(sec);
    if(calcId){setTargetCalc(calcId);setTimeout(()=>setTargetCalc(null),100);}
    if(journeySnap){
      setJourneyCtx(prev=>{
        // If this snap has a new sessionId, reset the project binding so
        // handleJourneySave creates a fresh project for this session
        if(prev?.sessionId&&journeySnap.sessionId&&prev.sessionId!==journeySnap.sessionId){
          setJourneyProjectId(null);
        }
        return journeySnap;
      });
      setFromJourney(true);
    } else if(sec!=="calculators"){
      setFromJourney(false);
    }
  },[]);

  const onBackToJourney=useCallback(()=>{
    setFromJourney(false);
    setSection("home");
  },[]);

  // When journey context is cleared (user closes journey on home) also reset the project binding
  const handleClearJourneyCtx=useCallback(()=>{
    setJourneyCtx(null);
    // Don't reset journeyProjectId — keep it so user can continue later
  },[]);

  const heroNavItems=[
    {id:"about",icon:"sunHorizon",label:"About"},
    {id:"calculators",icon:"calculator",label:"Calculators"},
    {id:"projects",icon:"folder",label:"Projects"},
    {id:"resources",icon:"book",label:"Resources"},
  ];

  if(!loaded)return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{color:C.amber,fontFamily:"'Barlow',sans-serif",fontSize:14}}>Loading Solar Calculator Pros…</div>
    </div>
  );

  return (
    <div style={{minHeight:"100vh",background:C.bg,color:C.text,fontFamily:"'Barlow',sans-serif"}} lang="en">
      <style>{buildGCSS(C)}</style>

      <nav aria-label="Main navigation" style={{position:"sticky",top:0,zIndex:100,background:C.bg,backdropFilter:"blur(16px)",borderBottom:`2px solid ${C.amber}44`,padding:"0 24px",boxShadow:`0 1px 0 ${C.border}`}}>
        <div style={{maxWidth:"var(--content-w)",margin:"0 auto",height:58,display:"flex",alignItems:"center",
          justifyContent:section==="home"?"center":"space-between"}}>

          {/* Logo — always visible, click goes home */}
          <div onClick={()=>setSection("home")} style={{cursor:"pointer",display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
            <LogoMark size={36}/>
            <span className="logo-text" style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:22,fontWeight:800,color:C.text,textTransform:"uppercase",letterSpacing:".05em"}}>Solar <span style={{color:"#f97316"}}>Calculator</span> <span style={{color:"#fbbf24"}}>Pros</span></span>
          </div>

          {/* Page tabs — only visible when away from home */}
          {section!=="home"&&(
            <div style={{display:"flex",alignItems:"center",gap:2}} className="nav-links">
              {[
                {id:"about",      label:"About",      icon:"sunHorizon"},
                {id:"calculators",label:"Calculators",icon:"calculator"},
                {id:"projects",   label:"Projects",   icon:"folder"},
                {id:"resources",  label:"Resources",  icon:"book"},
              ].map(n=>{
                const active=section===n.id;
                return(
                  <button key={n.id} onClick={()=>setSection(n.id)}
                    style={{display:"flex",alignItems:"center",gap:5,padding:"5px 12px",
                      borderRadius:6,border:"none",
                      background:active?`${C.amber}18`:"transparent",
                      color:active?C.amber:C.muted,
                      cursor:"pointer",fontSize:13,fontWeight:active?700:500,
                      fontFamily:"'Barlow',sans-serif",transition:"all .15s",
                      letterSpacing:".02em",position:"relative"}}>
                    <Icon id={n.icon} size={14}/>
                    <span className="nav-label">{n.label}</span>
                    {/* Active underline */}
                    {active&&<span style={{position:"absolute",bottom:-1,left:8,right:8,height:2,
                      borderRadius:1,background:C.amber}}/>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>
      {/* Draggable theme toggle — default above scroll button */}
      <DraggableThemeToggle isDark={isDark} toggleTheme={toggleTheme}/>

      <main id="main-content" role="main" style={{overflowX:"hidden"}} aria-label={`${section.charAt(0).toUpperCase()+section.slice(1)} section`}>
        {section==="home"&&<HomeSection onNavigate={onNavigate} projects={projects} journeyCtx={journeyCtx} onClearJourneyCtx={handleClearJourneyCtx} section={section} heroNavItems={heroNavItems}/>}
        {section==="calculators"&&<CalculatorsSection projects={projects} setProjects={setProjects} sharedOutputs={sharedOutputs} onSharedOutput={onSharedOutput} initialCalc={targetCalc} onToast={onToast} fromJourney={fromJourney} onBackToJourney={onBackToJourney} journeyProjectId={journeyProjectId} setJourneyProjectId={setJourneyProjectId} journeyCtx={journeyCtx}/>}
        {section==="projects"&&<ProjectsSection projects={projects} setProjects={setProjects} onNavigateToCalc={(id)=>onNavigate("calculators",id)} onToast={onToast}/>}
        {section==="resources"&&<ResourcesSection/>}
        {section==="about"&&<AboutSection onNavigate={onNavigate}/>}
        {section==="contact"&&<ContactSection/>}
        {section==="legal"&&<LegalSection/>}
        {/* legacy redirects — old footer links resolve to Legal page */}
        {(section==="disclaimer"||section==="terms"||section==="privacy")&&<LegalSection initialTab={section}/>}
      </main>

      <footer role="contentinfo" aria-label="Site footer" style={{borderTop:`1px solid ${C.border}`,background:C.card,padding:"24px 24px 20px"}}>
        <div className="footer-wrap" style={{maxWidth:"var(--content-w)",margin:"0 auto",cursor:"default"}}>
          {/* Secondary links — centered */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:24,flexWrap:"wrap",marginBottom:14}}>
            {[
              {id:"about",label:"About"},
              {id:"contact",label:"Contact"},
              {id:"legal",label:"Legal & Privacy"},
            ].map(n=>(
              <a key={n.id} onClick={()=>setSection(n.id)}
                style={{cursor:"pointer",fontSize:12,color:["legal","terms","disclaimer","privacy"].includes(section)&&n.id==="legal"?C.amber:section===n.id?C.amber:C.muted,textDecoration:"none",fontFamily:"'Barlow',sans-serif",fontWeight:500,letterSpacing:".03em",transition:"color .2s"}}
                onMouseEnter={e=>e.currentTarget.style.color=C.amber}
                onMouseLeave={e=>e.currentTarget.style.color=(["legal","terms","disclaimer","privacy"].includes(section)&&n.id==="legal")||section===n.id?C.amber:C.muted}
              >{n.label}</a>
            ))}
          </div>

          {/* Copyright */}
          <div style={{textAlign:"center"}}>
            <p style={{color:C.muted,fontSize:11,margin:0,lineHeight:1.7}}>
              © {new Date().getFullYear()} Solar Calculator Pros · All Rights Reserved
            </p>
          </div>
        </div>
      </footer>

      {toast&&<Toast msg={toast} onDone={()=>setToast(null)}/>}
      <ScrollToTopBtn/>
    </div>
  );
}
