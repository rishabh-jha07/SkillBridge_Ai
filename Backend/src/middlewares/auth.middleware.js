const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")

/** Read the JWT from the httpOnly cookie, or from an "Authorization: Bearer <token>" header. */
function getToken(req) {
    if (req.cookies?.token) return req.cookies.token
    const header = req.headers.authorization || ""
    return header.startsWith("Bearer ") ? header.slice(7) : null
}

/**
 * Protects private routes. On success, req.user = { id, username }.
 */
async function authUser(req, res, next) {

    const token = getToken(req)

    if (!token) {
        return res.status(401).json({
            message: "Please log in to continue."
        })
    }

    const isTokenBlacklisted = await tokenBlacklistModel.findOne({ token })

    if (isTokenBlacklisted) {
        return res.status(401).json({
            message: "Your session has ended. Please log in again."
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        req.user = decoded

        next()

    } catch (err) {

        return res.status(401).json({
            message: "Your session has expired. Please log in again."
        })
    }

}


module.exports = { authUser, getToken }
