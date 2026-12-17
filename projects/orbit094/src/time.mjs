import {stage} from '../../../tools/lore/time-cels.mjs'
stage('projects/orbit094',process.argv[2]||'pass5',[
 '12/breath q0 q1 | 12 q2 q3 | 16/breath q2 q1 q0',
 '8 a0 | 9/blink a1 a2 a3 a4 | 15/coast a5 a6 a5',
 '7 h0 h1 | 19/reach h2 h3 h4 h5 q5 h6 q6 | 8 h7',
 '6 a5 a4 | 7/blink a2 a3 a2 | 7 a4 a5',
 '13/reach n0 n1 n2 n3 n4 n5 n6 | 12 n7 k1 k2 k4 k6 | 7/recoil k7 k8 k9 k10',
 '12/recoil b1 b2 b3 b4 b5 | 12/coast b6 b7 b8 b9 b10 | 8 b11',
 '10 s3 s4 | 17/reach s5 s6 s7 s8 s9 | 7 s10 | 13/blink s11 s10 s9',
 '18/release t1 t2 t3 t4 t5 t6 t7 | 23/coast t8 t9 t10 t11 | 22/breath t10 t9 t10 t11'
], 'edit093.json')
