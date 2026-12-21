// Integrate a soft edge without accumulating invisible overscroll.
// Reversing direction immediately moves inward at normal speed.
export function softTurn(value, delta, min, max, zone) {
  const direction=Math.sign(delta);
  if(!direction)return value;
  const distance=direction>0?max-value:value-min;
  const free=Math.max(0,distance-zone);
  const travel=Math.abs(delta);
  if(travel<=free)return value+delta;
  const remaining=Math.min(distance,zone);
  const edgeTravel=remaining*(1-Math.exp(-(travel-free)/zone));
  return Math.min(max,Math.max(min,value+direction*(free+edgeTravel)));
}
