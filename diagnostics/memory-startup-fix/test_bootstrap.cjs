const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync('/Volumes/Extreme SSD/rari-web/startup-memory.js','utf8');
function fixture(valid){
 const words=new Uint32Array(100000),at=388608/4;words[at]=valid?3584:2048;words[at-4]=4194304;words[at-2]=155975680;
 const events=[],status={hidden:true,style:{},textContent:''},Module={print:()=>{},printErr:()=>{}};
 const context={Module,HEAPU32:words,window:{dispatchEvent:e=>events.push(e.type)},document:{getElementById:()=>status},Event:class{constructor(type){this.type=type}}};
 vm.runInNewContext(source,context);return {context,words,Module,status,events,at};
}
let f=fixture(true);f.Module.preRun[0]();assert.equal(f.words[f.at],2048);assert.equal(f.Module.uewGuestMemoryMB,2048);assert.equal(f.words[f.at-4],4194304);assert.equal(f.words[f.at-2],155975680);
f.Module.print("couldn't reserve 2048 MB of guest memory");assert.ok(f.context.window.__portLoadError.includes('2048'));assert.equal(f.status.hidden,false);assert.deepEqual(f.events,['game-load-error']);
f=fixture(false);assert.throws(()=>f.Module.preRun[0](),/does not match/);assert.equal(f.words[f.at],2048);assert.equal(f.status.hidden,false);
console.log('Memory bootstrap: exact layout guard, consistent budget update and visible failure paths passed');
