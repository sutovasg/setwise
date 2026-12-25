const icons={
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v1"/>',
history:'<path d="M3 11a9 9 0 1 1 2.3 7M3 5v6h6M12 7v5l3.5 2"/>',
down:'<path d="m6 9 6 6 6-6"/>',
target:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
level:'<path stroke-width="3" d="M4 19v-3.5M10 19v-8M16 19V6"/><path stroke-width="3" opacity=".38" d="M22 19V3"/>',
dumbbell:'<path d="m6 5 13 13m-16-9 6-6 3 3-6 6zM1.5 6.5l5-5m5.5 16.5 6-6 3 3-6 6zM17.5 22.5l5-5M8.5 11.5l4 4m-1-7 4 4"/>',
sliders:'<path d="M2 7h4m4 0h12M2 17h12m4 0h4"/><circle cx="8" cy="7" r="2.4"/><circle cx="16" cy="17" r="2.4"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
shield:'<path d="M12 2Q7 5 4 5v6q0 7 8 11 8-4 8-11V5q-4 0-8-3zM12 8v6m-3-3h6"/>',
check:'<path stroke-width="2.4" d="M4.5 12.5 10 18 20 6.5"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',
bolt:'<path fill="currentColor" d="M14.2 1 4 13h6.6L9.8 23 20 10h-6.6z"/>',
play:'<path fill="currentColor" d="m6 4 13 8-13 8z"/>',
pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
swap:'<path d="M3 9a7 7 0 0 1 7-5h10m-4-3 4 3-4 4m5 7a7 7 0 0 1-7 5H4m4-4-4 4 4 3"/>',
more:'<path d="M12 5v.1M12 12v.1M12 19v.1" stroke-width="4"/>',
info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6m0-10v.25"/>',
edit:'<path d="M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5"/>',
remove:'<path d="M4 12h16"/>',plus:'<path d="M4 12h16M12 4v16"/>',
stop:'<rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor"/>',
activity:'<path d="M2 12h5l3-9 4 18 3-9h5"/>',
reset:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
flag:'<path d="M5 22V4q4-3 8-1t7 0v10q-3 2-7 0t-8 1"/>'
}
function icon(id,size=20){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>'}
const brand='<svg width="39" height="31" viewBox="0 0 42 32" fill="currentColor" aria-hidden="true"><path d="M8 3Q9.5 1 13 1H42L37 9H14L11.5 13H34L24 29Q22.8 31 20 31H0L5 23H18L20 20H-2Z"/></svg>';
const groups=['Chest','Back','Shoulders','Arms','Core','Legs','Glutes','Upper body','Lower body','Full body'];
// Paired anatomy layers let each selector show the same figure from the appropriate side.
function anatomy(n){
 const rear=[1,6,8].includes(n),id='a'+n;
 const [y,h]=[[29,95],[27,102],[24,92],[34,107],[61,91],[126,147],[96,99],[8,146],[116,162],[-2,292]][n];
 let result='<svg class="anatomy" aria-hidden="true" viewBox="-76 '+y+' 152 '+h+'"><defs><linearGradient id="'+id+'grey" x1="0" y1="1" x2=".8" y2="0"><stop stop-color="#373c42"/><stop offset=".48" stop-color="#676c72"/><stop offset="1" stop-color="#94989d"/></linearGradient><linearGradient id="'+id+'lit" x1=".25" y1="1" x2=".8" y2="0"><stop stop-color="#83ae35"/><stop offset=".55" stop-color="#b6e760"/><stop offset="1" stop-color="#d6fa87"/></linearGradient></defs>';
 const lit=m=>n===m||(n===7&&[0,1,2,3,4].includes(m))||(n===8&&[5,6].includes(m))||(n===9&&m>=0);
 const shape=(m,d)=>'<path d="'+d+'" fill="url(#'+id+(lit(m)?'lit':'grey')+')" stroke="#202327" stroke-width="1.4" stroke-linejoin="round"/>';
 const detail=(d)=>'<path d="'+d+'" stroke="#14181b" opacity=".5" fill="none" stroke-width=".85"/>';
 let s=shape(-1,'M.1 1Q12 1 12.8 12L12 17Q15 15 13 22L11 24L9 29L4 34H0Z')+
 shape(-1,'M0 35L9 28L10 36L21 45L0 51Z')+shape(rear?1:-1,'M10 30Q13 37 35 42L23 54L3 51L10 41Z');
 s+=shape(2,'M25 44Q36 38 44 47Q51 55 50 69L43 66Q36 64 32 58Z')+
 detail('M34 45Q43 49 45 63M29 46Q34 57 42 62')+
 shape(3,'M45 65L50 68Q55 78 55 88L57 96L49 92L43 78Z')+
 shape(3,rear?'M36 63Q42 66 45 64Q53 73 51 89L47 95Q39 87 38 76Z':'M38 64Q48 63 50 77Q52 87 48 92Q39 88 38 75Z')+
 shape(3,'M37 70Q37 84 46 91L46 97L42 93Q38 86 37 70Z')+
 shape(3,'M53 85Q62 91 64 104L69 124L63 126L52 104L48 98Z')+
 shape(3,'M45 92L54 100L63 126L59 128L47 109Q43 102 45 92Z')+
 detail('M55 91L65 119M47 98L57 119')+
 shape(-1,'M59 127L69 123L74 133L73 144L69 150L65 148L65 142L61 137L60 140L58 138Z');
 if(rear){
  s+=shape(1,'M0 38L10 32L10 41L29 47Q17 56 13 72L1 91Z')+
  shape(1,'M29 48L38 64L29 71L16 61L20 53Z')+
  shape(1,'M15 62L29 71L37 65L32 86Q24 100 5 113L5 88Z')+
  shape(1,'M1 90L8 84L6 109L16 125L0 136Z')+
  shape(4,'M7 112L28 93L25 111L29 123L16 129Z')+detail('M4 47L12 51L6 75M12 92L29 76M13 97L27 85');
 } else {
  s+=shape(4,'M9 81L31 72L28 96L25 108L27 120L8 135Z')+
  shape(4,'M1 69L14 76L12 86L1 85ZM1 86L12 87L12 96L1 95ZM1 96L12 97L11 107L1 106ZM1 107L11 109Q11 123 6 135L1 138Z')+
  shape(4,'M16 77L31 71L28 80L17 85ZM16 86L29 81L26 89L15 95ZM14 96L26 90L24 99L13 106Z')+
  shape(0,'M1 51Q10 47 26 46L34 58L38 63Q29 66 26 75Q18 80 4 76Q0 74 1 66Z')+
  detail('M5 53Q18 51 30 57M5 73L21 72L32 64M14 110L24 104M2 36L7 42');
 }
 s+=shape(-1,'M0 137L26 118L32 148L4 159L0 155Z');
 if(rear){
  s+=shape(5,'M8 150L32 144Q37 158 31 181L25 207L19 199L12 174Z')+
  shape(5,'M6 151L17 160L17 183L10 209Q2 191 4 172Z')+
  shape(5,'M14 159Q28 158 27 177L20 198L17 209L13 196Z')+
  shape(6,'M2 137Q8 124 27 122Q36 134 33 150Q26 161 8 158Q0 156 2 137Z')+
  detail('M5 141Q12 128 26 126M18 163L20 185');
 }else{
  s+=shape(5,'M25 122Q36 139 36 166L29 188L26 207L19 208L16 169Z')+
  shape(5,'M1 146L24 127L13 170L6 183Z')+
  shape(5,'M24 132Q38 157 19 193Q11 186 12 161Z')+
  shape(5,'M13 158L19 192L15 207Q5 204 6 184Z')+detail('M22 147L19 181M28 171L21 195');
 }
 s+=shape(-1,'M12 201Q18 206 25 201L25 218L15 221L10 214Z')+
 shape(5,'M23 207Q34 224 28 241L23 265L18 267L16 227Z')+
 shape(5,'M11 210Q4 225 11 243L16 265L20 267L20 235L16 215Z')+
 shape(-1,'M16 262H23L24 270L32 281Q34 286 28 286L16 284L14 278Z')+
 detail('M13 217L17 242M24 214L24 240');
 const w=[5,6,8].includes(n)?36:76;
 return result+'<clipPath id="'+id+'crop"><rect x="-'+w+'" y="0" width="'+(2*w)+'" height="300"/></clipPath><g clip-path="url(#'+id+'crop)"><g>'+s+'</g><g transform="scale(-1 1)">'+s+'</g></g></svg>';
}
