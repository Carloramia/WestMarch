// Adapted from d3-ease v3.0.1 src/bounce.js (BSD-3-Clause).
// See LICENSE-d3-ease.txt for the upstream notice.
(() => {
  const coefficient = (11/4)**2;
  function bounceOut(t) {
    if (t<4/11) return coefficient*t*t;
    if (t<8/11) return coefficient*(t-6/11)**2+3/4;
    if (t<10/11) return coefficient*(t-9/11)**2+15/16;
    return coefficient*(t-21/22)**2+63/64;
  }

  const spinMs = 620;
  const settleMs = 370;
  function sample(elapsed,coin=false) {
    const spinTime = Math.min(1,Math.max(0,elapsed/spinMs));
    const settleTime = Math.min(1,Math.max(0,(elapsed-spinMs)/settleMs));
    const spinProgress = 1-(1-spinTime)**2;
    // A normalized underdamped spring response, following Motion's spring generator.
    const phase = 25*settleTime;
    const spring = Math.exp(-7*settleTime)*(Math.cos(phase)+7/25*Math.sin(phase));
    const rock = (coin ? spring*(1-settleTime)*1.9 : Math.max(0,1-bounceOut(settleTime))) * .38;
    const contact = elapsed>=spinMs+settleMs*(coin ? .075 : 4/11);
    return {spinProgress,rock,contact,finished:settleTime===1};
  }

  globalThis.DiceMotion = {sample};
})();

