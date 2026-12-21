const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {

    try {

        const authorization = req.headers.authorization;

        if (!authorization?.startsWith("Bearer ")) {

            return res.status(401).json({
                message: "Authentication required"
            });
        }

        const token = authorization.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        const user = await User.findById(decoded.id);

        if (!user) {

            return res.status(401).json({
                message: "User not found"
            });
        }

        if (user.isBlocked) {

            return res.status(403).json({
                message: "Your account has been blocked"
            });
        }

        req.user = user;

        next();

    } catch (error) {

        res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

module.exports = authMiddleware;