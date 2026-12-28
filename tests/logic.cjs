const fs=require('fs'),vm=require('vm'),assert=require('assert').strict
const read=name=>fs.readFileSync('src/'+name+'.js','utf8')
const script=[read('story'),read('chronicle').split('const stageFilm=')[0],read('progress'),
 read('app').split("$('embers').innerHTML")[0]].join('\n')
const game=vm.runInNewContext(script+`
tools=draw=save=result=end=play=action=()=>{}
const session=null,touring=null,presenting=false
const atSite=i=>views.filter(v=>v[0]===i)
const reset=i=>{state=blank();state.i=i;return state}
;({choose,advance,chapters,narrative,reset,atSite,passed,retryAnswer,campaign,updateJourney,studyNotes})`,{
 views:require('../src/tour.json'),clamp:(n,min,max)=>Math.max(min,Math.min(max,n)),dlg:{addEventListener(){}}
})
assert.equal(game.chapters.length,12)
let paths=0
for(let i=0;i<12;i++)for(let pick=0;pick<3;pick++){
 const s=game.reset(i),c=game.chapters[i],n=game.atSite(i).length
 const checkLocked=()=>{
  game.choose(pick);game.advance()
  assert.equal(s.stage,'walk');assert.equal(s.hp,100);assert.equal(s.i,i);assert.equal(s.log.length,0)
 }
 assert(n>=2)
 s.seen[i]=[0,1];s.views[i]=n-1
 checkLocked()
 s.views[i]=n
 for(let j=0;j<2;j++){s.seen[i]=[0,1].slice(0,j);checkLocked()}
 s.seen[i]=[0,1]
 if(game.campaign[i]){
  checkLocked()
  s.study={[i]:{}}
  game.campaign[i].steps.forEach((f,k)=>{
   if(f.choices){s.study[i][k]=1-f.answer;checkLocked();s.study[i][k]=f.answer}
  })
 }
 game.choose(pick)
 const delta=c.options[pick][1]
 assert.equal(s.hp,Math.min(100,100+delta+(delta<0?5:0)))
 assert.equal(s.log.length,i+1)
 game.choose((pick+1)%3)
 assert.equal(s.log[i].pick,pick)
 if(delta<0){
  assert.equal(s.stage,'retry');assert.equal(game.passed(),false)
  game.advance();assert.equal(s.i,i)
  game.updateJourney();game.retryAnswer()
  assert.equal(s.views[i],n);assert.equal(s.seen[i].length,2)
  game.choose(c.options.findIndex(o=>o[1]>=0))
 }
 assert(game.passed());game.advance()
 assert.equal(s.stage,i===11?'end':'walk')
 assert.equal(s.i,Math.min(11,i+1))
 assert(game.narrative(s.i).length<110)
 paths++
}
const legacy=game.reset(2)
delete legacy.views
legacy.stage='result';legacy.log[2]={pick:2,before:100,after:100}
game.updateJourney()
assert.equal(legacy.stage,'walk');assert.equal(legacy.views[1],3);assert(!legacy.views[2])
console.log(paths,'answers checked for gates, retry and travel. Legacy progress retained.')

// Old verse tab indices must never turn into invented historical choices.
const saved=game.reset(4)
saved.study={4:{0:1,2:0}}
assert.equal(game.studyNotes(4).length,1)
saved.study[4].topics={2:1}
assert.match(game.studyNotes(4)[1],/追记战友/)
const storyFiles=['tour.json','viewTalk.json','thread.json','brief.json','voices.js','story.js','folio.js','journey.js']
const text=storyFiles.map(f=>fs.readFileSync('src/'+f,'utf8')).join('')+JSON.stringify(game.campaign)
assert.doesNotMatch(text,/十六字令|清平乐|忆秦娥|七律|望断南飞雁|从头越|离天三尺三|诗词|赏析|少了一扇门|包过炒面的纸/)
assert.match(game.chapters[0].clues[0][1],/门环/)

const spoken=vm.runInNewContext(read('voices')+'\n;readings')
for(const [i,ch] of game.chapters.entries())assert.equal(ch.story,spoken[i+1])
assert.match(spoken[2],/让担架先过.*冷不冷.*毯子/)
assert.doesNotMatch(text,/裤腿上全是泥|红五师第十团/)
const defenses=game.campaign[1].steps[1].tabs
assert.match(require('../src/tour.json')[3][9],/红三军团第四师第十团/)
assert.match(defenses[0][1],/光华铺.*红三军团第四师第十团/)
assert.match(defenses[1][1],/新圩.*红三军团第五师/)
