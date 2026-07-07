"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const app_1 = __importDefault(require("./app"));
const prisma_1 = require("./generated/prisma");
const PORT = process.env.PORT || 5000;
exports.prisma = new prisma_1.PrismaClient();
async function startServer() {
    try {
        // Check DB connection
        await exports.prisma.$connect();
        console.log("Database connected successfully");
        app_1.default.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    }
    catch (error) {
        console.error("Error starting server:", error);
        process.exit(1);
    }
}
startServer();
