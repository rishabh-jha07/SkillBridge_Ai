const multer = require("multer")
const AppError = require("../utils/AppError")

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB

/**
 * Resume uploads are kept in memory (never written to disk): we only need the text.
 * Only PDF files are accepted.
 */
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1,
    },
    fileFilter: (req, file, cb) => {
        const isPdf = file.mimetype === "application/pdf" || file.originalname.toLowerCase().endsWith(".pdf")
        if (!isPdf) return cb(new AppError("Only PDF files are supported.", 400))
        cb(null, true)
    }
})


module.exports = upload
module.exports.MAX_FILE_SIZE = MAX_FILE_SIZE
