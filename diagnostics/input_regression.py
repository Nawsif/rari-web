from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
js=((Path(sys.argv[1]) if len(sys.argv)>1 else root.parent)/'game.js').read_text();code=js[js.index('function _web_input_init()'):js.index('function _web_next_event(')]
checks=[]
def check(name,condition):
 checks.append(dict(name=name,passed=bool(condition)))
 if not condition:raise AssertionError(name)
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
 page=browser.new_page(viewport={'width':1280,'height':800},has_touch=True)
 page.set_content('<style>body{margin:0}canvas{position:absolute;top:40px;width:1280px;height:720px}</style><canvas width="3840" height="2160" tabindex="0"></canvas>')
 page.add_script_tag(content='var Module={canvas:document.querySelector("canvas")};'+code+';_web_input_init();')
 def drain():return page.evaluate('Module.uewInput.splice(0)')
 cdp=page.context.new_cdp_session(page)
 cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=800,y=370)]))
 cdp.send('Input.dispatchTouchEvent',dict(type='touchMove',touchPoints=[dict(x=700,y=260)]))
 cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
 events=drain()
 check('touch press reaches guest',any(e[:3]==[5,0,1] for e in events))
 check('touch move uses canvas coordinates with letterbox offset',any(e[:3]==[4,2100,660] for e in events))
 check('touch release reaches guest',any(e[:3]==[5,0,0] for e in events))
 page.mouse.move(600,370);page.mouse.down();page.mouse.move(610,380);events=drain()
 check('4K relative deltas match absolute movement',any(e==[4,1830,1020,30,30] for e in events))
 page.mouse.move(1250,790);events=drain();check('drag continues into letterbox outside canvas',any(e[0]==4 and e[2]>2160 for e in events))
 page.keyboard.down('KeyA');drain();page.evaluate('window.dispatchEvent(new Event("blur"))');events=drain()
 check('blur releases mouse',any(e[:3]==[5,0,0] for e in events))
 check('blur releases keyboard',any(e[:2]==[2,65] for e in events))
 page.mouse.up();page.keyboard.up('KeyA');drain()
 page.keyboard.down('ShiftLeft');page.keyboard.down('ShiftRight');drain();page.keyboard.up('ShiftLeft');events=drain()
 check('one Shift release leaves other Shift active',not any(e[:2]==[2,16] for e in events))
 page.keyboard.up('ShiftRight');events=drain();check('last Shift release clears generic Shift',any(e[:2]==[2,16] for e in events))
 cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=800,y=370)]));drain()
 cdp.send('Input.dispatchTouchEvent',dict(type='touchCancel',touchPoints=[]));events=drain()
 check('touch cancellation releases guest button',any(e[:3]==[5,0,0] for e in events))
 page.mouse.move(600,370);page.mouse.down();drain();page.mouse.up();events=drain();check('mouse button not duplicated by compatibility events',sum(e[:3]==[5,0,0] for e in events)==1)
 browser.close()
(root/'input-regression.json').write_text(json.dumps(checks,indent=2));print(json.dumps(checks,indent=2))
