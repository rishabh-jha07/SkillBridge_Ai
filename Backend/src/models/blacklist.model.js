const mongoose = require('mongoose')

/**
 * Tokens of users who logged out. A blacklisted token is rejected by the auth middleware
 * even though it has not expired yet. MongoDB deletes each entry automatically after
 * 1 day (the token lifetime), so this collection does not grow forever.
 */
const blacklistTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [ true, "token is required to be added in blacklist" ],
        index: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 60 * 60 * 24,
    }
})

const tokenBlacklistModel = mongoose.model("blacklistTokens", blacklistTokenSchema)


module.exports = tokenBlacklistModel
