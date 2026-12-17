// Lean, stance half-width, guard height, cadence, archetype.
const rows={
 Pip:[.16,55,77,1.14,'frontFlip flyingKick roll','stumble','handspring','overcommits'],
 Kit:[-.06,48,95,1,'parry legTrip counterThrow','dodge','getUp','short reach'],
 Acrobat:[.28,62,54,1.22,'cartwheel aerialTwist spinningKick','backFlip','rebound','landing'],
 Grappler:[.35,66,59,.86,'grab lift throw','lossOfBalance','recovery','distance'],
 Ninja:[.21,73,109,1.33,'dash spinningKick disarm','dive','roll','tight quarters'],
 Archer:[-.13,39,89,.94,'dodge longJump catchWeapon','knockback','suddenStop','close combat'],
 Spearman:[.08,69,67,.96,'dash jab block','trip','getUp','inside reach'],
 Heavy:[.32,80,48,.71,'stumble elbowStrike heavyHit','stunned','hardLanding','slow turn']
}
module.exports=Object.fromEntries(Object.entries(rows).map(([name,[lean,stance,guard,tempo,combo,reaction,recovery,weakness]])=>[name,{lean,stance,guard,tempo,combo:combo.split(' '),reaction,recovery,weakness}]))
