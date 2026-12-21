function registerRepositoryRoutes(router, options) {
  const {
    requireRepositoryInspectionPath,
    inspectRepository,
    trustRepository,
  } = options

  router.post('/api/repository/inspect', async (req, res) => {
    const body = await router.parseJsonBody(req)
    const repositoryPath = requireRepositoryInspectionPath(body.path)
    return router.sendJson(res, 200, await inspectRepository(repositoryPath))
  })

  router.post('/api/repository/trust', async (req, res) => {
    const body = await router.parseJsonBody(req)
    const repositoryPath = requireAbsolutePath(body.path)
    return router.sendJson(res, 200, await trustRepository(repositoryPath))
  })
}

module.exports = {
  registerRepositoryRoutes,
}
