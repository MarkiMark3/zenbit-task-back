import { Sequelize } from "sequelize";

export const client = new Sequelize(
  "postgresql://postgres:uBRdCotfVimnNEbKbeblpgfMTUICvUXO@caboose.proxy.rlwy.net:30203/railway",
  {
    dialect: "postgres",
    protocol: "postgres",
    logging: true,
  }
);

client
  .authenticate()
  .then(() => {
    console.log("🟢 PostgreSQL connected via Sequelize");
  })
  .catch((err) => {
    console.error("🔴 Connection error:", err.message);
  });
