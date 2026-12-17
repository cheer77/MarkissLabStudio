import {review} from '../../../../core/adventure/review.mjs'
import scene from './scene.cjs'
import path from 'node:path'
const file=f=>path.join(import.meta.dirname,f)
await review({id:'cat-mouse-v3',shots:scene.shots,source:file('scene.cjs'),inputs:['desktop.cjs','events.cjs'].map(file),take:process.argv[2]})
