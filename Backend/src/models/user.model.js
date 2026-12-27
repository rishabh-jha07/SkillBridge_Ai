const mongoose = require("mongoose")


const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: true,
        required: [ true, "Username is required" ],
        trim: true,
        minlength: 3,
        maxlength: 30,
    },

    email: {
        type: String,
        unique: true,
        required: [ true, "Email is required" ],
        trim: true,
        lowercase: true,
    },

    // bcrypt hash, never the plain password. `select: false` keeps it out of normal queries.
    password: {
        type: String,
        required: true,
        select: false,
    }
}, {
    timestamps: true
})

const userModel = mongoose.model("users", userSchema)

module.exports = userModel
