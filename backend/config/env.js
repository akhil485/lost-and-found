import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend/.env regardless of whether the process is started from project root or backend/
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config();
