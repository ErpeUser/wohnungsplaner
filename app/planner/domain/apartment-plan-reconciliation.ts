import type { PlannerBuiltIn, PlannerDocumentV3, PlannerPlacement, Point2 } from "./types.ts";
import { placementPolygon, pointInPolygon, roomContainsPlacement } from "./geometry.ts";
import { deriveRoomClearPolygon } from "./wall-graph.ts";
import { APARTMENT_PLAN_REVISION, APARTMENT_PLAN_UNFITTED_PLACEMENT_NOTE, hasReconciledApartmentPlan, hasLivingSurvey, LIVING_SURVEY_REVISION } from "./apartment-plan-revision.ts";
import { planPoint, tracedApartmentArchitecture, tracedApartmentFixtures } from "./apartment-plan-geometry.ts";
import { LIVING_CHAIN, LIVING_SURVEY, livingFacadePoint, livingSouthShift } from "./living-survey.ts";

type Item = PlannerBuiltIn | PlannerPlacement;
const round = (n: number) => Number(n.toFixed(6));
const p = (x: number,z: number): Point2 => ({x:round(x),z:round(z)});
const move = <T extends Item>(item:T,x:number,z:number,rotation=item.rotation):T => ({
  ...item,position:p(x,z),rotation,
});
const translate = <T extends Item>(item:T,dx:number,dz:number):T => move(item,item.position.x+dx,item.position.z+dz);
const face = {
  west:planPoint(655,77).x,
  bathEast:planPoint(881,77).x,
  bathNorth:planPoint(891,877).z,
  bathSouth:planPoint(891,1058).z,
  hallSouth:planPoint(891,867).z,
  hallNorth:planPoint(891,646).z,
  z1East:planPoint(1235,77).x,
  z1South:planPoint(891,401).z,
  wcNorth:planPoint(891,498).z,
  wcSouth:planPoint(891,636).z,
};
const hallDelta = {x: face.west+.575+.01-(-1.78),z:face.hallSouth-.375/2-.01-7.93};
const tubDelta = {x:face.west+.36+.001-(-2.06),z:face.bathSouth-.8-.01-9.19};
const bathSouthDelta=face.bathSouth-9.99;
const wcX=planPoint(703,77).x;
const wcDeltaZ=face.wcNorth-.0-4.14;
const featureAngle=Math.atan2(428,142)*180/Math.PI;
const featureFace=planPoint(1235+(635.25-473)*142/428,635.25);
const featureNormal={x:-428/Math.hypot(142,428),z:142/Math.hypot(142,428)};
const featureTarget=p(featureFace.x+featureNormal.x*.0185,featureFace.z+featureNormal.z*.0185);
const featureIds=new Set(["builtin-living-slats","builtin-living-moss","builtin-living-clock","builtin-living-panel-light"]);

function applyLivingSurvey(item:PlannerBuiltIn):PlannerBuiltIn {
  const id=item.id;
  const specs:Record<string,{width:number;height:number;elevation:number;depthFromWall:number;station:number}> = {
    "builtin-living-slats":{width:1.305,height:2.50,elevation:0,depthFromWall:0.001,station:179.75},
    "builtin-living-moss":{width:1.48,height:.75,elevation:1.125,depthFromWall:.036,station:179.75},
    "builtin-living-clock":{width:.50,height:.50,elevation:1.25,depthFromWall:.091,station:179.75},
    "builtin-living-panel-light":{width:.18,height:.20,elevation:2.15,depthFromWall:.036,station:190.75},
  };
  const spec=specs[id];
  if(spec){
    const xy=livingFacadePoint(spec.station,(spec.depthFromWall+item.size.depth/2)*100);
    const pos=planPoint(...xy);
    return {
      ...move(item,pos.x,pos.z,LIVING_CHAIN.angle*180/Math.PI),
      size:{...item.size,width:spec.width,height:spec.height},elevation:spec.elevation,
      metadata:{...item.metadata,source:LIVING_SURVEY.source,confidence:"estimated",notes:[
        ...(item.metadata?.notes??[]),LIVING_SURVEY_REVISION,
        "Breite/Hoehe laut Aufmass: Lamellenfeld 130,5 cm und Raumhoehe 250 cm, Blumenfeld 148 x 75 cm (Breite geschaetzt), Uhr 50 x 50 cm, Wandleuchte 18 x 20 cm (geschaetzt). Tiefen unvermessene Modellwerte; Montagehoehen aus Wandabwicklung geschaetzt.",
      ]},
    };
  }
  if(id==="builtin-living-tv-slats"&&item.size.height===2.54)return {
    ...item,size:{...item.size,height:LIVING_SURVEY.height},
    metadata:{...item.metadata,notes:[...(item.metadata?.notes??[]),"195 cm bestaetigte Breite bleibt; installierte Bekleidungshoehe auf die gemessene lichte Raumhoehe 250 cm begrenzt."]},
  };
  return item;
}

function relocateBuiltIn(item:PlannerBuiltIn):PlannerBuiltIn {
  const id=item.id;
  if(id.startsWith("builtin-kitchen-"))return translate(item,-.06,planPoint(891,416).z-3.53);
  if(featureIds.has(id)){
    const angle=(featureAngle-72.23)*Math.PI/180;
    const dx=item.position.x-4.3636,dz=item.position.z-6.5579;
    return move(item,featureTarget.x+dx*Math.cos(angle)-dz*Math.sin(angle),featureTarget.z+dx*Math.sin(angle)+dz*Math.cos(angle),featureAngle);
  }
  if(id==="builtin-living-tv-slats")return move(item,.031,7.8724105);
  if(id==="builtin-living-tv")return move(item,.101,7.8724105);
  if(id==="builtin-living-floating-cabinet")return move(item,.242,7.8724105);
  if(id==="builtin-z1-bed-accent-wall")return move(item,.005,face.z1South/2);
  if(id==="builtin-z1-entry-wallpaper-return")return move(item,planPoint(1139,77).x+.005,3.68);
  if(id==="builtin-z1-entry-wallpaper-door-strip")return move(item,face.z1East-.004,3.68,90);
  if(id==="builtin-z1-entry-gold-strips")return move(item,planPoint(1139,77).x+.011,3.68);
  if(id==="builtin-z1-wall-art-pair"||id==="builtin-z1-headboard-sconces")return move(item,item.size.depth/2+.001,item.position.z-.06);
  if(id==="builtin-z1-layered-curtain")return move(item,face.z1East-.15,planPoint(891,266).z);
  if(id==="builtin-z1-vanity-shelf-main")return move(item,face.z1East-.61,.101);
  if(id==="builtin-z1-vanity-shelf-side-upper")return move(item,face.z1East-item.size.depth/2-.001,.43);
  if(id==="builtin-z1-vanity-shelf-side-lower")return move(item,face.z1East-item.size.depth/2-.001,.765);
  if(id==="builtin-z1-wardrobe-top-decor")return translate(item,1.14-1.19,face.z1South-.29-.01-2.98);
  if(id==="builtin-z1-nightstand-decor")return translate(item,.215-.27,1.7-1.76);
  if(id==="builtin-hall-tejo-bronze-pillow")return translate(item,hallDelta.x,hallDelta.z);
  if(id.startsWith("builtin-hall-woven-basket-"))return move(item,face.west+item.size.depth/2+.001,item.position.z+hallDelta.z+(id.endsWith("ring-brown")?.07:0));
  if(id==="builtin-hall-wall-vase-light")return move(item,planPoint(767.5,77).x-.055,face.hallNorth+.021);
  if(id==="builtin-hall-wall-vase-brown")return move(item,planPoint(767.5,77).x+.055,face.hallNorth+.021);
  if(id==="builtin-hall-wheat-print")return move(item,planPoint(767.5,77).x,face.hallNorth+.011);
  if(id==="builtin-wc-pan")return move(item,wcX,face.wcNorth+item.size.depth/2+.01);
  if(id==="builtin-wc-flush"||id==="builtin-wc-revision"||id==="builtin-wc-ventilation")return move(item,wcX,face.wcNorth+item.size.depth/2+.001);
  if(id==="builtin-wc-wallboard-artisan-80"||id==="builtin-wc-shelf-styling")return move(item,wcX,face.wcNorth+.1275);
  if(id==="builtin-wc-mat")return move(item,wcX,face.wcSouth-item.size.width/2-.01);
  if(id==="builtin-wc-paper-holder")return move(item,face.west+item.size.depth/2+.001,item.position.z+wcDeltaZ);
  if(id.startsWith("builtin-bath-tub"))return translate(item,tubDelta.x,tubDelta.z);
  if(["builtin-bath-basin","builtin-bath-basin-cabinet-scout"].includes(id))return move(item,planPoint(777,77).x,item.position.z+bathSouthDelta);
  if(["builtin-bath-washer","builtin-bath-washer-cabinet-scout"].includes(id))return move(item,face.bathEast-.348718,item.position.z+bathSouthDelta);
  if(id==="builtin-bath-ventilation")return move(item,face.bathEast-.308718,face.bathSouth-item.size.depth/2-.001);
  if(id==="builtin-bath-round-mirror")return move(item,planPoint(777,77).x,face.bathSouth-item.size.depth/2-.002);
  if(id==="builtin-bath-shower-set")return move(item,-2.06+tubDelta.x,face.bathSouth-.015);
  if(id==="builtin-bath-mat")return move(item,-1.25+(planPoint(777,77).x+1.22),item.position.z+bathSouthDelta);
  if(id==="builtin-bath-towel-hook-rail")return move(item,face.bathEast-item.size.depth/2-.001,item.position.z);
  if(id==="builtin-bath-shower-rod"){
    const installedWidth=round(face.bathSouth-face.bathNorth);
    return {
      ...move(item,item.position.x,(face.bathNorth+face.bathSouth)/2),
      size:{...item.size,width:installedWidth},
      metadata:{
        ...item.metadata,
        notes:[
          ...(item.metadata?.notes??[]).map(note=>note.replace("auf 205 cm eingestellt","auf etwa 185,6 cm eingestellt")),
          "Nutzerfreigabe vom 04.12.2026: Montageauszug an die lichte Badweite angepasst. Dasselbe Teleskopprodukt mit Verstellbereich 171–210 cm; Durchmesser, Höhe, Material und Vorhangmaße bleiben erhalten.",
        ],
      },
    };
  }
  if(id==="builtin-bath-shower-curtain")return move(item,item.position.x,(face.bathNorth+face.bathSouth)/2);
  return item;
}

function relocatePlacement(item:PlannerPlacement):PlannerPlacement {
  switch(item.id){
    case "zimmer1-bliss-bed": return move(item,1.125,.75);
    case "zimmer1-wardrobe": return move(item,1.14,face.z1South-item.size.depth/2-.01);
    case "zimmer1-temu-shaggy-rug": return move(item,1.51,1.8);
    case "zimmer1-desk": return move(item,face.z1East-item.size.width/2-.01,.315);
    case "zimmer1-chair": return move(item,face.z1East-.55,.86);
    case "zimmer1-led-nightstand": return move(item,.215,1.7);
    case "zimmer1-olive-plant": return move(item,face.z1East-item.size.width/2-.01,2.82);
    case "living-rug-concept": return move(item,item.position.x,planPoint(891,940).z-item.size.depth/2-.01);
    case "hall-tejo-wardrobe": return translate(item,hallDelta.x,hallDelta.z);
    default:return item;
  }
}

/** A minimum translation for a saved custom placement that crosses a changed
 * wall face. Product size and angle remain immutable. No silent resizing. */
function fitPlacement(document:PlannerDocumentV3,item:PlannerPlacement):PlannerPlacement {
  if(roomContainsPlacement(document,item.roomId,item))return item;
  const outline=deriveRoomClearPolygon(document,item.roomId);
  const footprint=placementPolygon(item);
  const xmin=Math.min(...outline.map(p=>p.x)),xmax=Math.max(...outline.map(p=>p.x));
  const zmin=Math.min(...outline.map(p=>p.z)),zmax=Math.max(...outline.map(p=>p.z));
  const hw=(Math.max(...footprint.map(p=>p.x))-Math.min(...footprint.map(p=>p.x)))/2;
  const hd=(Math.max(...footprint.map(p=>p.z))-Math.min(...footprint.map(p=>p.z)))/2;
  const clamped=move(item,Math.max(xmin+hw+.005,Math.min(xmax-hw-.005,item.position.x)),Math.max(zmin+hd+.005,Math.min(zmax-hd-.005,item.position.z)));
  if(roomContainsPlacement(document,item.roomId,clamped))return clamped;
  const candidates:PlannerPlacement[]=[];
  for(let z=zmin+hd+.01;z<=zmax-hd;z+=.025)for(let x=xmin+hw+.01;x<=xmax-hw;x+=.025){
    if(!pointInPolygon({x,z},outline))continue;
    const candidate=move(item,x,z);
    if(roomContainsPlacement(document,item.roomId,candidate))candidates.push(candidate);
  }
  candidates.sort((a,b)=>Math.hypot(a.position.x-item.position.x,a.position.z-item.position.z)-Math.hypot(b.position.x-item.position.x,b.position.z-item.position.z));
  if(candidates[0])return candidates[0];
  // Retain an oversized saved product without blocking the new architecture.
  // The parser exception and persistent warning require this explicit marker.
  return {
    ...item,
    metadata:{
      ...item.metadata,
      notes:item.metadata?.notes?.includes(APARTMENT_PLAN_UNFITTED_PLACEMENT_NOTE)
        ? item.metadata.notes
        : [...(item.metadata?.notes??[]),APARTMENT_PLAN_UNFITTED_PLACEMENT_NOTE],
    },
  };
}
function tubWallInfill(items:PlannerBuiltIn[]):PlannerBuiltIn[]{
  const apron=items.find(i=>i.id==="builtin-bath-tub-side-apron");
  if(!apron)return items;
  const end=apron.position.z-apron.size.depth/2;
  const depth=end-face.bathNorth;
  if(depth<=.001)return items;
  const common={
    roomId:"bad",kind:"sanitary" as const,locked:true as const,position:p(apron.position.x,(end+face.bathNorth)/2),rotation:180,
    materialVariants:{main:"tile-white-square"},
    metadata:{source:"Baulicher Wandanschluss nach korrigiertem Grundriss",confidence:"estimated" as const,notes:[
      APARTMENT_PLAN_REVISION,"Zusätzlicher gefliester Anschluss schließt die Restlücke; Wanne und vorhandene Verkleidung behalten ihre Produktmaße.",
    ]},
  };
  return [...items.filter(i=>!i.id.startsWith("builtin-plan-bath-infill")),{
    ...common,id:"builtin-plan-bath-infill-front",catalogId:"bath-tub-side-apron",label:"Gefliester Wandanschluss am Wannenkopf",
    size:{width:apron.size.width,depth:round(depth+.001),height:.535},elevation:0,
  },{
    ...common,id:"builtin-plan-bath-infill-top",catalogId:"bath-tub-end-ledge",label:"Geflieste Abdeckung des Wandanschlusses",
    size:{width:apron.size.width,depth:round(depth+.001),height:.025},elevation:.535,
  }];
}

/** Rebuild the apartment shell once. Existing furniture dimensions, catalogue
 * identity, materials and elevations are never reset from a newer default. */
export function reconcileApartmentPlan(document:PlannerDocumentV3,force=false):PlannerDocumentV3{
  if(document.id!=="wohnung-v3"||(!force&&hasLivingSurvey(document)))return document;
  const alreadyReconciled=hasReconciledApartmentPlan(document);
  const architecture=tracedApartmentArchitecture();
  const oldRooms=new Map(document.rooms.map(room=>[room.id,room]));
  const rooms=architecture.rooms.map(room=>({...room,surfaces:oldRooms.get(room.id)?.surfaces??room.surfaces}));
  const doorStates=Object.fromEntries(architecture.openings.filter(o=>o.kind==="door").map(o=>[o.id,document.doorStates[o.id]??(o.id==="hall-bath-door"?"open":"closed")]));
  const next:PlannerDocumentV3={
    ...document,...architecture,rooms,doorStates,
    builtIns:(alreadyReconciled?document.builtIns:tubWallInfill(document.builtIns.map(relocateBuiltIn))).map(applyLivingSurvey),
    fixtures:tracedApartmentFixtures(document.fixtures),
    placements:document.placements.map(item=>alreadyReconciled?{...item,...(item.wallId&&!architecture.walls.some(w=>w.id===item.wallId)?{wallId:undefined}:{})}:{...relocatePlacement(item),wallId:undefined}),
  };
  next.placements=next.placements.map(item=>{
    if(!alreadyReconciled && item.id==="living-rug-concept") item=translate(item,0,livingSouthShift/97.5);
    return !alreadyReconciled || ["wohnkueche","zimmer1","zimmer2","balkon"].includes(item.roomId) ? fitPlacement(next,item) : item;
  });
  return next;
}
