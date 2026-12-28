// Positions are representative, especially for events spanning several crossings.
// Equirectangular relief cropped to 98–118°E and 23–39°N, with north up.
const sites=[
 [115.42,25.95,0,-44],[110.95,25.93,18,52],[109.7,26.16,32,-61],
 [106.93,27.72,60,-20],[106.21,28.28,-57,-36],[102.42,26.31,-73,40],
 [102.23,29.91,-94,10],[102.72,30.83,99,0],[102.68,32.76,-72,-7],
 [104.22,34.23,-103,-3],[106.18,35.65,101,9],[108.18,36.93,100,-4]
]
const via=[
 [[114.31,25.4],[113.95,25.04],[113.03,25.8],[111.95,25.59]],
 [[110.6,25.8],[110.15,26.03]],
 [[109.14,26.23],[108.8,27.04],[107.47,27.07],[107.18,27.3]],
 [[106.82,28.14],[106.43,28.13]],
 [[105.76,28.12],[105.04,27.85],[105.83,28.14],[106.38,28.13],[106.93,27.72],[106.36,27.85],[106.12,28.04],[106.32,27.95],[106.35,27.31],[106.78,26.59],[105.67,26.25],[104.55,25.74],[103.8,25.55],[103.2,25.4],[102.58,25.58]],
 [[102.34,27.89],[102.37,28.55],[102.28,29.24]],
 [[102.81,30.07],[102.82,30.37]],
 [[102.52,31.0],[102.37,31.0],[102.57,31.54],[103.06,32.06],[103.17,32.55]],
 [[103.04,33.55],[103.63,34.1],[103.89,34.12]],
 [[105.24,35.01],[105.75,35.3]],
 [[107.3,36.58],[107.91,36.72]]
]
const passages=[
 '从赣南出发，中央红军原计划去湘西与红二、红六军团会合。经过粤北、湘南，突破三道封锁线，前方就是湘江。',
 '渡过湘江后，队伍翻越老山界，向湘桂交界的通道前进。巨大的牺牲让行军方向成了迫切的问题。',
 '队伍转向贵州，经黎平、猴场，突破乌江，抵达遵义。地图上的这次西折，背后是几场接连召开的会议。',
 '从遵义向北，队伍经土城来到赤水河边。从1935年1月下旬到3月下旬，红军四次渡过赤水河。',
 '从土城到茅台，再到太平渡一带，红军四次渡过赤水河。此后南渡乌江、进入云南，在皎平渡等处渡过金沙江。',
 '金沙江以北，队伍穿过彝族聚居区。彝海结盟后，前进的路通向大渡河，安顺场与泸定桥成为重要渡河地点。',
 '从大渡河谷往北，路面渐渐升高。经天全、芦山、宝兴一带，队伍走向第一座大雪山夹金山。',
 '越过夹金山，在懋功地区与红四方面军会师。再往北，经毛儿盖进入草地，脚下的冰雪换成了泥水。',
 '走出草地后，北上的队伍经过巴西、俄界，突破腊子口，来到甘肃哈达铺。这里的报纸带来了陕北的消息。',
 '在哈达铺，北上红军改编为陕甘支队。榜罗镇会议确定落脚陕北。跨过西兰公路，前面还有六盘山。',
 '翻过六盘山，队伍经甘肃环县继续东进。越过黄土高原的一道道山梁，终于抵达陕北吴起镇。'
]
const watchFor=[
 '渡口的百姓怎样为大队人马搭起浮桥？','湘江之后，队伍为什么需要重新考虑行军方向？',
 '通道会议和随后召开的黎平会议，各解决了什么问题？','为什么一座小楼被称作历史转折的见证？',
 '四次渡河的地点和时间有什么不同？','渡口的船只有限，为什么江边的临时办公桌如此重要？',
 '夺桥的人和随后过桥的人，分别经历了什么？','夹金山的海拔和天气给行军带来哪些困难？',
 '草地上到处是水，为什么找一处宿营地却这么难？','一张旧报纸怎样帮助红军了解陕北？',
 '回想陈昌奉的经历，山上的寒冷让他遇到了什么困难？','1935年抵达吴起镇和1936年三大主力会师，有何区别？'
]
const answers=[
 '于都群众借出门板、床板和木船，许多木匠、船工也来帮忙。想想桥面上的门环，就能理解一户人家为这次渡河做了什么。',
 '湘江战役后，中央红军和中央、军委机关人员锐减。原定北上湘西的路上又有重兵堵截，向贵州转移成为新的选择。',
 '通道会议讨论并促成向贵州转兵。几天后，黎平会议正式作出改变战略方针的决定。前者着眼眼前去向，后者明确接下来的行动方向。',
 '1935年1月的遵义会议集中解决了当时紧迫的军事和组织问题，成为党的历史上一个生死攸关的转折点。',
 '按代表渡口来记，一渡在1月下旬的土城一带，二渡在2月的太平渡、二郎滩等处，三渡在3月中旬的茅台一带，四渡在3月下旬的太平渡、二郎滩等处。地图用土城标记整个阶段。',
 '陈昌奉回忆，过江后还有许多同志在另一岸等待。木板让地图和文件有了落脚处，渡江的组织工作才能继续。',
 '先到的突击队员要夺取桥梁，后续部队需要安全通过。游戏让陈昌奉随队过桥，以普通警卫员的经历衔接这场战斗。',
 '山高、空气稀薄，气温低且天气变化快。每走一步都更费力，负重、饥饿和寒冷还会加重疲劳。',
 '草地有大片沼泽，水草覆在泥潭上，能让人歇脚的干地很少。雨水和低温又让衣被很难干透。',
 '报纸带来了陕北红军和根据地的消息。结合其他信息，党中央在随后召开的榜罗镇会议上确定了长征的落脚点。',
 '陈昌奉回忆自己淋雨后浑身发冷，一度昏倒。同行者给他披上大衣、送来一碗水，他才缓过来继续赶路。',
 '1935年10月到达吴起镇，标志着中央红军长征胜利结束。1936年10月红军三大主力会师，标志着整个红军长征胜利结束。'
]
function filmLink(i){
 const [name,seconds,url]=films[i]
 return `<a class="watch" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="前往央视网观看${name}"><i>▶</i><span><small>央视网 · ${pad(Math.floor(seconds/60))}:${pad(seconds%60)}　联网观看 ↗</small>${name}</span></a>`
}
const coord=([lon,lat])=>[(lon-98)*48,(39-lat)*56.25].map(n=>Math.round(n*10)/10)
function atlas(selected,trip=false,guided=false){
 const select=guided?'tourMap':'route'
 const routeLines=via.map((places,j)=>'M'+[sites[j],...places,sites[j+1]].map(p=>coord(p).join(',')).join(' L'))
 const active=guided?touring.site:trip?selected-1:state.i
 const labels=sites.map((p,i)=>{
 const [x,y]=coord(p),[, ,dx,dy]=p,name=chapters[i].place,w=13+name.length*31
 return `<g class="site ${i===selected?'picked':''} ${i<=active?'visited':''}" transform="translate(${x} ${y})" ${trip?'':`tabindex="0" role="button" aria-label="${name}" onclick="${select}(${i})" onkeydown="if(['Enter',' '].includes(event.key)){event.preventDefault();${select}(${i})}"`}>
 <path d="M0 0L${dx} ${dy}"/><rect x="${dx-w/2}" y="${dy-21}" width="${w}" height="42" rx="4"/><text x="${dx}" y="${dy+11}">${name}</text>
 <circle r="11"/>${i===active?'<circle class="here" r="20"/>':''}</g>`
 }).join('')
 return `<div class="chart">
 <svg class="cartography" viewBox="0 0 960 900" aria-label="中央红军长征十二站路线示意图">
 <g class="gridlines">${Array.from({length:9},(_,i)=>'<path d="M'+i*120+' 0v900 M0 '+i*112.5+'h960"/>').join('')}</g>
 <g class="land"><text x="467" y="467">四川盆地</text><text x="368" y="833">云贵高原</text><text x="706" y="200">黄土高原</text><text x="671" y="399" transform="rotate(-12 671 399)">长江</text></g>
 <g transform="translate(868 89)" class="north"><text y="-28">北</text><path d="M0 -17L-17 39L0 28L17 39Z"/><path fill="#fae7b9" d="M0 -14V26L14 36Z"/></g>
 ${routeLines.map((d,i)=>'<path class="lineback" d="'+d+'"/><path class="track '+(i<active?'past':'')+'" d="'+d+'"/>').join('')}
 ${labels}
 ${trip?`<path id="leg" d="${routeLines[active]}" pathLength="1"/><g id="traveler"><circle r="22"/><path d="M0 -16L4 -5H16L6 3L10 15L0 8L-10 15L-6 3L-16 -5H-4Z"/></g>`:''}
 </svg>
 <div class="legend"><span>已走</span><span>后续</span><span>所在站</span></div></div>`
}
function route(i=reviewing??state.i){
 const ch=chapters[i],l=state.log[i],viewed=i<=state.i
 const detail=['于都县城一带','全州一带','通道县境','遵义城区','以土城为代表点','以皎平渡为代表点','泸定桥','夹金山一带','以川西北草地为代表点','哈达铺镇','六盘山一带','今吴起县'][i]
 const control=i===state.i&&!playing?mainBtn(state.started?'继续旅程':'从于都出发','embark()'):viewed?mainBtn('全景回看','review('+i+')'):'<small>到达此站后解锁全景</small>'
 modal('中央红军 · 1934 — 1935','行军路线',`
 <div class="atlas-layout"><div>${atlas(i)}<div class="mapfine">路线示意 · 点击地名查看史实 · 地形及水系 Natural Earth</div></div>
 <div class="profile"><div class="pager">${roundBtn('上一站','back','route('+((i+11)%12)+')')}<b>第 ${pad(i+1)} 站　${ch.place}</b>${roundBtn('下一站','arrow','route('+((i+1)%12)+')')}</div>
 <div class="date">${ch.date}<br>${ch.region} · ${detail}</div>
 <p>${ch.fact}</p>
 <details class="study"><summary>${watchFor[i]}<small> 展开解答</small></summary><p>${answers[i]}</p></details>${filmLink(i)}
 ${l?'<div class="myPick">我的选择 · '+ch.options[l.pick][0]+'</div>':''}
 <div class="row"><button class="minor" onclick="enterTour(atSite(${i})[0].n,playing)">全景导览 · ${atSite(i).length} 景</button>${control}<button class="minor" onclick="journal()">${icon('book')}手记 ${found()}/24</button></div></div></div>`,true)
 dlg.classList.add('mapDialog')
}
let marchFrame=0
function travel(){
 if(!passed())return
 if(state.i===11)return advance()
 const j=state.i,i=j+1
 const slow=matchMedia('(prefers-reduced-motion:reduce)').matches
 modal(partTitle(i)+' · '+pad(j+1)+' 至 '+pad(i+1),chapters[j].place+' → '+chapters[i].place,
 '<div class="atlas-layout">'+atlas(i,true)+'<div class="profile journey"><div class="date">'+chapters[i].date+'　·　'+chapters[i].region+'</div><h3>'+chapters[i].title+'</h3><p>'+passages[j]+'</p>'+(partAt(i)!==partAt(j)?'<div class="roadQuestion">'+todayPrompts[partAt(j)]+'</div>':'')+'<div class="clockbar"><i></i></div><div class="row"><button class="minor" id="pause">暂停</button>'+mainBtn('直接抵达','arrive()')+'</div></div></div>',true)
 dlg.classList.add('mapDialog','transfer')
 const path=$('leg'),token=$('traveler'),len=path.getTotalLength(),bar=dlg.querySelector('.clockbar i')
 let elapsed=0,last=performance.now(),paused=slow
 function toggle(){
 $('pause').textContent=paused?'继续':'暂停'
 $('pause').setAttribute('aria-pressed',String(paused))
 syncScore()
 }
 toggle()
 $('pause').onclick=()=>{paused=!paused;toggle()}
 function frame(t){
 if(!dlg.open||!path.isConnected)return
 if(!paused&&!document.hidden)elapsed+=Math.max(0,Math.min(t-last,120))
 last=t
 const u=slow?1:Math.min(1,elapsed/3300),q=u*u*(3-2*u),pt=path.getPointAtLength(len*q)
 path.style.strokeDashoffset=1-q
 token.setAttribute('transform','translate('+pt.x+' '+pt.y+')')
 bar.style.width=Math.min(100,elapsed/75)+'%'
 if(elapsed>=7500)return arrive()
 marchFrame=requestAnimationFrame(frame)
 }
 frame(last)
}
function arrive(){
 cancelAnimationFrame(marchFrame)
 if(dlg.open&&dlg.classList.contains('transfer'))advance()
}
