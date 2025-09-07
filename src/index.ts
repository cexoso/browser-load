import Koa from 'koa'
import Router from 'koa-router'
const router = new Router()
router.get('')
const koa = new Koa()
koa.use(router.routes())
