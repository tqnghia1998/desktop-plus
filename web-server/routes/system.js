const { requireAbsolutePath } = require('../src/validation')

function registerSystemRoutes(router) {
  router.get('/api/integrations', async (req, res, services) => {
    return router.sendJson(res, 200, await services.discoverIntegrations())
  })

  router.post('/api/integrations/launch', async (req, res, services) => {
    const body = await router.parseJsonBody(req)
    await services.launchIntegration({
      kind: body.kind === 'shell' ? 'shell' : 'editor',
      target: requireAbsolutePath(body.target, 'target'),
      name: typeof body.name === 'string' ? body.name : null,
      custom:
        body.custom && typeof body.custom === 'object'
          ? {
              path: requireAbsolutePath(
                body.custom.path,
                'custom integration path'
              ),
              arguments:
                typeof body.custom.arguments === 'string' ||
                Array.isArray(body.custom.arguments)
                  ? body.custom.arguments
                  : '%TARGET_PATH%',
            }
          : null,
    })
    return router.sendJson(res, 200, { ok: true })
  })
}

module.exports = {
  registerSystemRoutes,
}
