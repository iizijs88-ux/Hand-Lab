importScripts('lib/data.js','lib/malice.js','lib/enigma.js','lib/catalogue.js','cards.js','lib/gear-catalogue.js','lib/arsenal.js','lib/equipment.js','lib/life.js','lib/general.js','lib/defend.js','analysis.js')
onmessage=({data:{key,arg}})=>{
  try{postMessage({key,result:evaluateHand(arg)})}
  catch {postMessage({key,result:{reason:'This position could not be evaluated safely.'}})}
}
