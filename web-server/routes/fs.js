const fs = require('fs')
const { requireAbsolutePath } = require('../src/validation')

function registerFsRoutes(router, options) {
  const { MAX_RESPONSE_BYTES } = options

  router.post('/api/fs/read-file', async (req, res) => {
    const body = await router.parseJsonBody(req)
    const filePath = requireAbsolutePath(body.path)
    if (body.encoding !== undefined && body.encoding !== 'utf8') {
      return router.sendJson(res, 400, {
        error: 'Only utf8 encoding is supported',
      })
    }
    let stats
    let data
    try {
      stats = await fs.promises.stat(filePath)
      data = await fs.promises.readFile(
        filePath,
        body.encoding ? { encoding: body.encoding } : undefined
      )
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw Object.assign(new Error('File not found'), { statusCode: 404 })
      }
      throw error
    }
    if (stats.size > MAX_RESPONSE_BYTES) {
      throw Object.assign(new Error('File is too large'), { statusCode: 413 })
    }
    return router.sendJson(
      res,
      200,
      body.encoding
        ? { content: data }
        : { content: data.toString('base64'), isBase64: true }
    )
  })

  router.post('/api/fs/stat', async (req, res) => {
    const body = await router.parseJsonBody(req)
    const stats = await fs.promises.stat(requireAbsolutePath(body.path))
    return router.sendJson(res, 200, {
      isFile: stats.isFile(),
      isDirectory: stats.isDirectory(),
      size: stats.size,
      mtimeMs: stats.mtimeMs,
      birthtimeMs: stats.birthtimeMs,
    })
  })
}

module.exports = {
  registerFsRoutes,
}
