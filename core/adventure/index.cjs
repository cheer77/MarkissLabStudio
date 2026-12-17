module.exports={
 ...require('./animation/curve.cjs'),...require('./animation/body.cjs'),
 ...require('./movements/index.cjs'),...require('./combat/index.cjs'),
 ...require('./physics/surfaces.cjs'),...require('./weapons/index.cjs'),
 ...require('./effects/index.cjs'),...require('./camera/index.cjs'),...require('./audio/sfx.cjs'),
 styles:require('./presets/styles.cjs'),draw:require('./characters/draw.cjs'),paint:require('./characters/paint.cjs')
}
