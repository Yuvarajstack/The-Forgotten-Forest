// Rows are world coordinates, object type, mission, speaker, testimony, evidence, challenge.
export const chapters=[
{title:"The Unknown Entrance",place:"Alder Pass",sky:0x83acac, fog:.024, hour:17, homes:[[11,-38],[-34,-10]],path:[[0,51],[-4,35],[8,20],[12,12],[-9,-6],[11,-24],[11,-38]],steps:[
[-4,35,"pack","Recover the missing backpack","Eli","My pack. The zip is still warm. I lost this on the train two winters ago.","Canvas backpack"],
[12,12,"torch","Take the ranger’s flashlight","Eli","Fresh cells. Someone scratched my initials into the barrel.","Pulse flashlight"],
[-9,-6,"prints","Examine the footprints","Eli","A split in the left heel. Same as mine. They lead up to that cabin.","Boot print rubbing"],
[11,-38,"photo","Search the cabin for a photograph","Eli","That’s me, asleep on this floor. The date on the back is tomorrow.","Tomorrow’s photograph"]]},
{title:"The Whispering Trees",place:"Bellwater Gorge",sky:0x547986,fog:.032,hour:19,river:-16,bridge:15,homes:[[-34,20]],path:[[0,51],[-13,32],[17,24],[-10,6],[15,-6],[15,-32],[2,-46]],steps:[
[-13,32,"rune","Follow the low chime","Whisper","First light, Eli. Remember the sun.","Sun carving"],
[17,24,"rune","Trace the second whisper","Whisper","At noon, the crow flew across the river.","Crow carving"],
[-10,6,"rune","Find the last carved tree","Whisper","At night, the moon watched you drown. Come home, Eli.","Moon carving"],
[15,-6,"dial","Tune the bridge bells","Eli","It spoke my name in my brother’s voice. I never told anyone here about him.",null,["Ring the three bells","Play the day in the order you heard it. Sunrise, a bird in flight, nightfall.",["Moon","Sun","Crow"],"120"]],
[2,-46,"flag","Cross the gorge and reach the signal","Eli","No birds. Just speakers nailed to the trees. They run all the way to the village.","Copper wire"]]},
{title:"The Abandoned Village",place:"Morrow Settlement",sky:0x938577,fog:.026,hour:18,homes:[[-16,23],[16,25],[-29,-16],[21,-16],[0,-39],[37,5]],path:[[0,51],[-16,23],[-16,31],[16,33],[16,25],[1,0],[-16,31],[-16,23],[-16,31],[0,0],[21,-7],[21,-16]],steps:[
[-16,23,"book","Read the diary in the west house","Dr. Saye","Patient 4 heard his mother. Patient 7 saw the sea. Patient 2 came back without a face.","Saye’s diary · 4 7 2"],
[16,25,"card","Search the east house for a brass key","Eli","The key is marked CELLAR. What happened to the light across the street?","Brass key"],
[1,0,"flag","Inspect the sealed village well","Eli","Something under the boards is breathing. There’s a combination lock in the east lodge. The diary might have the code."],
[-16,23,"mirror","Return to the diary room","Eli","The beds are gone. A hospital ward, behind the same door. That mirror is showing the room as it was.","Ward bracelet"],
[21,-16,"hatch","Unlock the underground entrance","Dr. Saye","Keep the key. You’ll need it to get past the man in the mask.",null,["Cellar lock","Enter the three patient numbers in diary order.","0123456789".split(""),"472"]]]},
{title:"The Hunter",place:"Silent Cut",sky:0x344b59,fog:.034,hour:23,homes:[[-12,27],[26,-28],[-28,-40]],hunters:[[13,19,"Hunter"]],path:[[0,51],[-12,34],[-12,27],[-12,34],[-27,4],[6,-9],[26,-18],[26,-28]],steps:[
[-12,27,"flag","Take cover in the watchman’s hut","June","Keep your light low and crouch. He hears you run. His old blind is out west.","June’s radio"],
[-27,4,"badge","Identify the hunter at his blind","Hunter","A ranger once. Now they only let me keep what I can catch. You can have your watch back, Eli.","Ranger Cole’s badge"],
[6,-9,"watch","Recover your engraved watch","Eli","Dad’s inscription. Cole wore it the last time I saw him, at his own funeral.","Family watch"],
[26,-28,"hatch","Lose the hunter and enter the refuge","June","Get down the stairs. I’ll lead him up the ridge. Tell Mara I kept my promise."]]},
{title:"The Underground Secret",place:"Station K • Containment",sky:0x172933,fog:.042,hour:1,under:true,lab:true,homes:[[22,-38]],path:[[0,51],[-19,34],[-19,17],[20,17],[20,6],[0,-9],[-23,-9],[-23,-23],[22,-23],[22,-38]],steps:[
[-19,34,"switch","Restore the generator","Dr. Saye","Listen to the hum. That’s a thousand brains trying to remember one summer.",null,["Power distributor","Connect all three relays. Each switch also flips its immediate neighbours.",["A","B","C"],"lights"]],
[20,6,"card","Collect the blue access card","Eli","Field team access. There’s dried sap in the magnetic strip.","Blue card"],
[-23,-9,"card","Collect the red access card","Eli","Red for containment. My face is on both of these.","Red card"],
[-23,-23,"dial","Override the specimen lock","Dr. Saye","The archive door is opening. If you see roots, don’t touch them.",null,["Splice the sample","Pair each base in A C G T with its complement. A pairs with T, C with G.",["A","C","G","T"],"3210"]],
[22,-38,"book","Read the sealed research file","Dr. Saye","Project Canopy, trial ten. We trained a living forest to rebuild human memories. Then it started collecting its own.","Canopy dossier"]]},
{title:"The Flooded Forest",place:"Intake Basin",sky:0x65888b,fog:.03,hour:6,river:5,bridge:-10,flood:true,homes:[[25,-36],[-27,40]],path:[[0,51],[-10,32],[19,32],[19,-20],[-10,-24],[25,-24],[25,-36]],steps:[
[-10,32,"flag","Check the washed-out bridge","June","The far span is gone. Reach the east bank and shut the turbines down. Then swim."],
[19,32,"switch","Stop the intake turbines","Eli","The current is slowing. There’s a ladder on the far bank. I can see a light behind it.",null,["Intake valve","Close the smallest pipe first. Read each diameter.",["30 mm","8 mm","12 mm","4 mm"],"3120"]],
[19,-19,"ladder","Swim across and climb the service ladder","Mara","Over here! Under the walkway! I can’t feel my hands."],
[-10,-24,"Mara","Free the missing explorer","Mara","You came back. You pulled me out yesterday, too. This time buckle the harness before we go down.","Mara’s harness"],
[25,-36,"hatch","Escape through the pump chamber","Mara","Every time we escape this place, we wake up somewhere worse. Find the real objects. The copies cast a red light."]]},
{title:"The Nightmare",place:"Echo Field",sky:0x756478,fog:.069,hour:3,homes:[[-18,25],[21,-6],[-18,-37]],hunters:[[25,20,"Echo"]],path:[[0,51],[-18,34],[-18,25],[-18,34],[6,14],[21,3],[21,-6],[21,3],[-18,-27],[-18,-37]],steps:[
[-18,25,"photo","Find the real photograph","Eli","The same cabin, but the floor is on the ceiling. The real photograph shows one eye.","Eye print"],
[6,14,"watch","Recover the ticking watch","Hunter","Two hands. One counts what you lose. The other counts what you take.","Two hands"],
[21,-6,"mirror","Separate the true reflection from the copies","Eli","Three trees in the mirror, none behind me. Something is moving between them.","Three trees"],
[-18,-37,"dial","Break the repeating dream","Mara","You remembered the order. Go through while the house is still solid.",null,["Reflection","One eye, two hands, three trees. The mirror reads the memory backwards.",["Hands","Trees","Eye"],"102"]]]},
{title:"The Betrayal",place:"Pilgrim’s Weir",sky:0x97aba2,fog:.024,hour:9,homes:[[-26,7],[27,-13]],hunters:[[-30,-21,"Hunter"]],path:[[0,51],[5,39],[-26,15],[-26,7],[-26,15],[22,18],[27,-4],[27,-13],[27,-4],[-10,-17],[0,-33],[0,-46]],steps:[
[5,39,"Voss","Meet the station guide","Voss","I’m Arden. I built this gate. Bring me the three coils and I’ll hold the second contact."],
[-26,7,"cell","Collect the amber coil","Voss","Amber stores sound. I can still hear your first words.","Amber coil"],
[27,-13,"cell","Collect the blue coil","Voss","Blue holds pictures. I chose that photograph for you.","Blue coil"],
[-10,-17,"cell","Collect the white coil","Voss","White holds the parts of yourself you were willing to trade.","White coil"],
[0,-33,"switch","Power the gate with Arden","Voss","Keep your hand there. Yes. I can feel the lock inside your head releasing.",null,["Twin contact gate","Arden holds the return line. Light every circuit. Switches flip adjacent circuits as well.",["I","II","III","IV"],"lights"]],
[0,-46,"badge","Read the gatekeeper’s credentials","Voss","Director Arden Voss. I sent the voices. I put Cole in your path. You’re the only key the forest still accepts.","Director’s seal"]]},
{title:"The Heart of the Forest",place:"Root Cathedral",sky:0x12383b,fog:.037,hour:0,under:true,hunters:[[11,13,"Echo"],[-8,-27,"Guardian"]],path:[[0,51],[-12,32],[23,14],[-23,-6],[0,-23],[15,-45]],steps:[
[-12,32,"rune","Enter the cathedral and wake the first root","Mara","Water fed the roots. The roots fed the tree. Its fruit fed the birds.","Root inscription"],
[23,14,"book","Identify the creatures in the growth pods","Dr. Saye","The lost explorers are still here. Each creature is a body grown around what somebody left behind.","Explorer manifest"],
[-23,-6,"dial","Solve the ancient food chain","Guardian","We were travellers. We took shelter here. Then we became the shelter.",null,["The first harvest","Start with rain. Follow what it feeds until something can fly.",["Bird","Fruit","Root","Tree","Rain"],"42310"]],
[0,-23,"switch","Sever the guardian’s tether","Guardian","Leave us the names. Leave us something to remember them by."],
[15,-45,"hatch","Evade the guardian and reach the lift","Eli","The roots run up the lift shaft. There’s a heartbeat in every cable.","Living fibre"]]},
{title:"The Final Truth",place:"Canopy • Core Zero",sky:0x492524,fog:.028,hour:5,lab:true,under:true,homes:[[0,-43]],hunters:[[-10,-10,"Guardian"],[25,18,"Hunter"]],path:[[0,51],[14,41],[23,23],[30,12],[22,2],[12,-9],[-15,-9],[-28,-3],[-9,-20],[12,-24],[0,-25],[0,-43]],steps:[
[14,41,"book","Read the central facility log","Dr. Saye","Eli, you volunteered to find your brother. Your body never left this chair. The guardian is what’s left of his memory.","Intake consent"],
[30,12,"switch","Shut down the eastern amplifier","Voss","Every voice will go silent. Including his. Are you willing to live with that?"],
[-28,-3,"switch","Cut the western nerve relay","Guardian","I remember the train. I remember carrying your pack. Please don’t make me forget."],
[12,-24,"core","Stun the guardian with a pulse and seal the core","Guardian","Go now, little brother. This is the last door I can hold for you.","Core key"],
[0,-43,"console","Decide the fate of Project Canopy","Eli","One switch sends the archive outside. One keeps him alive. A third socket opens the observation room."]]}
]
export const endings=[
["Good ending","The Witness","Morning. Rain on real glass. You walk out carrying a drive with every missing name. By noon, the first families arrive at the gate. On the radio a man reads your brother’s name correctly."],
["Dark ending","The Watchman","You hold the circuit closed until you can hear him breathing. When you open your eyes you are wearing Cole’s mask. A stranger comes up the trail. You know exactly where to leave his watch."],
["Secret ending","The Control Group","Behind the observation glass sit ten versions of you. In the eleventh chair a technician removes your electrodes. The whole expedition was a test of whether grief can be copied. You slip the experiment log into your pocket before she notices."]]
export const dossiers={
Eli:"Eli Ward • Surveyor. Looking for a brother the rescue team never found.",
June:"June Pike • A survivor on the ranger frequency. She trades safe routes for news of Mara.",
Hunter:"Cole Ward • A dead ranger stalking his old patrol, collecting fragments of his family.",
Mara:"Mara Lin • A diver retracing the same rescue. She needs someone else to remember it.",
"Dr. Saye":"Dr. Inez Saye • Canopy’s biologist. She hid a record of each human trial.",
Voss:"Arden Voss • The architect of the gate. His directions always lead deeper.",
Guardian:"The Guardian • A living archive, bound to the voice of Eli’s brother.",
Whisper:"The relay • A borrowed voice playing through the canopy."}
