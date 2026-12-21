const mongoose = require("mongoose");

const dbConnection = async () => {

    await mongoose.connect(process.env.MONGO_URI, {

        maxPoolSize: 10,

        serverSelectionTimeoutMS: 10000
    });

    console.log("MongoDB connected successfully");
};

module.exports = dbConnection;