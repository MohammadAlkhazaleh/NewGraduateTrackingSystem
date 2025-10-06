import { Sequelize } from "sequelize";
import dotenv from "dotenv";
dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME,   // اسم قاعدة البيانات
  process.env.DB_USER,   // المستخدم
  process.env.DB_PASSWORD, // كلمة المرور
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 1433,
    dialect: process.env.DB_DIALECT || "mssql",
    dialectOptions: {
      options: {
        encrypt: false, // إذا لم تستخدم TLS
      }
    },
    logging: console.log // لعرض كل الاستعلامات لتصحيح المشاكل
  }
);


export default sequelize;
