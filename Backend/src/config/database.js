const mongoose = require("mongoose")

/**
 * Connect to MongoDB. The server only starts listening after this succeeds,
 * so API requests never hang waiting for a database that is not there.
 */
async function connectToDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI)
        console.log("Connected to MongoDB")
    }
    catch (err) {
        console.error("Could not connect to MongoDB:", err.message)
        console.error("Check MONGO_URI in Backend/.env and, for Atlas, that your IP address is allowed under Network Access.")
        process.exit(1)
    }
}

module.exports = connectToDB
