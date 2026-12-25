'use strict';
const goals=[
 ['Lose fat & build muscle','Train for muscle and leave room for a brisk walk.'],
 ['Build muscle','Prioritise controlled sets and gradually add reps.'],
 ['Lose fat','Combine resistance work with a longer cardio option.'],
 ['Build strength','Practise heavier lifts with more recovery between sets.'],
 ['Improve endurance','Use lighter weights for longer sets.'],
 ['Get back in shape','Keep the session manageable and rebuild consistency.']
];
const levels=[
 ['First time','Try one light set. Ask gym staff to show you each machine and its safety stops.',4,1],
 ['Beginner','Choose a weight that leaves 3 good reps in reserve. Take it slowly.',5,2],
 ['Returning','Start lighter than before your break. Leave about 3 good reps in reserve.',6,2],
 ['Intermediate','Choose a load that leaves 2 good reps in reserve. Keep each return controlled.',7,3],
 ['Experienced','Leave 1–2 good reps in reserve. Lower the load if your form changes.',8,3]
];
const areas=['Shoulders','Elbows & wrists','Back & neck','Hips','Knees','Ankles & feet'];
const equipment=['Machines','Cables','Dumbbells','Bodyweight'];
const types={M:0,C:1,D:2,B:3};
// A family represents a single training stimulus. Its members are alternatives, never additional sets.
const families={
 press:[0,'Chest press','Seated chest press',true,'012'],
 fly:[0,'Chest isolation','Pec deck fly',false,'012'],
 pull:[1,'Vertical pull','Lat pulldown',true,'012'],
 row:[1,'Horizontal pull','Seated cable row',true,'012'],
 rear:[1,'Rear shoulders & upper back','Reverse pec deck',false,'012'],
 overhead:[2,'Shoulder press','Machine shoulder press',true,'012'],
 side:[2,'Side shoulders','Lateral raise machine',false,'012'],
 curl:[3,'Biceps','Machine preacher curl',false,'01'],
 tri:[3,'Triceps','Rope pushdown',false,'01'],
 brace:[4,'Resist rotation','Pallof press',false,'012345'],
 flex:[4,'Abdominal curl','Seated ab crunch',false,'23'],
 hold:[4,'Core stability','Dead bug',false,'023'],
 squat:[5,'Quads & glutes','Leg press',true,'2345'],
 ham:[5,'Hamstrings','Seated leg curl',false,'2345'],
 quad:[5,'Quads','Leg extension',false,'45'],
 calf:[5,'Calves','Seated calf raise',false,'45'],
 extend:[6,'Glute extension','Glute kickback machine',true,'2345'],
 abduct:[6,'Outer glutes','Seated hip abduction',false,'234']
};
// Name | family | equipment | diagram | photo | setup | action | form check | additional sensitive areas
const exercises={};
const catalogue=`Seated chest press|press|M|press|0|Set the handles at mid-chest. Keep your feet flat and back supported.|Press forward, keeping your wrists straight. Return slowly.|Keep your shoulders down and elbows slightly below shoulder height.
Incline dumbbell press|press|D|incline|1|Use a low incline bench. Plant your feet and hold the weights near your upper chest.|Press up, then lower with control.|Keep your wrists above your elbows. Ask for help getting the weights into place.
Press-up|press|B|pushup|3|Place your hands just wider than your shoulders. Brace from heels to head.|Lower your chest, then push the floor away.|Keep your hips level. Choose a wall press-up if needed.|345
Wall press-up|press|B|wall||Stand an arm’s length from a wall. Place your palms at chest height.|Bend your elbows to bring your chest closer, then press away.|Move in a straight line from head to ankles.|345
Pec deck fly|fly|M|fly|2|Adjust the seat to chest height. Start with elbows soft, hands no further back than your shoulders.|Bring your arms together in a wide arc. Slowly open them again.|Keep your back on the pad. Avoid a deep stretch.
Cable fly|fly|C|cfly|4|Use two pulleys around chest height. Step slightly forward with feet staggered.|Bring the handles together in front of your chest. Return slowly.|Hold a small bend at the elbows. Keep your ribs down.|345
Lat pulldown|pull|C|pull|8|Secure your thighs and take a comfortable grip just beyond shoulder width.|Pull your elbows down as the bar approaches your upper chest. Let it rise slowly.|Keep the bar in front of your head. Avoid swinging.
Straight-arm pulldown|pull|C|sweep|12|Stand facing a high pulley. Brace with soft knees and arms just below shoulder height.|Sweep the bar towards your thighs and control the return.|Keep the elbow angle steady and your trunk still.|345
Seated cable row|row|C|row|9|Sit tall with feet braced and knees slightly bent. Reach for the handle without rounding your back.|Guide elbows back and draw the handle to your lower ribs. Release slowly.|Keep your torso steady.|345
Chest-supported row|row|M|mrow||Set the chest pad so you can reach the handles with relaxed shoulders.|Pull your elbows past your ribs, then reach forward with control.|Keep your chest on the pad throughout.
Incline dumbbell row|row|D|drow|10|Lie chest down on a stable incline bench. Let the dumbbells hang under your shoulders.|Draw your elbows back, then lower the weights slowly.|Keep your neck in line with your spine.|345
Reverse pec deck|rear|M|reverse|29|Face the chest pad. Adjust the handles to shoulder height.|Open your arms out to the sides, then return slowly.|Stop when the upper arms are level with your torso.
Seated rear delt fly|rear|D|dfly|33|Sit with light dumbbells. Hinge forward at the hips with a long spine.|Lift your arms out to either side, then lower slowly.|Keep elbows soft. Avoid lifting your torso.|34
Machine shoulder press|overhead|M|overhead|27|Set the seat so the handles start near shoulder height. Support your back.|Press upwards, then return under control.|Keep your ribs down. Use a comfortable range.
Seated dumbbell press|overhead|D|dpress||Sit against an upright bench. Hold light dumbbells just above your shoulders.|Press overhead, then lower towards your shoulders.|Avoid arching your back or shrugging.
Lateral raise machine|side|M|side||Align the machine pivot with your shoulders. Rest your upper arms against the pads.|Lift elbows out to the sides to just below shoulder height. Lower slowly.|Keep your shoulders away from your ears.
Dumbbell lateral raise|side|D|dside|28|Stand tall with light dumbbells by your sides, elbows soft.|Raise the weights out and slightly forward to shoulder height, then lower.|Avoid swinging or shrugging.|345
Machine preacher curl|curl|M|preacher|38|Adjust the seat so the backs of your upper arms lie flat on the pad.|Curl the handles towards you. Lower them with control.|Keep your arms in contact with the pad. Do not snap the elbows straight.
Cable curl|curl|C|ccurl|36|Stand facing a low pulley with palms up, elbows close to your sides.|Curl the bar up, then slowly straighten your arms.|Avoid leaning back to move the weight.|2345
Dumbbell curl|curl|D|curl|35|Stand tall with palms forward and elbows by your sides.|Curl the dumbbells towards your shoulders, then lower slowly.|Keep your wrists straight and torso still.|2345
Rope pushdown|tri|C|pushdown|42|Face a high cable and hold the rope with elbows close to your ribs.|Straighten the elbows and separate the rope ends slightly. Return slowly.|Keep your upper arms still.|2345
Machine dip|tri|M|dip|44|Sit tall with the handles close to your sides. Use the thigh pad if fitted.|Push the handles down, then let them rise slowly.|Keep shoulders down and stop before a deep stretch.|2
Dumbbell kickback|tri|D|kickback|45|Support one hand on a stable bench. Hinge at the hips with your other elbow near your ribs.|Extend the elbow to send the weight back. Return slowly. Repeat on both sides.|Hold the upper arm still and keep your back steady.|2345
Pallof press|brace|C|pallof|52|Stand side-on to a cable fixed at chest height. Hold the handle with both hands at your chest.|Press straight ahead, pause, then return. Repeat facing the other way.|Resist the sideways pull. Keep hips and shoulders square.
Bird dog|brace|B|bird||Start on hands and knees, wrists under shoulders and knees under hips.|Reach one arm and the opposite leg away. Return slowly and alternate.|Keep hips square. Shorten the reach if your back arches.
Seated ab crunch|flex|M|crunch||Adjust the machine to your height. Rest the pad on the upper chest as directed by its labels.|Gently curl your ribs towards your pelvis. Slowly return upright.|Use a light load. Avoid pulling on your neck.|01
Cable crunch|flex|C|cableabs|51|Kneel on a mat facing a high pulley. Hold a light rope beside your head.|Keep your hips still and curl your ribs towards your pelvis. Return slowly.|Move through your trunk without tugging your head.|0145
Floor crunch|flex|B|floorabs||Lie on your back with knees bent and arms crossed over your chest.|Curl your shoulder blades a little off the floor, then lower gently.|Keep your neck relaxed and feet planted.|4
Dead bug|hold|B|dead|50|Lie on your back, arms raised, hips and knees bent to right angles.|Slowly lower one arm and the opposite leg, then return and alternate.|Stop the reach before your lower back lifts.|4
Forearm plank|hold|B|plank|49|Set your elbows under your shoulders. Raise yourself onto forearms and toes.|Hold a straight line from your shoulders to your heels. Breathe normally.|Stop the hold when your hips start to sag.|145
Leg press|squat|M|leg|17|Keep hips and back on the pad. Place feet about shoulder-width apart. Check the safety stops.|Press through the whole foot, then lower until your knees are comfortably bent.|Keep knees tracking over your toes. Do not lock them or let your hips roll up.
Goblet squat|squat|D|goblet|18|Hold a dumbbell close to your chest. Plant your feet around shoulder-width apart.|Sit down between your hips to a comfortable depth. Push the floor away to stand.|Keep your heels down and knees in line with your toes.|01
Bodyweight squat|squat|B|squat||Stand with feet around shoulder-width apart, arms forward for balance.|Sit back and bend the knees, then stand through the whole foot.|Keep your knees tracking over your toes and stay within a comfortable depth.
Seated leg curl|ham|M|ham|19|Align knees with the pivot. Secure the thigh pad and rest the roller just above your heels.|Pull heels down and back, then return slowly.|Keep hips on the seat and avoid bouncing.
Lying leg curl|ham|M|prone|25|Lie face down with knees aligned to the pivot and the roller above your heels.|Bend your knees to draw heels up, then lower slowly.|Keep hips down. Avoid arching your back.
Leg extension|quad|M|quad|20|Align your knees with the pivot. Place the pad above your ankles.|Straighten your knees smoothly, then lower slowly.|Keep your hips still. Avoid kicking the pad.|23
Seated knee extension|quad|B|freequad||Sit upright on a stable chair with both feet flat.|Slowly straighten one knee, pause and lower your foot. Alternate sides.|Keep your thigh on the seat and stay within a comfortable range.|23
Standing leg curl|ham|B|freeham||Stand tall with both hands on a fixed support and feet hip-width apart.|Bend one knee and lift that heel behind you. Lower with control and repeat on both sides.|Keep your knees beside each other and your hips still.|01
Seated calf raise|calf|M|calf|21|Place the balls of your feet on the platform with the pad on your lower thighs. Check the release lever.|Raise your heels, pause, then lower them with control.|Avoid bouncing. Re-engage the safety catch before stepping off.|23
Standing calf raise|calf|B|standing||Stand tall near a stable support. Keep your feet parallel.|Rise onto the balls of your feet. Pause, then gently lower.|Keep your ankles straight and avoid rocking forwards.|23
Glute kickback machine|extend|M|glute||Lean into the support and place one foot against the moving pad. Start light.|Push the pad back from the hip. Return slowly. Repeat on both sides.|Keep hips square and your back still.|01
Cable glute kickback|extend|C|cglute||Clip an ankle strap to a low cable. Face the machine and hold a fixed support.|Move the strapped leg back from the hip. Return slowly. Repeat on both sides.|Keep the movement small. Avoid arching the lower back.|01
Glute bridge|extend|B|bridge||Lie face up with knees bent, feet flat and arms by your sides.|Press through both feet and lift your hips until shoulders, hips and knees align. Lower slowly.|Finish by squeezing your glutes without arching your back.
Seated hip abduction|abduct|M|abduct||Sit upright with the pads on the outside of your thighs. Set a comfortable start width.|Press your knees outwards. Pause, then slowly let them come back in.|Keep hips level and back on the pad.|5
Side-lying leg raise|abduct|B|lying||Lie on one side with your head supported and hips stacked.|Lift the top leg out to the side and lower slowly. Repeat on both sides.|Point your toes forward and avoid rolling backwards.|01`;
for(const line of catalogue.split('\n')){
 let [name,fam,gear,id,pic,setup,action,tip,extra='']=line.split('|');
 let [group,muscle,,compound,hazards]=families[fam];
 exercises[id]={name,fam,gear,id,pic,setup,action,tip,group,muscle,compound,avoid:hazards+extra,
 sided:['pallof','bird','dead','kickback','glute','cglute','lying','freequad','freeham'].includes(id)};
}

// Every active exercise is paired with photographs of that actual movement.
// Older IDs remain readable for the user's saved sessions.
const photoMap={press:468,incline:351,pushup:580,fly:112,cfly:114,pull:881,sweep:813,row:641,mrow:431,drow:231,reverse:606,dfly:638,overhead:471,dpress:650,dside:682,preacher:470,ccurl:764,curl:227,pushdown:848,dip:211,kickback:844,pallof:538,crunch:2,cableabs:115,floorabs:192,dead:195,plank:551,leg:424,goblet:'goblet',squat:96,ham:659,prone:460,quad:422,calf:643,cglute:517,bridge:111,abduct:837};
Object.assign(families,{
 incline:[0,'Upper chest',null,true,'012'],
 iso:[0,'Chest squeeze',null,false,'012'],
 pullover:[0,'Chest & lats',null,false,'012345'],
 lat:[1,'Lat isolation',null,false,'012345'],
 extension:[1,'Back extensors',null,false,'2345'],
 scap:[1,'Shoulder blade control',null,false,'012'],
 front:[2,'Front shoulders',null,false,'012345'],
 rotate:[2,'Rotator cuff',null,false,'012345'],
 hammer:[3,'Brachialis & forearms',null,false,'012345'],
 tricepsOH:[3,'Overhead triceps',null,false,'012'],
 dip:[3,'Triceps press',null,true,'012'],
 raise:[4,'Lower abdominals',null,false,'234'],
 lateral:[4,'Side core',null,false,'23'],
 chop:[4,'Diagonal core',null,false,'012345'],
 inner:[5,'Inner thighs',null,false,'2345'],
 lunge:[5,'Single-leg strength',null,true,'2345'],
 hinge:[6,'Glutes & hamstrings',null,true,'2345'],
 stepup:[6,'Glutes & quads',null,true,'2345'],
 hips:[6,'Glute bridge',null,true,'2345']
});
for(const x of Object.values(exercises)){
 x.photo=photoMap[x.id];x.min=0;
 if(['pushup','incline','cableabs','kickback','dfly','sweep','plank','drow','cfly','goblet','cglute'].includes(x.id))x.min=1;
 const to={incline:'incline',sweep:'lat',bridge:'hips',dip:'dip'}[x.id];
 if(to){x.fam=to;x.muscle=families[to][1];x.compound=families[to][3]}
}
exercises.mrow.setup='Set the seat so the handles are near your chest. Rest against the chest support.';
exercises.crunch.setup='Adjust the foot and arm supports to fit you. Use a light load and hold the top handles.';
exercises.crunch.action='Exhale as your ribs and pelvis move towards each other. Return slowly.';
exercises.floorabs.setup='Lie on your back with knees bent. Rest your fingertips lightly beside your head.';
exercises.squat.setup='Stand with feet about shoulder width apart and hands lightly behind your head or in front for balance.';
exercises.curl.action='Curl one weight towards your shoulder. Lower slowly and alternate arms.';
exercises.curl.sided=true;
exercises.pushup.tip='Keep hips level. Use an incline press-up for an easier version.';
exercises.pull.avoid+='34';exercises.preacher.avoid+='2';
exercises.goblet.solo=true;
// Photo ID, family, equipment, entry level, optional modifiers, display name and cues.
const newMoves=`113|press|C|0||Seated cable chest press|Set the handles level with your chest. Sit tall against the pad.|Push smoothly forward, then return until elbows are beside you.|Keep wrists straight and shoulders relaxed.
426|press|M|1||Plate-loaded chest press|Set the seat so the handles meet your mid-chest. Load both sides evenly.|Press forward and guide the handles back slowly.|Keep your back on the pad.
225|press|D|1|345|Dumbbell bench press|Lie on a flat bench with feet planted and a weight on either side of your chest.|Press straight up over your chest. Lower smoothly.|Keep wrists above elbows. Get help setting up if needed.
354|press|B|0|345|Incline press-up|Put hands on a stable raised surface. Step back until your body forms one straight line.|Lower the chest towards your hands and press away.|Keep your hips level and use a higher surface if needed.
428|press|M|2||Decline chest press|Adjust the seat so the grips line up near the lower chest.|Press along the machine’s path and return under control.|Keep shoulders against the pad and do not bounce.
767|press|C|1|345|Standing cable press|Set both handles around chest height. Hold a stable split stance.|Press both hands forwards, then guide them back.|Keep your torso still and your shoulders down.
430|incline|M|0||Incline chest press machine|Set the grips level with your upper chest. Use a light starting load.|Press up and forwards along the machine’s path. Lower slowly.|Keep your back supported and avoid shrugging.
345|incline|C|2|345|Incline cable press|Secure an incline bench centrally between two low cables. Hold the grips near your upper chest.|Press up over your chest, then lower with control.|Check that the bench stays stable and cables run freely.
230|fly|D|1|345|Dumbbell chest fly|Lie on a flat bench. Hold light weights above your chest with palms facing each other.|Open the arms in an arc to a comfortable depth and bring them back together.|Keep a soft bend in both elbows and stay above bench level.
440|fly|C|1|345|Low cable fly|Face away from two low pulleys in a staggered stance. Start with hands by your sides.|Bring the handles up and together towards upper chest height. Return slowly.|Keep elbows softly bent and avoid rocking.
349|fly|D|2|345|Incline dumbbell fly|Lie on a low incline bench with light weights above the upper chest.|Open your arms in a wide arc, then draw them together.|Keep the elbow angle steady. Stop before a deep stretch.
691|fly|C|2|s345|Single-arm cable fly|Take one handle on a high cable and step forward into a stable stance.|Sweep the handle across the chest and slightly down. Return slowly, then switch sides.|Keep your chest facing forward.
367|iso|B|0|h|Isometric chest squeeze|Sit or stand tall. Bend your elbows and bring your palms together in front of your chest, fingers pointing forwards.|Gently press each palm into the other. Feel your chest tighten while your hands stay still.|Breathe normally as you hold. Ease the pressure off slowly. Stop if you feel pain.
79|pullover|D|2|u|Bent-arm dumbbell pullover|Use a stable bench and one light, fixed dumbbell held securely in both hands. Ask staff to check your setup.|With softly bent elbows, lower the weight slightly behind your head. Draw it back over your chest.|Keep your ribs down. Stop before your back arches or your shoulders feel strained.
864|pull|C|0|34|Neutral-grip pulldown|Anchor the thigh pads and take the close parallel handles.|Drive elbows towards your ribs. Return overhead slowly.|Keep your chest tall without leaning far back.
523|pull|C|1|s34|Single-arm pulldown|Sit facing the high pulley and secure your thighs. Take a single handle.|Draw your elbow towards your side. Extend the arm slowly, then switch.|Keep both shoulders level.
572|pull|B|3|345|Pull-up|Use a fixed overhead bar and a secure overhand grip. Start with shoulders engaged.|Pull until the chin clears the bar, then lower under control.|Avoid swinging. Switch to a pulldown if needed.
429|row|M|1|34|High row machine|Set the seat and support your torso. Reach up for the handles.|Draw the elbows down and back towards the ribs. Return slowly.|Avoid pulling your shoulders up to your ears.
495|row|D|1|us345|One-arm dumbbell row|Support a knee and hand on a stable bench. Let one weight hang under the opposite shoulder.|Pull towards your hip and slowly lower. Change sides.|Keep your spine long and avoid twisting.
663|row|C|1|s345|Single-arm cable row|Sit facing the low pulley. Brace your feet and hold one handle.|Pull towards your lower ribs and return under control. Repeat each side.|Keep your torso square.
270|rear|C|1|345|Rope face pull|Stand facing a rope at about face height. Start very light.|Draw both rope ends towards your temples and slowly reach forward again.|Keep your shoulders down and wrists in line with forearms.
621|lat|C|1||Rope straight-arm pulldown|Face a high rope attachment with a slight hip hinge.|Sweep your hands to your thighs and guide them back up.|Keep your elbows soft and torso steady.
338|extension|B|2||Back extension bench|Position the pad below your hip crease and secure your feet. Cross arms over your chest.|Hinge forward from the hips and rise to a straight body line.|Stop at neutral. Do not arch backwards.
476|scap|D|1|345|Chest-supported shrug|Lie face down on an inclined bench. Hold light weights below your shoulders.|Draw the shoulder blades together, then gently relax them apart.|Keep arms long. This is a small movement.
432|overhead|M|1||Plate-loaded shoulder press|Adjust the seat so the grips start around shoulder height.|Push upwards, then return slowly.|Keep your back on the pad and ribs down.
134|overhead|C|2|345|Cable shoulder press|Stand between two low cables with handles at shoulder height and a steady stance.|Press overhead with control, then lower to the start.|Use light resistance and avoid leaning back.
26|overhead|D|3||Arnold press|Sit upright with light weights in front of your shoulders, palms facing you.|Rotate palms forward as you press overhead. Reverse slowly.|Use a comfortable shoulder range.
788|side|C|1|s345|Cable lateral raise|Stand side-on to a low pulley. Hold the handle with the outside hand.|Raise your arm out to the side just below shoulder height. Lower and change sides.|Keep shoulders down and avoid leaning.
667|side|D|0||Seated lateral raise|Sit tall holding light dumbbells by your sides.|Lift both arms out to the sides, then lower slowly.|Keep a slight bend at your elbows and stop near shoulder height.
127|rear|C|2|345|Cable reverse fly|Use high cables with each handle held in the opposite hand.|Open your arms out and back to about shoulder level. Return with control.|Keep your torso steady and avoid a shrug.
292|front|C|1||Cable front raise|Stand facing away from a low cable. Hold the bar in front of your thighs.|Raise to just below shoulder height and slowly lower.|Stay tall and avoid swinging.
294|front|D|0|s|Alternating front raise|Stand with a light weight in each hand at thigh level.|Raise one weight forward to shoulder level. Lower it and alternate.|Avoid leaning back.
244|front|D|0||Dumbbell scaption|Use light dumbbells with your thumbs up.|Raise your arms diagonally forwards to shoulder height. Lower smoothly.|Keep your neck relaxed.
269|rotate|C|1|s|Cable external rotation|Stand side-on with the pulley at elbow height. Tuck your outside elbow against your side.|Rotate the forearm outwards with the elbow bent. Return slowly and switch sides.|Keep resistance very light and avoid turning your trunk.
469|curl|M|0|2|Machine biceps curl|Align the elbows with the machine pivot and rest your upper arms on the pads.|Curl towards your shoulders and lower with control.|Avoid moving your shoulders.
348|curl|D|2|2|Incline dumbbell curl|Sit back on an incline bench with arms hanging naturally.|Bend your elbows to curl the weights and lower slowly.|Keep shoulders relaxed and upper arms still.
184|curl|D|1|us234|Concentration curl|Sit with the back of one upper arm resting against your inner thigh.|Curl one dumbbell up and lower smoothly. Switch sides.|Keep your wrist straight and do not swing.
117|hammer|C|0||Rope hammer curl|Take a low rope attachment with palms facing in.|Curl the rope upwards and lower it smoothly.|Keep elbows close to your ribs.
313|hammer|D|0||Dumbbell hammer curl|Stand holding a dumbbell in each hand with thumbs forward.|Raise the weights by bending your elbows, then lower with control.|Keep your palms facing each other.
129|tricepsOH|C|1|345|Overhead rope extension|Face away from the cable and bring the rope behind your head. Stabilise your stance.|Straighten the elbows, then return slowly.|Keep your upper arms still and avoid arching your back.
668|tricepsOH|D|2|u|Seated overhead extension|Sit with your back supported. Secure one light dumbbell in both hands overhead.|Bend your elbows to lower it behind your head, then extend back up.|Keep ribs down and only move through a comfortable range.
472|tri|M|0|2|Machine triceps extension|Rest upper arms on the pads. Align elbows with the pivot.|Push the grips forwards until your arms are nearly straight. Return slowly.|Avoid locking out the elbows.
847|tri|C|0|2345|Cable bar pushdown|Face a high pulley and take a narrow overhand grip.|Extend both elbows until the bar reaches the thighs. Guide it back.|Keep upper arms close to your sides.
175|dip|D|2|345|Close-grip dumbbell press|Lie on a flat bench with dumbbells close together above the chest.|Lower them with elbows close to your ribs. Press straight back up.|Keep wrists neutral and ask for help with setup.
600|raise|B|1||Reverse crunch|Lie on your back with your knees bent and feet raised.|Curl your pelvis slightly off the floor, then roll down with control.|Avoid swinging your legs.
402|raise|M|2|01|Captain’s chair knee raise|Support your forearms on the station and keep your back against the pad.|Bring your bent knees towards your waist and lower slowly.|Keep the torso still and avoid swinging.
800|flex|C|2|0145|Standing cable crunch|Hold a light high rope near the sides of your head with feet planted.|Bring your ribs towards your pelvis, then return slowly.|Avoid pulling on your neck.
10|lateral|B|0|s45|Alternating heel touches|Lie on your back with knees bent and feet flat. Slightly lift your shoulders.|Reach towards one heel and then the other.|Keep your neck relaxed and movements small.
679|lateral|B|2|s0145|Side bridge|Lie on one side with the elbow under your shoulder and feet stacked.|Lift hips into a straight line, lower them slowly and repeat on both sides.|Avoid rolling the top shoulder forwards.
769|chop|C|2|s|High-to-low cable chop|Stand side-on to a high pulley and hold the handle with both hands.|Draw it diagonally across your body towards the opposite hip. Return slowly and switch sides.|Let the feet pivot with the hips. Do not force a twist.
768|chop|C|2|s|Low-to-high cable lift|Stand beside a low cable with a stable stance, holding the handle in both hands.|Lift diagonally across the body. Return slowly and train both sides.|Move feet and hips together and avoid a sudden pull.
312|squat|M|2||Hack squat machine|Set the safety stops and support your shoulders and back against the pads.|Bend at your hips and knees to a comfortable depth. Drive through both feet.|Keep heels planted. Lock the safety catches before leaving.
250|squat|D|1|01|Dumbbell squat|Hold the weights by your sides with your feet about shoulder-width apart.|Sit down between your hips, then stand up smoothly.|Keep knees aligned with toes.
838|inner|M|0||Seated hip adduction|Sit upright with the pads inside your thighs. Start at a comfortable width.|Bring your knees together, pause, then slowly open.|Keep the pelvis still and avoid a forced stretch.
97|lunge|B|1|s|Walking lunge|Stand tall with a clear path ahead.|Step forward, lower both knees and push through the front foot to step through. Alternate sides.|Keep your front knee tracking in line with the toes.
243|lunge|D|2|s01|Dumbbell reverse lunge|Stand upright with light dumbbells by your sides.|Step one foot back, bend both knees and return to standing. Alternate sides.|Keep the front heel down and use a manageable depth.
750|lunge|D|2|s01|Dumbbell split squat|Take a staggered stance and hold light weights at your sides.|Bend both knees, rise and repeat. Switch stance after one side.|Keep your hips facing forward.
786|ham|M|1|s01|Standing leg curl machine|Set the roller above the working heel and align your knee with the pivot. Rest against the support.|Bend one knee, bringing that heel up. Return slowly and switch legs.|Keep the hips still.
698|quad|M|1|s23|Single-leg extension|Sit back with knees level with the pivot. Place one shin against the roller.|Straighten the working knee under control. Lower slowly and change legs.|Use less weight than for two legs.
770|calf|M|1|023|Standing calf machine|Adjust the shoulder pads. Position the balls of your feet on the platform.|Rise onto your toes and lower under control.|Keep your knees soft and ankles straight.
772|calf|D|1|0123|Dumbbell calf raise|Hold a light dumbbell in each hand on stable ground.|Lift your heels, pause and lower with control.|Avoid rocking or bouncing.
305|extend|B|0|s01|Kneeling glute kickback|Begin on hands and knees with your spine neutral.|Lift one bent leg behind you, keeping the knee bent. Lower slowly and switch sides.|Avoid arching your lower back.
589|extend|B|0|s01|Quadruped leg reach|Set hands below shoulders and knees below hips.|Reach one leg straight behind you, return and alternate.|Stop at hip height and keep your pelvis level.
571|hinge|C|1|01|Cable pull-through|Face away from a low cable. Hold a rope between your legs and step forward carefully.|Push your hips back with soft knees. Stand tall by extending the hips.|Keep the spine neutral. Avoid leaning back at the top.
702|hips|B|1|s|Single-leg glute bridge|Lie on your back with one foot planted and the other leg raised.|Drive through the planted foot to lift your hips. Lower and change sides.|Stop before your lower back arches.
684|abduct|B|0|s015|Standing side leg raise|Stand beside a solid support and hold it lightly.|Raise the outside leg sideways, then lower slowly and repeat both sides.|Keep your toes forward. Avoid swinging.
252|stepup|D|1|s01|Dumbbell step-up|Stand facing a stable low step with light weights at your sides.|Plant your whole foot and step up. Step down slowly and switch the leading foot.|Choose a low height and keep the knee in line with the foot.
806|stepup|B|2|s|Step-up with knee lift|Place one foot firmly on a low stable platform.|Step up and lift the opposite knee. Lower with control, then change sides.|Use a low step and keep your hips level.
555|squat|D|1|u01|Wide-stance dumbbell squat|Take a comfortable wider stance with toes slightly out. Hold one dumbbell low with both hands.|Sit down between your hips and stand up smoothly.|Keep knees aligned with toes and the load light.`;
for(const line of newMoves.split('\n')){
 const [num,fam,gear,level,flags,name,setup,action,tip]=line.split('|');
 if(Object.values(exercises).some(x=>x.photo===Number(num)))continue;
 const [group,muscle,,compound,avoid]=families[fam],id='p'+num;
 exercises[id]={name,id,fam,gear,min:+level,muscle,group,compound,setup,action,tip,avoid:avoid+flags.replace(/\D/g,''),sided:flags.includes('s'),solo:flags.includes('u'),photo:Number(num)};
}
const pools=[
 ['press','fly','incline','pullover','iso'],
 ['pull','row','rear','lat','extension','scap'],
 ['overhead','side','rear','rotate','front'],
 ['curl','tri','hammer','tricepsOH','dip'],
 ['brace','flex','hold','lateral','raise','chop'],
 ['squat','ham','quad','calf','lunge','inner','stepup','hinge'],
 ['extend','abduct','squat','hinge','hips','stepup','lunge']
];
pools.push([...new Set(['press','row','overhead','pull','curl','tri','side','fly','rear',...pools.slice(0,4).flat()])]);
pools.push([...new Set(['squat','ham','abduct','calf','extend','quad',...pools[5],...pools[6]])]);
pools.push([...new Set(['squat','press','pull','brace','ham','row','overhead','extend','curl','tri',...pools.slice(0,7).flat()])]);
const library=Object.values(exercises).filter(x=>x.photo);
// My gym is an opt-in inventory. Several exercises can share a physical station.
const stations={
 chest:['Chest Press','Chest · Plate-loaded',['p426']],
 press:['Press','Chest · Seated cables',['p113']],
 pec:['Pectoral Fly / Rear Deltoid','Chest fly or reverse fly',['fly','reverse']],
 incline:['Incline Pec Fly','Upper chest',['gymFly']],
 pulldown:['Pull Down','Back · Vertical pull',['gymPull']],
 row:['Row','Back · Chest-supported',['mrow']],
 low:['Low Pull','Back · Seated cables',['row']],
 shoulder:['Overhead Press','Shoulders or incline chest press',['gymOverhead','gymIncline']],
 biceps:['Biceps','Arms · Preacher curl',['preacher']],
 seated:['Leg Press · Seated','Quads & glutes · Weight stack',['gymSeated']],
 angled:['Leg Press · Angled','Quads & glutes · Incline platform',['leg']],
 step:['Step / Squat','Legs & glutes · Step-up or squat',['gymStep','gymSquat']],
 curl:['Prone Leg Curl','Hamstrings',['prone']],
 kick:['Rear Kick','Glutes · Single leg',['gymKick']],
 hips:['Hip Thrust','Glutes · Heavy Strength',['gymHip']]
};
const stationIds=Object.keys(stations);
const gymDefaults=c=>({
 stations: Array.isArray(c.stations)?stationIds.filter(k=>c.stations.includes(k)):stationIds.slice(),
 extras: (c.extras||c.gear).filter(k=>k===2||k===3)
});
const gymMoves=[
 ['gymFly','Incline machine fly','fly',1,'','Rest against the inclined pad with feet planted. Keep a small bend in your elbows.','Bring the handles together in a wide arc above your chest. Open slowly to a comfortable width.','Keep your shoulders down and your back supported. Avoid a deep stretch.'],
 ['gymPull','Machine pulldown','pull',0,'34','Set the seat so the thigh pads hold you comfortably. Reach for both grips with your feet planted.','Bring your elbows down towards your sides. Let the handles return slowly.','Keep your chest up. Avoid swinging back or pulling behind your head.'],
 ['gymOverhead','Seated overhead press','overhead',0,'','Sit with your back supported. Start with both cable handles at shoulder height.','Press both handles upwards, following the first diagram. Lower slowly.','Keep your ribs down and use a light load you can control.'],
 ['gymIncline','Incline cable chest press','incline',1,'','Use the incline movement in the right-hand column on the Overhead Press station. Sit back with the handles near your upper chest.','Press diagonally up and forward. Return the handles slowly to the start.','Keep your back supported. Ask staff to show you the incline path first.'],
 ['gymSeated','Seated leg press','squat',0,'','Adjust the seat so your back and hips stay on the pad. Plant both feet on the plate about shoulder-width apart.','Push through both feet. Bend the knees slowly to return, stopping before your hips lift.','Keep your knees in line with your toes. Avoid locking your knees.'],
 ['gymStep','Supported cable step-up','stepup',1,'01','Use the first illustration. Hold the support bar with one hand and the light cable with the other. Place one foot fully on the step.','Push through the foot on the step to stand tall. Step down with control. Repeat on both sides.','Keep the knee over the foot. Ask staff to show you the cable setup first.',true],
 ['gymSquat','Cable squat','squat',1,'01','Use the squat in the right-hand column. Take the low handles and stand with feet about shoulder-width apart.','Bend at the hips and knees to a comfortable depth. Stand up steadily through both feet.','Keep the cables clear of your feet. Let your knees track over your toes.'],
 ['gymKick','Machine glute kickback','extend',1,'01','Face the support, hold the grips and place one foot on the moving plate. Start with very light resistance.','Press the plate back with that foot. Bring it back slowly and repeat on the other side.','Keep your pelvis level. Stop before your lower back arches.',true],
 ['gymHip','Machine hip thrust','hips',1,'','Ask staff to show you the safety catch. Support your upper back, secure the pad across your hips and plant both feet.','Press through your feet and lift your hips until your torso and thighs line up. Lower under control.','Avoid arching your back. Secure the catch before getting out.']
];
for(const [id,name,fam,min,extra,setup,action,tip,sided=false] of gymMoves){
 const [group,muscle,,compound,avoid]=families[fam];
 exercises[id]={id,name,fam,min,gear:'M',group,muscle,compound,avoid:avoid+extra,setup,action,tip,sided,gymOnly:true};
}
for(const [key,[,,ids]] of Object.entries(stations))for(const id of ids)exercises[id].station=key;
exercises.row.action='Guide your elbows back and draw the grip or grips towards your lower ribs. Release slowly.';
const allMoves=Object.values(exercises).filter(x=>x.photo||x.gymOnly);
const byFamily=Object.fromEntries(Object.keys(families).map(f=>[f,allMoves.filter(x=>x.fam===f)]));

const timing=[15,20,30,45,60,75,90];
function defaults(){return {goal:0,level:2,time:45,gear:[0,1,2,3],focus:[],avoid:[],age:'',target:''}}
function preference(g){
 if(g.length===4)return 'Machines first';
 return g.length===1?equipment[g[0]]:(g.length===2&&g.includes(0)&&g.includes(1)?'Machines & cables':'Custom equipment');
}
function safe(x,c){
 if(!x||x.min>c.level||c.avoid.some(n=>x.avoid.includes(n)))return false;
 if(c.gym){
  if(x.station)return (c.stations||stationIds).includes(x.station);
  if(['p572','p338','p252','p806'].includes(x.id))return false;
  return !!x.photo&&'DB'.includes(x.gear)&&(c.extras||c.gear).includes(types[x.gear]);
 }
 return !!x.photo&&c.gear.includes(types[x.gear]);
}
function libraryFor(c,n=null){
 const selected=n===null?c.focus:[n];
 return (c.gym?allMoves:library).filter(x=>safe(x,c)&&selected.some(g=>pools[g].includes(x.fam)));
}
function moves(f,c){return byFamily[f].filter(x=>safe(x,c))}
function pick(f,c,recent,rotate=false,excluded=[]){
 let list=moves(f,c).filter(x=>!excluded.includes(x.id));
 if(c.gym)list.sort((a,b)=>stationIds.indexOf(a.station)-stationIds.indexOf(b.station));
 if(!rotate&&f==='row')list.sort((a,b)=>Number(a.id!=='mrow')-Number(b.id!=='mrow'));
 let machine=list.filter(x=>'MC'.includes(x.gear));
 if(machine.length&&!rotate)list=machine;
 if(rotate)list.sort((a,b)=>types[a.gear]-types[b.gear]);
 if(c.level===0&&f==='hold')list.sort((a,b)=>Number(a.id!=='dead')-Number(b.id!=='dead'));
 list.sort((a,b)=>(recent.indexOf(a.id)<0?-1:1000-recent.indexOf(a.id))-(recent.indexOf(b.id)<0?-1:1000-recent.indexOf(b.id)));
 if(c.gym&&!rotate)list.sort((a,b)=>Number(!!b.station)-Number(!!a.station));
 return list[0];
}
function dose(x,c){
 const l=c.level,g=c.goal,big=x.compound,starter=l===0;
 let reps=l<2?'8–10':'8–12',rest=big?120:90;
 if(g===3&&big&&l>=3){reps=l===4?'4–6':'5–8';rest=165}
 else if(g===3&&big){reps='8–10';rest=120}
 else if(g===4){reps=l<2?'10–12':'12–15';rest=big?90:60}
 else if(g===5||starter)reps='8–10';
 else if(!big)reps='10–12';
 if(x.id==='p572')reps='3–5';
 if(x.sided)reps=l<3?'5–6':'6–8';
 let hold=x.id==='plank'||x.id==='p367',seconds=hold?[10,15,20,30,40][l]:0;
 const work=hold?seconds+10:Math.ceil(Number(reps.split('–')[1])*4*(x.sided?2:1))+(x.sided?8:0);
 return {id:x.id,sets:1,reps:hold?seconds+' sec':reps+(x.sided?' / side':''),rest,work,hold,log:[],skip:false};
}
const setTime=t=>t.work*t.sets+t.rest*(t.sets-1)+60;
// One minute for each station setup. Rest after the last set too, before moving on.
const stationTime=t=>t.rest+60;
const workTime=items=>items.reduce((s,x,i)=>s+setTime(x)+(i+1<items.length?x.rest:0),0);
const est=p=>Math.ceil((p.warm+workTime(p.items))/60)+p.cardio;
function plan(c,history=[],rotate=false,excluded=[]){
 c=JSON.parse(JSON.stringify(c));
 const recent=history.slice(0,12).flatMap(h=>h.items.filter(i=>i.log.length).map(i=>i.id));
 const lastFamilies=recent.map(id=>exercises[id].fam);
 const requests=c.focus.map(n=>{
   let familiesForArea=pools[n].filter(f=>moves(f,c).some(x=>!excluded.includes(x.id)));
   // Keep the base compound lift first for large splits. Vary subsequent patterns by recent use.
   if(recent.length&&n!==0){
    let anchor=n>=7?familiesForArea.splice(0,1):[];
    if(n===9){
     const upper=familiesForArea.findIndex(f=>families[f][0]<4);
     if(upper>=0)anchor.push(familiesForArea.splice(upper,1)[0]);
    }
    const used=f=>lastFamilies.includes(f)?1000-lastFamilies.indexOf(f):0;
    familiesForArea.sort((a,b)=>used(a)-used(b));
    familiesForArea=anchor.concat(familiesForArea);
   }
   return familiesForArea;
 });
 if(c.focus.includes(9)){
  const list=requests[c.focus.indexOf(9)];
  const lower=list.find(f=>families[f][0]>=5),upper=list.find(f=>families[f][0]<4);
  if(upper&&lower)requests[c.focus.indexOf(9)]=[lower,upper,...list.filter(f=>f!==lower&&f!==upper)];
 }
 const q=[];
 for(let i=0;i<Math.max(0,...requests.map(a=>a.length));i++)for(const list of requests)if(list[i]&&!q.includes(list[i]))q.push(list[i]);
 let warm=360+(c.time>=20?120:60), room=c.time*60-warm;
 let items=[],max=levels[c.level][2],sets=levels[c.level][3];
 const reserve=Math.min(Math.floor(room*.32),[420,0,900,0,300,300][c.goal]);
 for(const f of q){
   if(items.length>=max)break;
   if(f==='iso'&&c.focus[0]!==0&&c.focus.length===1)continue;
   if(c.level===0&&c.time<30&&items.length>=3&&c.focus.length===1)break;
   const used=items.map(t=>exercises[t.id].station).filter(Boolean);
   const omit=c.gym?excluded.concat(used.filter(k=>k!=='pec').flatMap(k=>stations[k][2])):excluded;
   const candidate=pick(f,c,recent,rotate,omit);
   if(!candidate)continue;
   const t=dose(candidate,c);
   const base=workTime([...items,t]);
   if(base>room)continue;
   if(items.length>=Math.max(c.focus.length,2)&&base+reserve>room)continue;
   items.push(t);
 }
 // Grow the number of sets evenly without reducing rest or exceeding the limit.
 for(let k=2;k<=sets;k++)for(const t of items){
   if(t.sets===k-1&&workTime(items)+t.work+t.rest<=room-reserve)t.sets++;
 }
 const has=ns=>items.some(i=>ns.includes(exercises[i.id].group));
 const missing=c.focus.filter(n=>n===9?(!has([0,1,2,3])||!has([5,6])):!items.some(i=>pools[n].includes(exercises[i.id].fam)));
 const available=Math.max(0,Math.floor((room-workTime(items))/60));
 const cardio=c.avoid.length?0:Math.min(available,c.level===0?12:[22,12,30,12,25,20][c.goal]);
 return {c,warm,items,missing,cardio:cardio>=3?cardio:0};
}
function substitute(p,i,x){
 const t=dose(x,p.c);t.sets=p.items[i].sets;
 const items=p.items.slice();items[i]=t;
 const remaining=()=>p.c.time*60-p.warm-workTime(items);
 while(t.sets>1&&remaining()<0)t.sets--;
 if(remaining()<0)return null;
 const left=Math.min(p.cardio,Math.floor(remaining()/60));return {t,cardio:left<3?0:left};
}
if(typeof module!=='undefined')module.exports={stations,stationIds,allMoves,gymDefaults,library,libraryFor,exercises,defaults,plan,est,pools,timing,dose,setTime,moves,types,safe,substitute,areas,goals,levels,families,workTime};
