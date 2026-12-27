const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")
const { getToken } = require("../middlewares/auth.middleware")
const AppError = require("../utils/AppError")

const ONE_DAY_MS = 24 * 60 * 60 * 1000

// httpOnly: JavaScript in the browser cannot read the token (protects against XSS).
const cookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_DAY_MS,
}

function signToken(user) {
    return jwt.sign(
        { id: user._id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )
}

const publicUser = (user) => ({
    id: user._id,
    username: user.username,
    email: user.email,
    createdAt: user.createdAt,
})

/**
 * @name registerUserController
 * @description register a new user, expects username, email and password in the request body
 * (validated by registerSchema before reaching here)
 * @access Public
 */
async function registerUserController(req, res) {

    const { username, email, password } = req.body

    const isUserAlreadyExists = await userModel.findOne({
        $or: [ { username }, { email } ]
    })

    if (isUserAlreadyExists) {
        throw new AppError(
            isUserAlreadyExists.email === email ? "An account with this email already exists." : "This username is already taken.",
            409
        )
    }

    const hash = await bcrypt.hash(password, 10)

    const user = await userModel.create({
        username,
        email,
        password: hash
    })

    const token = signToken(user)
    res.cookie("token", token, cookieOptions)

    res.status(201).json({
        message: "Account created successfully.",
        user: publicUser(user),
    })

}


/**
 * @name loginUserController
 * @description login a user, expects email and password in the request body
 * @access Public
 */
async function loginUserController(req, res) {

    const { email, password } = req.body

    const user = await userModel.findOne({ email }).select("+password")

    // Same message for both cases, so attackers cannot find out which emails are registered.
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new AppError("Invalid email or password.", 401)
    }

    const token = signToken(user)
    res.cookie("token", token, cookieOptions)

    res.status(200).json({
        message: "Logged in successfully.",
        user: publicUser(user),
    })
}


/**
 * @name logoutUserController
 * @description clear token from user cookie and add the token in blacklist
 * @access public
 */
async function logoutUserController(req, res) {
    const token = getToken(req)

    if (token) {
        await tokenBlacklistModel.create({ token })
    }

    res.clearCookie("token", { ...cookieOptions, maxAge: undefined })

    res.status(200).json({
        message: "Logged out successfully."
    })
}

/**
 * @name getMeController
 * @description get the current logged in user details.
 * @access private
 */
async function getMeController(req, res) {

    const user = await userModel.findById(req.user.id)

    if (!user) {
        throw new AppError("User no longer exists.", 404)
    }

    res.status(200).json({
        message: "User details fetched successfully",
        user: publicUser(user)
    })

}



module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}
