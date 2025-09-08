import Koa from 'koa'
import Router from 'koa-router'
import dedent from 'ts-dedent'
import { createReadStream } from 'fs'
import { join } from 'path'
import { delay } from './delay'
import { LinkPreload } from './link-preload'

const router = new Router()
router.get('/multichunk-html', async (ctx) => {
  ctx.res.statusCode = 200
  ctx.res.setHeader('content-type', `text/html; charset=utf-8`)
  ctx.respond = false
  console.log('立即回传 html 的前半部分')
  ctx.res.write(
    dedent`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <script defer src="/script/1.js?delay=200"></script>
    `
  )
  console.log('开始延时两秒')
  await delay(2000)
  console.log('回传 html 的后半部分')
  ctx.res.end(
    dedent`
        </head>
        <body>
          hello
        </body>
      </html>
    `
  )
})
router.get('/favicon.ico', (ctx) => {
  ctx.status = 404
})
router.get('/preload', LinkPreload)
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
