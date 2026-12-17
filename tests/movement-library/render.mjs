import {review} from '../../core/adventure/review.mjs'
import path from 'node:path'
import scene from './preview.cjs'
await review({id:'movement-library',source:path.join(import.meta.dirname,'preview.cjs'),shots:scene.shots,width:1280,fps:30,take:process.argv[2]})
