import fs from 'node:fs'
export const stages=['script','concept','board','animatic','blocking','artQC']
export function checkReview(review){
 for(const name of stages){
  const step=review?.[name]
  if(step?.status!=='approved'||!step.evidence?.trim()||!Array.isArray(step.issues)||step.issues.length)
    throw Error('Review pending: '+name)
 }
}
export function beforeFinal(dir){
 const file=dir+'/src/review.json'
 if(fs.existsSync(file))checkReview(JSON.parse(fs.readFileSync(file,'utf8')))
}
