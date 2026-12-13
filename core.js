function shift(d,n){let t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
function monday(d){return shift(d,-((new Date(d).getUTCDay()+6)%7))}
function flag(r){return r.meal!=='완식'||r.poop!=='정상'||!['','없음'].includes(r.note.trim())}
function daily(r){return (r.count?r.count+'회 산책 · '+r.min+'분 · '+r.km+'km':'산책 쉼')+' / 식사 '+r.meal+' / 배변 '+r.poop+' / '+r.care+(r.note&&r.note!=='없음'?' / '+r.note:'')}
function report(all,start){
 const rows=[...new Map(all.filter(r=>r.date>=start&&r.date<shift(start,7)).map(r=>[r.date,r])).values()].sort((a,b)=>a.date.localeCompare(b.date))
 const sum=k=>+rows.reduce((a,r)=>a+Number(r[k]),0).toFixed(2)
 const count=sum('count'),min=sum('min'),km=sum('km'),alerts=rows.filter(flag)
 const repeated=[...new Set(alerts.map(r=>r.note.trim()).filter((n,i,a)=>n&&n!=='없음'&&a.indexOf(n)<i))]
 return {rows,count,min,km,alerts,repeated,avg:count?+(min/count).toFixed(1):0,meals:rows.filter(r=>r.meal==='완식').length,normal:rows.filter(r=>r.poop==='정상').length}
}
if(typeof module!=='undefined')module.exports={monday,report,flag,daily,shift}
