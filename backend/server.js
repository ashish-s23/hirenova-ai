require("dotenv").config();

const app = require("./app");
const dbConnection = require("./config/db");

const PORT = process.env.PORT || 8000;

const startServer = async () => {

    try {

        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is required");
        }

        if (!process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 32) {

            throw new Error(
                "JWT_SECRET must contain at least 32 characters"
            );
        }

        await dbConnection();

        if (process.env.SEED_DEMO_JOBS === "true") {
            try {
                await require("./services/seedDemoJobs")();
            } catch (error) {
                console.error("Demo job seeding failed:", error.name);
            }
        }

        app.listen(PORT, "0.0.0.0", () => {

            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {

        console.error("Server startup failed");

        process.exit(1);
    }
};

startServer();