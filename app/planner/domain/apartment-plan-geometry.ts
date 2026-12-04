import type { PlannerFixture, PlannerMetadata, PlannerOpening, PlannerRoom, PlannerWall, Point2 } from "./types.ts";
import { buildWallGraph, deriveWallLength, type RoomOutlineInput } from "./wall-graph.ts";
import { APARTMENT_PLAN_REVISION, LIVING_SURVEY_REVISION } from "./apartment-plan-revision.ts";
import { LIVING_SURVEY, LIVING_CHAIN, livingFacadePoint, livingReturnPoint, livingDoor1Point, livingDoor2Point, livingCornerAxis, livingReturnAxis, livingSouthAxis, livingSouthShift } from "./living-survey.ts";

/** Measured on the user's 2048 x 1448 raster. The bar is 390 px / 4 m.
 * Coordinates are retained in pixels so every corner can be checked against
 * the source without reverse-engineering rounded model dimensions. */
export const APARTMENT_PLAN_REFERENCE = Object.freeze({
  pixelsPerMetre: 97.5,
  origin: { x: 891, y: 77 },
  rasterWidth: 2048,
  rasterHeight: 1448,
  scaleBar: { startX: 95, endX: 485, metres: 4 },
  uncertaintyMetres: 0.03,
});
type Pixel = readonly [number, number];
export function planPoint(x: number, y: number): Point2 {
  return { x: round((x - 891) / 97.5), z: round((y - 77) / 97.5) };
}
const px = (p: Pixel) => planPoint(p[0], p[1]);
const round = (n: number) => Number(n.toFixed(6));
const source = "Nutzer-Grundriss M 1:50; 390 Rasterpixel = 4 m";
const notes = [
  APARTMENT_PLAN_REVISION, LIVING_SURVEY_REVISION,
  "Wandachsen und fertige Innenkanten getrennt aus dem Raster rekonstruiert; Ablesegenauigkeit etwa 1–3 cm.",
  "Planflächen sind übernommene Beschriftungen, keine durch Raumverzerrung erzwungenen Messwerte.",
];
const metadata: PlannerMetadata = { source, confidence: "estimated", notes };

/** Clear finished faces, including virtual room allocation across doorways. */
export const PLAN_CLEAR_OUTLINES: Record<string, readonly Pixel[]> = {
  zimmer1: [[891,77],[1235,77],[1235,474],[livingDoor1Point(0)[0]+10,474],[livingDoor1Point(0)[0]+10,401],[891,401]],
  wohnkueche: [[891,416],[livingDoor1Point(0)[0],416],[livingDoor1Point(0)[0],475],LIVING_CHAIN.A,LIVING_CHAIN.B,LIVING_CHAIN.C,[livingDoor2Point(10)[0],LIVING_CHAIN.C[1]],[livingDoor2Point(10)[0],livingSouthAxis],[livingDoor2Point(98)[0],livingSouthAxis],[livingDoor2Point(98)[0],LIVING_CHAIN.C[1]],[891,LIVING_CHAIN.C[1]]],
  zimmer2: [[891,livingSouthAxis+5],[1241,livingSouthAxis+5],[1241,1226],[891,1226]],
  vorraum: [[655,646],[881,646],[881,750],[874,750],[874,867],[655,867]],
  abstellraum: [[762,477],[881,477],[881,636],[762,636]],
  wc: [[655,498],[751,498],[751,636],[744,636],[744,639],[655,639]],
  bad: [[655,877],[881,877],[881,1058],[655,1058]],
  balkon: [[1279,966+livingReturnAxis[1]-952.390205],[1412+livingCornerAxis[0]-1399.133918,920+livingCornerAxis[1]-907.376291],[1507,1208],[1279,1286]],
};

// The diagonal facade is the offset of the traced finished face. Its return
// meets the thick bedroom facade inside the small solid corner pier.
const CORNER: Pixel = livingCornerAxis;
const RETURN: Pixel = livingReturnAxis;
const RAIL_TOP: Pixel = [1416.616+CORNER[0]-1399.133918,908.152+CORNER[1]-907.376291];
const RAIL_CORNER: Pixel = [1515.04, 1212.00];
const RAIL_WEST: Pixel = [1260, 1299.25];
const definitions: Array<{ id: string; name: string; area: number; floor: string; outline: Pixel[] }> = [
  { id: "zimmer1", name: "Zimmer 1", area: 12.36, floor: "parquet-oak-narrow",
    outline: [[881,66.5],[1254,66.5],[1254,469.930398],[livingDoor1Point(0)[0]+5,469.930398],[livingDoor1Point(0)[0]+5,408.5],[881,408.5]] },
  { id: "wohnkueche", name: "Wohnküche", area: 21.82, floor: "parquet-oak-narrow",
    outline: [[881,408.5],[livingDoor1Point(0)[0]+5,408.5],[livingDoor1Point(0)[0]+5,469.930398],[1254,469.930398],CORNER,RETURN,[1260,livingSouthAxis],[886,livingSouthAxis],[886,872],[882.5,872],[882.5,750],[886,750],[886,466.5],[881,466.5]] },
  { id: "zimmer2", name: "Zimmer 2", area: 10.15, floor: "parquet-oak-narrow",
    outline: [[886,livingSouthAxis],[1260,livingSouthAxis],[1260,1236.5],[881,1236.5],[881,1064],[886,1064]] },
  { id: "vorraum", name: "Vorraum", area: 5.2, floor: "porcelain-light-taupe",
    outline: [[646,641],[886,641],[886,750],[882.5,750],[882.5,872],[646,872]] },
  { id: "abstellraum", name: "Abstellraum", area: 2, floor: "porcelain-light-taupe",
    outline: [[756.5,466.5],[886,466.5],[886,641],[756.5,641]] },
  { id: "wc", name: "WC", area: 1.42, floor: "porcelain-light-taupe",
    outline: [[646,485.5],[756.5,485.5],[756.5,641],[646,641]] },
  { id: "bad", name: "Bad", area: 4.31, floor: "porcelain-light-taupe",
    outline: [[646,872],[886,872],[886,1064],[646,1064]] },
  { id: "balkon", name: "Balkon / Loggia", area: 6.03, floor: "epoxy-grey",
    outline: [RETURN,CORNER,RAIL_TOP,RAIL_CORNER,RAIL_WEST,[1260,1236.5]] },
];
const inputs: RoomOutlineInput[] = definitions.map(d => ({
  id: d.id, name: d.name, area: d.area, includedInWnf: true,
  ...(d.id === "balkon" ? { wnfArea: 2.23 } : {}),
  outline: d.outline.map(px),
  surfaces: { floor: d.floor, walls: d.id === "bad" || d.id === "wc" ? "tile-white-square" : d.id === "balkon" ? "balcony-facade-grey" : "paint-warm-white", ceiling: "paint-white" },
  metadata: { ...metadata, notes: [...notes, ...(d.id==="wohnkueche"?[LIVING_SURVEY.source,"Lichte Massketten 110 / 463 / 159,5 / 117 cm, Raumhoehe 250 cm. Winkel, Wanddicke und nicht vermessene Anschluesse bleiben Modellannahmen."]:[]), ...(d.id === "balkon" ? [
    "Zusammenhängende Außenfläche ohne Trennwand: Loggia im Grundriss 2,23 m², in der Tabelle 2,32 m²; Balkon 3,80 m². Widerspruch bleibt dokumentiert.",
    "Die WNF 59,49 m² ergibt sich mit der im Grundriss beschrifteten Loggia 2,23 m².",
  ] : [])] },
}));
const graph = buildWallGraph(inputs);
function pixel(p: Point2): Pixel { return [p.x * 97.5 + 891, p.z * 97.5 + 77]; }
function at(value: number, target: number) { return Math.abs(value - target) < .02; }
function wallThickness(wall: PlannerWall) {
  const [a,b] = [pixel(wall.start),pixel(wall.end)];
  const vertical = at(a[0],b[0]), horizontal = at(a[1],b[1]);
  if (vertical && (at(a[0],1254) || at(a[0],1260))) return 38 / 97.5;
  if (!vertical && !horizontal && wall.roomIds.includes("wohnkueche")) return 38 / 97.5;
  if (vertical && at(a[0],646)) return 18 / 97.5;
  if (vertical && at(a[0],881)) return 20 / 97.5;
  if (vertical && at(a[0],882.5)) return 17 / 97.5;
  if (vertical && at(a[0],756.5)) return 11 / 97.5;
  if (horizontal && at(a[1],66.5)) return 21 / 97.5;
  if (horizontal && at(a[1],408.5)) return 15 / 97.5;
  if (horizontal && at(a[1],466.5)) return 21 / 97.5;
  if (horizontal && at(a[1],485.5)) return 25 / 97.5;
  if (horizontal && at(a[1],1064)) return 12 / 97.5;
  if (horizontal && at(a[1],1236.5)) return 21 / 97.5;
  if (wall.roomIds.length === 1 && wall.roomIds[0] === "balkon") return .13;
  return 10 / 97.5;
}
for (const wall of graph.walls) {
  wall.height = wall.roomIds.includes("wohnkueche") ? LIVING_SURVEY.height : 2.56;
  wall.thickness = round(wallThickness(wall));
  wall.metadata = wall.roomIds.includes("wohnkueche") ? {...metadata,notes:[...notes,LIVING_SURVEY.source,"Lichte Hoehe 250 cm; Wandstaerke weiterhin aus Mietplan."]} : metadata;
  // Only the two actual free parapets use the renderer's railing prefix.
  if (wall.id.startsWith("wall-balkon-")) {
    const [a,b] = [pixel(wall.start),pixel(wall.end)];
    const isRailing = (a[0] >= RAIL_TOP[0]-.02 && b[0] >= RAIL_TOP[0]-.02) || (a[1] > 1200 && b[1] > 1200 && !at(a[0],b[0]));
    if (!isRailing) {
      const old = wall.id;
      wall.id = old.replace("wall-balkon-", "wall-facade-balcony-");
      for (const room of graph.rooms) for (const ref of room.boundary) if (ref.wallId === old) ref.wallId = wall.id;
      wall.thickness = round(38 / 97.5);
      if (!at(a[0],b[0])) wall.height = .03; // Threshold return, no invented full-height pier.
    }
  }
}
function extra(id: string, a: Pixel, b: Pixel, thicknessPx: number, roomIds: string[]) {
  graph.walls.push({ id: "wall-plan-" + id, start: px(a), end: px(b), thickness: round(thicknessPx / 97.5), height: 2.56, roomIds, metadata });
}
// Closed service shafts retain the drawn envelope steps, not phantom rooms.
extra("upper-shaft-west",[646,418.5],[646,485.5],18,["wc"]);
extra("upper-shaft-north",[646,418.5],[762.5,418.5],21,["wc"]);
extra("upper-shaft-return",[762.5,418.5],[762.5,466.5],21,["wc","abstellraum"]);
extra("upper-shaft-divider",[699,428],[699,468],10,["wc"]);
extra("upper-shaft-bottom",[646,468],[756.5,468],10,["wc"]);
extra("lower-shaft-west",[646,1064],[646,1080.5],18,["bad"]);
extra("lower-shaft-step",[646,1080.5],[762.5,1080.5],21,["bad"]);
extra("lower-shaft-return",[762.5,1074.5],[762.5,1123.5],21,["bad","zimmer2"]);
extra("lower-shaft-south",[762.5,1123.5],[881,1123.5],21,["zimmer2"]);
extra("lower-shaft-north",[762.5,1074.5],[881,1074.5],9,["bad","zimmer2"]);
extra("lower-shaft-divider",[794,1074.5],[794,1123.5],10,["zimmer2"]);
const rooms: PlannerRoom[] = graph.rooms.map(room => ({ ...room, clearOutline: PLAN_CLEAR_OUTLINES[room.id].map(px) }));

type OpeningSpec = {
  id: string; label: string; rooms: string[]; a: Pixel; b: Pixel; kind: "door" | "window";
  hinge?: "start" | "end"; swing?: 1 | -1; height?: number; sill?: number;
  glazing?: PlannerOpening["glazing"]; nominal?: string; style?: PlannerOpening["visualStyle"];
  survey?: boolean; leafWidth?: number;
};
const specs: OpeningSpec[] = [
  {id:"zimmer1-window",label:"Fenster Zimmer 1",rooms:["zimmer1"],a:[1254,202],b:[1254,330],kind:"window",height:1.8,sill:.62,glazing:[{fraction:.66,hinge:"start"},{fraction:.34,hinge:"fixed"}]},
  {id:"zimmer1-door",label:"Zimmer 1 - 80/200",rooms:["zimmer1","wohnkueche"],a:livingDoor1Point(13.5,-5),b:livingDoor1Point(101.5,-5),kind:"door",hinge:"end",swing:1,nominal:"80 x 200 cm",survey:true},
  {id:"hall-living-door",label:"Wohnküche · 80/200",rooms:["vorraum","wohnkueche"],a:[886,666],b:[886,747],kind:"door",hinge:"start",swing:1,nominal:"80 × 200 cm",style:"glass-clear"},
  {id:"apartment-entry-door",label:"Wohnungseingang",rooms:["vorraum"],a:[646,675],b:[646,771],kind:"door",hinge:"start",swing:-1},
  {id:"hall-bath-door",label:"Bad · 80/200",rooms:["vorraum","bad"],a:[784,872],b:[867,872],kind:"door",hinge:"end",swing:1,nominal:"80 × 200 cm"},
  {id:"hall-wc-door",label:"WC · 80/200",rooms:["vorraum","wc"],a:[655,641],b:[744,641],kind:"door",hinge:"start",swing:1,nominal:"80 × 200 cm"},
  {id:"hall-store-door",label:"Abstellraum · 80/200",rooms:["vorraum","abstellraum"],a:[791,641],b:[874,641],kind:"door",hinge:"end",swing:-1,nominal:"80 × 200 cm"},
  {id:"living-zimmer2-door",label:"Zimmer 2 - 80/200",rooms:["wohnkueche","zimmer2"],a:livingDoor2Point(98,-5),b:livingDoor2Point(10,-5),kind:"door",hinge:"end",swing:-1,nominal:"80 x 200 cm",survey:true},
  {id:"living-east-window",label:"F1 - Fenster 74,5 cm",rooms:["wohnkueche"],a:livingFacadePoint(40,-19/.975),b:livingFacadePoint(114.5,-19/.975),kind:"window",height:LIVING_SURVEY.head-LIVING_SURVEY.sillTop,sill:LIVING_SURVEY.sillTop,glazing:[{fraction:1,hinge:"end"}],survey:true},
  {id:"living-feature-window",label:"F2 / F3 - Fenster 115 + 103 cm",rooms:["wohnkueche"],a:livingFacadePoint(245,-19/.975),b:livingFacadePoint(463,-19/.975),kind:"window",height:LIVING_SURVEY.head-LIVING_SURVEY.sillTop,sill:LIVING_SURVEY.sillTop,glazing:[{fraction:115/218,hinge:"start"},{fraction:103/218,hinge:"fixed"}],survey:true},

  {id:"living-loggia-door",label:"Balkontuer - 84 cm Blatt / 100 cm Rahmen",rooms:["wohnkueche","balkon"],a:livingReturnPoint(19.5,-19/.975),b:livingReturnPoint(119.5,-19/.975),kind:"door",hinge:"start",swing:1,height:LIVING_SURVEY.head,leafWidth:.84,survey:true},
  {id:"zimmer2-window",label:"Fenster Zimmer 2 zum Balkon",rooms:["zimmer2","balkon"],a:[1260,1039],b:[1260,1167],kind:"window",height:1.8,sill:.62,glazing:[{fraction:.34,hinge:"fixed"},{fraction:.66,hinge:"end"}]},
];
function makeOpening(spec: OpeningSpec): PlannerOpening {
  const a=px(spec.a), b=px(spec.b), center={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
  const candidates = graph.walls.filter(w => spec.rooms.some(r=>w.roomIds.includes(r))).map(w=>{
    const length=deriveWallLength(w), tx=(w.end.x-w.start.x)/length,tz=(w.end.z-w.start.z)/length;
    const project=(p:Point2)=>(p.x-w.start.x)*tx+(p.z-w.start.z)*tz;
    const distance=Math.abs((center.x-w.start.x)*tz-(center.z-w.start.z)*tx);
    const lo=Math.min(project(a),project(b)), hi=Math.max(project(a),project(b));
    return {w,length,tx,tz,lo,hi,distance};
  }).filter(c=>c.lo>=-.025 && c.hi<=c.length+.025 && c.distance<.10).sort((a,b)=>a.distance-b.distance || b.length-a.length);
  const target=candidates[0];
  if(!target)throw new Error("Missing traced wall for "+spec.id);
  const projectedA=(a.x-target.w.start.x)*target.tx+(a.z-target.w.start.z)*target.tz;
  const projectedB=(b.x-target.w.start.x)*target.tx+(b.z-target.w.start.z)*target.tz;
  const reversed=projectedA>projectedB;
  const hinge=spec.hinge ? (reversed ? spec.hinge==="start"?"end":"start":spec.hinge):"none";
  const glazing = spec.glazing && (reversed ? [...spec.glazing].reverse().map(f=>({...f,hinge:f.hinge==="fixed"?"fixed" as const:f.hinge==="start"?"end" as const:"start" as const})) : spec.glazing);
  return {
    id:spec.id,label:spec.label,roomIds:spec.rooms,wallId:target.w.id,
    offset:round(Math.max(0,target.lo)),width:round(Math.min(target.length,target.hi)-Math.max(0,target.lo)),
    height:spec.height??2,sill:spec.sill??0,kind:spec.kind,hinge,
    ...(spec.leafWidth?{leafWidth:spec.leafWidth}:spec.nominal?{leafWidth:.8}:{}),
    ...(spec.kind==="window"||spec.id==="living-loggia-door"?{inwardOffset:round(spec.survey ? Math.max(0,target.w.thickness/2-.14) : 9.5/97.5)}:{}),
    swingDirection:spec.swing??1,swingDegrees:spec.kind==="door"?90:0,
    ...(glazing?{glazing}:{}),...(spec.style?{visualStyle:spec.style}:{}),
    ...(spec.id==="hall-bath-door"?{visualOpenFraction:1}:{}),
    metadata:{source:spec.survey?LIVING_SURVEY.source:source,confidence:"estimated",notes:[
      APARTMENT_PLAN_REVISION,LIVING_SURVEY_REVISION,
      ...(spec.survey?["Horizontale Masskette nach Nutzeraufmass; Rahmenhoehe 225 cm und Winkel sind Schaetzwerte, Profilquerschnitte nicht vermessen."]:[]),
      spec.survey ? "Masskette des Bestandsaufmasses statt Rasterbreite." : spec.nominal ? "Lichtes Planmass: "+spec.nominal+"; Wandoeffnung einschliesslich Zarge aus dem Raster." : "Oeffnungsbreite aus Raster; keine vermessene Masskette.",
      spec.survey ? "Anschlag und Fensterteilung aus Aufmass und Fotos; Profilquerschnitte geschaetzt." : "Anschlag und Oeffnungsrichtung aus dem Grundriss; vorhandene Hoehen beibehalten.",
      ...(spec.id==="zimmer2-window"?["Fenster mit festem Teilfeld und nach innen öffnendem Flügel; keine Balkontür. Brüstung wie beim vergleichbar gezeichneten Zimmer-1-Fenster angenommen."]:[]),
    ]},
  };
}
export function tracedApartmentArchitecture() {
  return { walls: structuredClone(graph.walls), rooms: structuredClone(rooms), openings: specs.map(makeOpening) };
}

/** Symbol axes are positioned on their supporting finished wall, not at the
 * shifted annotation glyph. Heights retain the existing model convention. */
type FixtureSpec = [string,string,string,string,number,number,number?,number?];
const fixtureSpecs: FixtureSpec[] = [
  ["z1-light","zimmer1","ceiling-light","Lichtauslass",1063,241,2.56],
  ["z1-smoke","zimmer1","smoke-detector","Rauchmelder",1063,183,2.52],
  ["z1-outlet-north","zimmer1","outlet","Zweifachsteckdose Nordwand",940,79,.3,0],
  ["z1-outlets","zimmer1","data-outlet","Medien- und Steckdosengruppe Südwand",1065,399,.3,180],
  ["z1-switch","zimmer1","switch","Schalter an der Türlaibung",1141,449,1.05,270],
  ["z1-entry-outlet","zimmer1","outlet","Steckdose an der Türlaibung",1141,438,.3,270],
  ["hall-light","vorraum","ceiling-light","Lichtauslass",768,755,2.56],
  ["hall-smoke","vorraum","smoke-detector","Rauchmelder",768,816,2.52],
  ["hall-intercom","vorraum","intercom","Gegensprechanlage neben Eingang",657,794,1.4125,270],
  ["hall-switch","vorraum","switch","Schalter neben Eingang",657,807,1.05,270],
  ["hall-outlet","vorraum","outlet","Steckdose neben Eingang",657,824,.3,270],
  ["hall-living-switch","vorraum","switch","Schalter neben Wohnküchentür",872,763,1.05,90],
  ["hall-panel","vorraum","distribution-panel","Elektroverteiler in der Technikwand",873,795,1.56,90],
  ["hall-floor-heating-panel","vorraum","floor-heating-panel","FBH-Verteiler in der Technikwand",873,795,.43,90],
  ["living-light-kitchen","wohnkueche","ceiling-light","Lichtauslass Küche",1010,533,2.56],
  ["living-light-north","wohnkueche","ceiling-light","Lichtauslass Wohnküche",1228,636,2.56],
  ["living-light-south","wohnkueche","ceiling-light","Lichtauslass Wohnbereich",1010,844,2.56],
  ["living-smoke","wohnkueche","smoke-detector","Rauchmelder",1010,791,2.52],
  ["living-outlet-west","wohnkueche","outlet","Zweifachsteckdose TV-Wand",893,867,.3,270],
  ["living-data-west","wohnkueche","data-outlet","Telefon-/Internet-Anschlussgruppe TV-Wand",893,828,.3,270],
  ["living-thermostat","wohnkueche","thermostat","Raumthermostat neben Vorraum",893,770,1.4,270],
  ["living-entry-switches","wohnkueche","switch","Schaltergruppe am Vorraumdurchgang",893,754,1.05,270],
  ["living-diagonal-outlet","wohnkueche","outlet","Steckdose zwischen den Schrägfenstern",1281,620,.3,71.65],
  ["living-z2-switch","wohnkueche","switch","Schalter links der Zimmer-2-Tür",1128,938,1.05,180],
  ["living-z2-outlet","wohnkueche","outlet","Steckdose links der Zimmer-2-Tür",1116,938,.3,180],
  ["living-balcony-switch","wohnkueche","switch","Schalter vor Balkontür",1247,930,1.05,161.99],
  ["living-balcony-outlet","wohnkueche","outlet","Steckdose vor Balkontür",1239,932,.3,161.99],
  ["kitchen-north-outlet-1","wohnkueche","outlet","Küchenanschluss Nordwand",911,418,.3,0],
  ["kitchen-north-outlet-2","wohnkueche","outlet","Küchenanschluss Nordwand",947,418,1.12,0],
  ["kitchen-north-outlet-3","wohnkueche","outlet","Küchenanschluss an der Spüle",975,418,.3,0],
  ["kitchen-north-outlet-4","wohnkueche","outlet","Küchenanschluss Nordwand",1083,418,1.12,0],
  ["kitchen-north-outlet-5","wohnkueche","outlet","Küchenanschluss Kühlschrank",1119,418,.3,0],
  ["kitchen-west-outlet-1","wohnkueche","outlet","Küchenanschluss Westwand",893,466,1.12,270],
  ["kitchen-west-outlet-2","wohnkueche","outlet","Küchenanschluss Westwand",893,491,1.12,270],
  ["kitchen-west-outlet-3","wohnkueche","outlet","Küchenanschluss Westwand",893,516,1.12,270],
  ["kitchen-cooker-connection","wohnkueche","cooker-connection","Herdanschluss",893,560,.3,270],
  ["kitchen-west-outlet-4","wohnkueche","outlet","Zweifachsteckdose Küche",893,600,1.12,270],
  ["kitchen-west-outlet-5","wohnkueche","outlet","Zweifachsteckdose Küche",893,632,1.12,270],
  ["kitchen-entry-switches","wohnkueche","switch","Schaltergruppe neben Zimmer 1",1127,460,1.05,90],
  ["kitchen-entry-outlet","wohnkueche","outlet","Steckdose neben Zimmer 1",1127,448,.3,90],
  ["z2-light","zimmer2","ceiling-light","Lichtauslass",1066,1088,2.56],
  ["z2-smoke","zimmer2","smoke-detector","Rauchmelder",1035,1087,2.52],
  ["z2-outlet","zimmer2","outlet","Zweifachsteckdose Südwand",1145,1224,.3,180],
  ["z2-data-south","zimmer2","data-outlet","Datenanschluss Südwand",1166,1224,.3,180],
  ["z2-outlet-north","zimmer2","outlet","Zweifachsteckdose Nordwand",945,952,.3,0],
  ["z2-data-north","zimmer2","data-outlet","Medienanschlussgruppe Nordwand",990,952,.3,0],
  ["z2-outlet-west","zimmer2","outlet","Zweifachsteckdose Westwand",893,1117,.3,270],
  ["z2-switch","zimmer2","switch","Schalter neben Zimmertür",1127,952,1.05,0],
  ["z2-entry-outlet","zimmer2","outlet","Steckdose neben Zimmertür",1115,952,.3,0],
  ["bath-light","bad","ceiling-light","Lichtauslass",768,973,2.56],
  ["bath-switch","bad","switch","Schalter neben Tür",879,890,1.05,90],
  ["bath-door-outlet","bad","outlet","Steckdose neben Tür",879,906,.3,90],
  ["bath-outlet","bad","outlet","Zweifachsteckdose Waschtisch",806,1056,1.12,180],
  ["bath-washer-outlet","bad","outlet","Waschmaschinenanschluss",835,1056,.3,180],
  ["bath-south-outlet","bad","outlet","Steckdose Südwand",858,1056,1.12,180],
  ["bath-earth","bad","earth-connection","Erdungsanschluss Badewanne",715,1020,.3],
  ["wc-light","wc","ceiling-light","Lichtauslass",703,566,2.56],
  ["wc-switch","wc","switch","Schalter neben WC-Tür",749,620,1.05,90],
  ["wc-outlet","wc","outlet","Steckdose neben WC-Tür",749,605,.3,90],
  ["store-light","abstellraum","ceiling-light","Lichtauslass",821,556,2.56],
  ["store-switch","abstellraum","switch","Schalter neben Abstellraumtür",764,620,1.05,270],
  ["store-outlet","abstellraum","outlet","Steckdose neben Abstellraumtür",764,605,.3,270],
  ["balcony-outlet","balkon","outlet","Außensteckdose an der Fassadenwand",1281,1015,.3,270],
  ["balcony-light","balkon","wall-light","Lichtauslass Außenwand",1281,999,2.2,270],
];
export function tracedApartmentFixtures(previous: readonly PlannerFixture[]): PlannerFixture[] {
  const previousById=new Map(previous.map(f=>[f.id,f]));
  const facadeAngle=LIVING_CHAIN.angle*180/Math.PI;
  const measuredFixtures: Record<string,{point:Pixel;rotation:number;height:number}> = {
    "kitchen-entry-switches":{point:livingDoor1Point(7,1),rotation:0,height:1.05},
    "kitchen-entry-outlet":{point:livingDoor1Point(7,1),rotation:0,height:.30},
    "living-diagonal-outlet":{point:livingFacadePoint(149,4.85),rotation:facadeAngle,height:.30},
    "living-balcony-switch":{point:livingReturnPoint(143.5,1),rotation:facadeAngle+90,height:1.05},
    "living-balcony-outlet":{point:livingReturnPoint(143.5,1),rotation:facadeAngle+90,height:.30},
    "living-z2-switch":{point:livingDoor2Point(113,1),rotation:180,height:1.05},
    "living-z2-outlet":{point:livingDoor2Point(113,1),rotation:180,height:.30},
  };
  const knownOldIds = new Set(["fixture-z1-outlet-west","fixture-z1-blind"]);
  const fixtures=fixtureSpecs.map(([id,roomId,kind,label,x,y,height,rotation])=>{
    const old=previousById.get("fixture-"+id);
    const measured=measuredFixtures[id];
    const point=measured?.point ?? ([x,y+(roomId==="zimmer2"&&y<960?livingSouthShift:0)] as const);
    const mountHeight=measured?.height ?? (roomId==="wohnkueche"&&kind==="ceiling-light"?LIVING_SURVEY.height:roomId==="wohnkueche"&&kind==="smoke-detector"?LIVING_SURVEY.height-.04:old?.height??height);
    return {
      ...old,id:"fixture-"+id,roomId,kind,label,position:px(point),height:mountHeight,rotation:measured?.rotation??rotation??0,
      wallId:undefined,
      metadata:{source:measured?LIVING_SURVEY.source:source,confidence:"estimated" as const,notes:[
        APARTMENT_PLAN_REVISION,LIVING_SURVEY_REVISION,
        ...(measured?["Foto- und masskettenbezogene Position; Schaltermitte 105 cm, Steckdosenmitte 30 cm geschaetzt."]:[]),
        "Symbolgruppe anhand Elektrolegende verortet; genaue Anschlussbelegung bei überlagerten Rasterzeichen nicht festgelegt.",
        "Vorhandene Montagehöhe erhalten; neue Montagehöhen sind Darstellungsannahmen, im 2D-Plan nicht bemaßt.",
        ...(kind==="ceiling-light"?["Montageart/Höhe aus Bestand erhalten: Die Beschriftung der Wand-/Deckensymbole in der Rasterlegende ist nicht eindeutig mit der Raumanordnung vereinbar."]:[]),
      ]},
    };
  });
  const ids=new Set(fixtures.map(f=>f.id));
  // User-added fittings remain; only the two unsupported stock placeholders
  // are removed instead of presenting them as evidence from the source plan.
  return [...fixtures,...previous.filter(f=>!ids.has(f.id)&&!knownOldIds.has(f.id)).map(f=>({...f,wallId:undefined}))];
}
