const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({
    path: path.join(__dirname, "../.env")
});

const User = require("../models/User");

const createAdmin = async () => {

    try {

        const email = process.env.ADMIN_EMAIL
            ?.trim().toLowerCase();

        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password || password.length < 12) {
            throw new Error(
                "Admin email and password of at least 12 characters required"
            );
        }

        await mongoose.connect(process.env.MONGO_URI);

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            throw new Error("Email already registered");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await User.create({
            name: "HireNova Administrator",
            email,
            password: hashedPassword,
            role: "admin",
            isBlocked: false
        });

        console.log("Admin account created successfully");

    } catch (error) {

        console.error(error.message);
        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();
    }
};

createAdmin();