/**
 * An error with an HTTP status code. Throw it from any controller:
 *     throw new AppError("Resume not found.", 404)
 * The central error handler turns it into a JSON response.
 */
class AppError extends Error {
    constructor(message, statusCode = 400) {
        super(message)
        this.statusCode = statusCode
    }
}

module.exports = AppError
