import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;

// If DATABASE_URL is provided (e.g. Neon.tech cloud PostgreSQL), use connectionString with SSL enabled
const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false
      }
    }
  : {
      user: process.env.DB_USER || "akhil",
      host: process.env.DB_HOST || "localhost",
      database: process.env.DB_NAME || "lost_found",
      password: process.env.DB_PASSWORD || "postgres",
      port: Number(process.env.DB_PORT) || 5432,
    };

const pool = new Pool(poolConfig);

// Helper function to test database connection
export const connectDB = async () => {
  try {
    const res = await pool.query("SELECT NOW()");
    console.log(`✅ PostgreSQL Connected Successfully! Database: ${process.env.DB_NAME || 'lost_found'}`);
    console.log(`⏰ DB Server Time: ${res.rows[0].now}`);
  } catch (error) {
    console.error("❌ PostgreSQL Connection Failed:", error.message);
  }
};

export default pool;