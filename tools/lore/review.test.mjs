import test from 'node:test'
import assert from 'node:assert/strict'
import {checkReview,stages} from './review.mjs'
test('final requires sequential evidence, approval and no open issues',()=>{
 const review={}
 for(const key of stages){
 assert.throws(()=>checkReview(review),new RegExp(key))
 review[key]={status:'approved',evidence:'sheet',issues:[]}
 }
 checkReview(review)
 review.board.issues.push('drifting anchor')
 assert.throws(()=>checkReview(review),/board/)
})
