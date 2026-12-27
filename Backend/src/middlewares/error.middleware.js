const multer = require("multer")
const { ZodError } = require("zod")

/** Any request that did not match a route. */
function notFound(req, res) {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
}

/**
 * Centralized error handler. Express 5 automatically forwards errors thrown inside
 * async controllers to this function, so controllers do not need try/catch blocks.
 * Every error response has the same shape: { message, errors? }
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    // Validation errors from zod (request body checks)
    if (err instanceof ZodError) {
        return res.status(400).json({
            message: err.errors[ 0 ]?.message || "Invalid input.",
            errors: err.errors.map(e => ({ field: e.path.join("."), message: e.message })),
        })
    }

    // File upload errors from multer
    if (err instanceof multer.MulterError) {
        const message = err.code === "LIMIT_FILE_SIZE" ? "File is too large. The maximum size is 5 MB." : err.message
        return res.status(400).json({ message })
    }

    // Mongoose: invalid ObjectId in the URL, schema validation, duplicate unique field
    if (err.name === "CastError") {
        return res.status(400).json({ message: "Invalid ID." })
    }
    if (err.name === "ValidationError") {
        return res.status(400).json({ message: Object.values(err.errors)[ 0 ]?.message || "Invalid data." })
    }
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || {})[ 0 ] || "field"
        return res.status(409).json({ message: `An account with this ${field} already exists.` })
    }

    // Our own AppError (or anything else with a status code)
    const status = err.statusCode || err.status || 500
    if (status >= 500) console.error(err)

    res.status(status).json({
        message: status >= 500 ? "Something went wrong on the server. Please try again." : err.message,
    })
}

module.exports = { notFound, errorHandler }
