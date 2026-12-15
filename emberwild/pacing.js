'use strict';
// A fixed 60 Hz world can still show the very first pose of a jump, dash
// or attack on a faster display before the next physics update is due.
window.createFramePacing=()=>{
  const step=1/60;
  let queued=null,delay=null;
  function elapsed(now,previous,aboard=false){
    if(!Number.isFinite(previous)||!Number.isFinite(now))return 0;
    // Cap catch-up at exactly six ticks. At 10 Hz rounding down to 99 ms
    // loses a simulation tick every 17 frames. Sailing has its own substeps.
    return Math.max(0,Math.min((now-previous)*.001,aboard?1:step*6))
  }
  function press(now){
    // A combination is one draw. Time the oldest waiting action.
    if(queued===null&&Number.isFinite(now))queued=now
  }
  function due(pending,invalidated){
    return !!invalidated||queued!==null||pending+1e-9>=step
  }
  function painted(){
    if(queued===null)return;
    // Event handler to completed draw on the CPU, not panel scanout.
    delay=Math.max(0,performance.now()-queued);queued=null
  }
  function cancel(){queued=delay=null}
  function metric(){
    return delay===null?'':'  ·  action to draw '+delay.toFixed(1)+' ms'
  }
  return {step,elapsed,press,due,painted,cancel,metric}
};
