import { Middleware } from 'koa'
import { delay } from './delay'

export const LinkPreload: Middleware = async (ctx) => {
  ctx.respond = false
  const { res } = ctx
  res.writeHead(200)
  const write = res.write.bind(res)
  write(`<!DOCTYPE html>`)
  write(`<html lang="en">`)
  write(`<head>`)

  console.log('预加载 script 1.js ')
  write(`<link rel="preload" href="/script/1.js?delay=2000" as="script" />`)
  write(`</head>`)
  write(`<body>`)
  console.log('假装进行服务器端渲染、拉取数据等耗时操作')
  await delay(2500)
  const initData = {
    data: 'fetch remote data from server or database',
  }
  write(`initData from server, ${JSON.stringify(initData)}`)
  write(`</body>`)
  console.log('返回需要加载的静态资源')
  write(`<script src="/script/1.js?delay=2000"></script>`)
  res.end(`</html>`)
}
