/** Bestandsaufmass, 04.12.2026. Centimetres are converted using the
 * established 97.5 px/m rental-plan scale. Only the four measured runs
 * are authoritative; the remaining room shell is inherited from the plan.
 * A stays at the north doorway and C meets the existing bedroom facade.
 * The estimated plan angle is refined within about two degrees to close
 * the shared geometry without moving the unmeasured bedroom facade. */
export type SurveyPixel = readonly [number, number];
const cm = .975;
const add = (a:SurveyPixel, b:SurveyPixel, k:number):SurveyPixel => [a[0]+b[0]*k,a[1]+b[1]*k];
export const LIVING_SURVEY = Object.freeze({
  source: "Nutzeraufmass Wohnbereich, Endstand 04.12.2026 (Massketten und Fotoreferenz)",
  height:2.50, northRun:1.10, facadeRun:4.63, balconyRun:1.595, southMeasuredRun:1.17,
  sillTop:.655, sillBottom:.62, sillDepth:.18, sillProjection:.04, head:2.25, transom:.905,
  window1:.745, slats:1.305, window2:1.15, window3:1.03,
});
const axisA:SurveyPixel=[1254,469.930398];
function chain(angle:number) {
  const t:SurveyPixel=[Math.cos(angle),Math.sin(angle)];
  const inward:SurveyPixel=[-t[1],t[0]];
  const A:SurveyPixel=[axisA[0]-19/t[1]+(475-axisA[1])*t[0]/t[1],475];
  const B=add(A,t,463*cm);
  const C=add(B,inward,159.5*cm);
  return {A,B,C,t,inward,angle};
}
let low=69*Math.PI/180,high=72*Math.PI/180;
for(let i=0;i<48;i++){const mid=(low+high)/2;if(chain(mid).C[0]>1241)low=mid;else high=mid;}
export const LIVING_CHAIN=chain((low+high)/2);
const {A,B,C,t,inward}=LIVING_CHAIN;
export const livingFacadePoint=(distanceCm:number,roomDepth=0):SurveyPixel=>add(add(A,t,distanceCm*cm),inward,roomDepth*cm);
export const livingReturnPoint=(distanceCm:number,roomDepth=0):SurveyPixel=>add(add(B,inward,distanceCm*cm),t,-roomDepth*cm);
export const livingDoor1Point=(distanceCm:number,roomDepth=0):SurveyPixel=>[A[0]+(distanceCm-110)*cm,A[1]+roomDepth*cm];
export const livingDoor2Point=(distanceCm:number,roomDepth=0):SurveyPixel=>[C[0]-distanceCm*cm,C[1]-roomDepth*cm];
export const livingCornerAxis=add(add(B,inward,-19),t,19);
const returnBase=add(C,t,19);
export const livingReturnAxis:SurveyPixel=[1260,returnBase[1]+(1260-returnBase[0])*inward[1]/inward[0]];
export const livingSouthAxis=C[1]+5;
export const livingSouthShift=livingSouthAxis-945;
