// RAFAEL SILVEIRA — PORTFÓLIO
// Interações: scroll, animações, cartões reativos e piano interativo.

const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
$('#year').textContent=new Date().getFullYear();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const scan=$('#scanline'), back=$('#backTop');
function onScroll(){let max=document.documentElement.scrollHeight-innerHeight;scan.style.width=(max>0?scrollY/max*100:0)+'%';back.classList.toggle('show',scrollY>500);let y=scrollY+innerHeight*.38;$$('section[id]').forEach(s=>{let a=$('.navlinks a[href="#'+s.id+'"]');if(a)a.classList.toggle('active',y>=s.offsetTop&&y<s.offsetTop+s.offsetHeight)})}
addEventListener('scroll',onScroll,{passive:true});onScroll();
back.onclick=()=>scrollTo({top:0,behavior:'smooth'});
if(!reduced)addEventListener('pointermove',e=>{document.documentElement.style.setProperty('--x',e.clientX+'px');document.documentElement.style.setProperty('--y',e.clientY+'px')},{passive:true});
const observer=new IntersectionObserver(entries=>entries.forEach((e,i)=>{if(e.isIntersecting){e.target.style.transitionDelay=(e.target.dataset.delay||0)+'ms';e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
$$('.reveal').forEach((el,i)=>{el.dataset.delay=(i%3)*80;observer.observe(el)});
const countObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){const el=e.target,target=+el.dataset.count;let n=0;const step=Math.max(1,Math.ceil(target/20));const t=setInterval(()=>{n=Math.min(target,n+step);el.textContent=n;if(n>=target)clearInterval(t)},55);countObserver.unobserve(el)}}));
$$('[data-count]').forEach(el=>countObserver.observe(el));
$$('.project-card').forEach(card=>{card.addEventListener('pointermove',e=>{if(reduced||e.pointerType==='touch')return;const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(700px) rotateY(${x*4}deg) rotateX(${-y*4}deg) translateY(-4px)`});card.addEventListener('pointerleave',()=>card.style.transform='')});

// Interactive two-octave piano using Web Audio
const pianoEl=$('#piano'), pianoNote=$('#pianoNote'), pianoCount=$('#pianoCount'), pianoVolume=$('#pianoVolume');
let audioCtx=null, masterGain=null, playedNotes=0;
const whiteNotes=[
 {n:'C4',m:60,k:'A'},{n:'D4',m:62,k:'S'},{n:'E4',m:64,k:'D'},{n:'F4',m:65,k:'F'},{n:'G4',m:67,k:'G'},{n:'A4',m:69,k:'H'},{n:'B4',m:71,k:'J'},
 {n:'C5',m:72,k:'K'},{n:'D5',m:74,k:'L'},{n:'E5',m:76,k:';'},{n:'F5',m:77,k:"'"},{n:'G5',m:79,k:'Z'},{n:'A5',m:81,k:'X'},{n:'B5',m:83,k:'C'}
];
const blackNotes=[
 {n:'C#4',m:61,k:'W',after:0},{n:'D#4',m:63,k:'E',after:1},
 {n:'F#4',m:66,k:'T',after:3},{n:'G#4',m:68,k:'Y',after:4},{n:'A#4',m:70,k:'U',after:5},
 {n:'C#5',m:73,k:'O',after:7},{n:'D#5',m:75,k:'P',after:8},
 {n:'F#5',m:78,k:'4',after:10},{n:'G#5',m:80,k:'5',after:11},{n:'A#5',m:82,k:'6',after:12}
];
function makeAudio(){if(!audioCtx){audioCtx=new (window.AudioContext||window.webkitAudioContext)();masterGain=audioCtx.createGain();masterGain.gain.value=Number(pianoVolume.value)/100*.22;masterGain.connect(audioCtx.destination)}if(audioCtx.state==='suspended')audioCtx.resume()}
pianoVolume.addEventListener('input',()=>{if(masterGain)masterGain.gain.setTargetAtTime(Number(pianoVolume.value)/100*.22,audioCtx.currentTime,.02)});
function playNote(note,keyEl){makeAudio();const now=audioCtx.currentTime,freq=440*Math.pow(2,(note.m-69)/12),osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),filter=audioCtx.createBiquadFilter();osc.type='triangle';osc.frequency.setValueAtTime(freq,now);filter.type='lowpass';filter.frequency.value=2400;gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.65,now+.012);gain.gain.exponentialRampToValueAtTime(.22,now+.16);gain.gain.exponentialRampToValueAtTime(.0001,now+1.25);osc.connect(filter);filter.connect(gain);gain.connect(masterGain);osc.start(now);osc.stop(now+1.3);keyEl.classList.add('active');setTimeout(()=>keyEl.classList.remove('active'),130);pianoNote.textContent=note.n+' · '+note.m+' Hz MIDI';playedNotes++;pianoCount.textContent='NOTAS: '+playedNotes}
const keyMap={};function addPianoKey(note,isBlack,index){const el=document.createElement('button');el.type='button';el.className='piano-key '+(isBlack?'black':'white');el.setAttribute('aria-label','Tocar nota '+note.n+' tecla '+note.k);el.innerHTML='<span><span class="keyhint">'+note.k+'</span><br>'+note.n+'</span>';if(isBlack){const whiteWidth=100/14;el.style.left=`calc(${(index+1)*whiteWidth}% - 2.05%)`}el.addEventListener('pointerdown',e=>{e.preventDefault();playNote(note,el)});el.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();playNote(note,el)}});pianoEl.appendChild(el);keyMap[note.k.toLowerCase()]={note,el}}
whiteNotes.forEach(n=>addPianoKey(n,false,0));blackNotes.forEach(n=>addPianoKey(n,true,n.after));
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const item=keyMap[e.key.toLowerCase()];if(item&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();playNote(item.note,item.el)}});
$('#pianoClear').addEventListener('click',()=>{playedNotes=0;pianoCount.textContent='NOTAS: 0';pianoNote.textContent='PRONTO PARA TOCAR';$$('.piano-key').forEach(k=>k.classList.remove('active'))});
