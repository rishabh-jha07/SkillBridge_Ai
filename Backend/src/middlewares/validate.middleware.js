/**
 * Validate req.body with a zod schema. On success, req.body is replaced with the
 * cleaned (trimmed) data. On failure, the ZodError goes to the error handler (400).
 */
const validateBody = (schema) => (req, res, next) => {
    req.body = schema.parse(req.body || {})
    next()
}

module.exports = { validateBody }
