import Koa from 'koa'
import Router from 'koa-router'
import dedent from 'ts-dedent'
import { createReadStream } from 'fs'
import { join } from 'path'
const delay = (t: number) => new Promise((resolve) => setTimeout(resolve, t))

const router = new Router()
router.get('/:filename', (ctx) => {
  const htmlName = ctx.params.filename ?? 'index.html'
  ctx.res.setHeader('content-type', `text/html; charset=utf-8`)
  ctx.body = createReadStream(join(__dirname, `./templates/${htmlName}`))
})
router.get('/', (ctx) => {
  ctx.res.setHeader('content-type', `text/html; charset=utf-8`)
  ctx.body = createReadStream(join(__dirname, './templates/index.html'))
})

router.get('/css/:filename.css', async (ctx) => {
  const delayTime = Number(ctx.query.delay) || 0
  ctx.res.setHeader('content-type', `text/css; charset=utf-8`)
  function response() {
    ctx.body = dedent`
      body {
        color: red;
      }
    `
  }
  await delay(delayTime)
  response()
})

router.get('/script/:filename.js', async (ctx) => {
  const delayTime = Number(ctx.query.delay) || 0
  ctx.res.setHeader('content-type', `text/javascript; charset=utf-8`)
  function response() {
    ctx.body = dedent`console.log('script ${ctx.params['filename']} load');`
  }
  await delay(delayTime)
  response()
})

const koa = new Koa()
koa.use(router.routes())
koa.listen(9999)
