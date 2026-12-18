"""src/nippon-fudosan.html から GitHub Pages 用の index.html を作り、sw.js のバージョンを上げる。
使い方: python3 tools/build.py        (バージョンを自動で +1)
        python3 tools/build.py 40     (バージョンを指定)
"""
import sys,re
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=open(os.path.join(ROOT,'src','nippon-fudosan.html'),encoding='utf-8').read()
swp=os.path.join(ROOT,'sw.js')
sw=open(swp,encoding='utf-8').read()
cur=int(re.search(r"nippon-fudosan-v(\d+)",sw).group(1))
v=sys.argv[1] if len(sys.argv)>1 else str(cur+1)
def r(a,b):
    global s
    assert s.count(a)==1,a;s=s.replace(a,b)
r('<meta name="viewport" content="width=device-width, initial-scale=1">','''<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#1f5c46" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f2a20" media="(prefers-color-scheme: dark)">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="不動産王">
<meta name="robots" content="noindex, nofollow">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">''')
r('@media (prefers-reduced-motion:reduce)','''html{background:var(--bg)}
#app{padding-top:calc(env(safe-area-inset-top) + 14px);padding-left:max(8px,env(safe-area-inset-left));padding-right:max(8px,env(safe-area-inset-right));padding-bottom:max(40px,env(safe-area-inset-bottom))}
@media (prefers-reduced-motion:reduce)''')
r('.board.lb{width:100vw;height:100vh;height:100dvh;','body.landmode #app{padding:calc(env(safe-area-inset-top) + 10px) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}\n.board.lb{width:100%;height:calc(100vh - env(safe-area-inset-top) - 10px - env(safe-area-inset-bottom));height:calc(100dvh - env(safe-area-inset-top) - 10px - env(safe-area-inset-bottom));')
r('</body>','''<style>
#upd{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 14px);transform:translateX(-50%);z-index:30;background:#f2c230;color:#2a2000;font:700 15px "Zen Maru Gothic",system-ui,sans-serif;border:0;border-radius:999px;padding:12px 20px;box-shadow:0 6px 20px rgba(0,0,0,.35);min-height:44px}
</style>
<script>
{
const BUILD='BUILD_ID';
const ok='serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost');
if(ok){addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})})}
let shown=false;
async function check(){
 if(!ok||shown||!navigator.onLine)return;
 try{
  const t=await (await fetch('./index.html?check='+Date.now(),{cache:'no-store'})).text();
  const m=t.match(/const BUILD='([^']+)'/);
  if(m&&m[1]!==BUILD){
   shown=true;
   navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{});
   const b=document.createElement('button');b.id='upd';b.textContent='新しいバージョンがあります（タップで更新）';
   b.onclick=()=>location.reload();document.body.appendChild(b);
  }
 }catch(e){}
}
addEventListener('load',()=>setTimeout(check,1500));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()});
}
</script>
</body>'''.replace('BUILD_ID','v'+v))
open(os.path.join(ROOT,'index.html'),'w',encoding='utf-8').write(s)

sw=re.sub(r"const VERSION = 'nippon-fudosan-v\d+';",f"const VERSION = 'nippon-fudosan-v{v}';",sw)
open(swp,'w',encoding='utf-8').write(sw)
print(f'built index.html (BUILD v{v}) / sw.js VERSION v{v}')
