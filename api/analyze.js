const NOTES=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const SHAPES=[['','Major',[0,4,7]],['m','Minor',[0,3,7]],['dim','Diminished',[0,3,6]],['aug','Augmented',[0,4,8]],['sus2','Suspended 2nd',[0,2,7]],['sus4','Suspended 4th',[0,5,7]],['6','Major 6th',[0,4,7,9]],['m6','Minor 6th',[0,3,7,9]],['7','Dominant 7th',[0,4,7,10]],['maj7','Major 7th',[0,4,7,11]],['m7','Minor 7th',[0,3,7,10]],['m7♭5','Half diminished',[0,3,6,10]],['dim7','Diminished 7th',[0,3,6,9]],['add9','Add 9',[0,2,4,7]],['9','Dominant 9th',[0,2,4,7,10]],['m9','Minor 9th',[0,2,3,7,10]],['maj9','Major 9th',[0,2,4,7,11]]];

export default function handler(req,res){
  if(req.method!=='POST')return res.status(405).json({error:'Method not allowed.'});
  const {frets=[],tuning=[64,59,55,50,45,40],pitches}=req.body||{};
  const sounding=Array.isArray(pitches)?pitches.filter(Number.isFinite).map(midi=>({midi,pitch:(midi%12+12)%12})):Array.isArray(frets)?frets.map((f,i)=>f>=0&&Number.isFinite(tuning[i])?{midi:tuning[i]+f,pitch:(tuning[i]+f)%12}:null).filter(Boolean):[];
  const unique=[...new Set(sounding.map(n=>n.pitch))];
  if(!unique.length)return res.json({chords:[],notes:[],count:0});
  const scored=[];
  for(let root=0;root<12;root++)for(const [suffix,quality,intervals]of SHAPES){const expected=intervals.map(i=>(root+i)%12),missing=expected.filter(n=>!unique.includes(n)).length,extra=unique.filter(n=>!expected.includes(n)).length,coverage=expected.length-missing;if(coverage<Math.min(2,expected.length))continue;const score=coverage/expected.length*68+Math.min(32,unique.filter(n=>expected.includes(n)).length*8)-missing*8-extra*5,bass=sounding.reduce((low,n)=>n.midi<low.midi?n:low,sounding[0]).pitch;scored.push({name:NOTES[root]+suffix,root:NOTES[root],quality,intervals,score:Math.round(score),notes:expected.filter(n=>unique.includes(n)).map(n=>NOTES[n]),bass:NOTES[bass]})}
  scored.sort((a,b)=>b.score-a.score);res.json({chords:scored.filter((c,i)=>i===0||c.score>=scored[0].score-8).slice(0,5),notes:unique.map(n=>NOTES[n]),count:sounding.length});
}
