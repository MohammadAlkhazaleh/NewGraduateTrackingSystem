import express from "express";                  
import dotenv from "dotenv";   
dotenv.config();         
import sequelize from "./db.js";              
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import {  authenticateToken, authorizeRoles } from "./middleware/auth.js";
import authRoutes from "./routes/Auth.routes.js";
import userRoutes from "./routes/User.routes.js";
import adminRoutes from "./routes/Admin.routes.js";
import graduateRoutes from "./routes/Graduate.routes.js";
import jobRoutes from "./routes/Job.routes.js";
import countRoutes from "./routes/Counts.routes.js";
import { loginLimiter } from "./middleware/attacks.js";
import askAI from "./routes/AI.routes.js";
import EmpInfoRoutes from "./routes/EmploymentInfo.routes.js";
import { exportGraduates } from './services/exportService.js';
const app = express();
const port = 3000;
app.use(helmet());

app.set("trust proxy", true);
//app.use(rateLimit({ windowMs: 15*60*1000, max: 100 }));
// app.use(
//   cors({
//     origin: function (origin, callback) {
//        const allowedOrigins = "*";/*[
// //   // "http://localhost:5173", // frontend الحقيقي
// //   // "http://localhost:5174", // احتياطي لو كنت تشغل بورت ثاني
// // ];*/
//       if (!origin || allowedOrigins.includes(origin)) {
//         callback(null, true);
//       } else {
//         callback(new Error("Not allowed by CORS"));
//       }
//     },
//     credentials: true, // لو عندك cookies أو authorization headers
//     methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"], // 👈 هون السماح بالـ methods
//   })
// );

// app.use(
//   cors({
//     origin: "*",
//   })
// );
app.use(cors({ origin: "*" }));
app.use(express.json());

app.use("/auth", authRoutes);

app.use("/users", userRoutes);

app.use("/graduates",graduateRoutes);

app.use("/jobs",jobRoutes);

app.use("/counts",countRoutes);

app.use("/admin",adminRoutes);

app.use("/ask",askAI);

app.use("/employmentInfo", EmpInfoRoutes);
app.get('/export', async (req, res) => {
  console.log('Export is running');

  try {
    
    const filters = {
      year: req.query.year,
      limit: req.query.limit,
      region: req.query.region,
      status: req.query.status,
      batchNumber : req.query.batchNumber,
      major : req.query.major,
      institute : req.query.institute
    };

    console.log('Applied filters:', filters);

  
    await exportGraduates(filters, res);
  } catch (err) {
    console.error('❌ Error during export:', err);
    res.status(500).send('❌ حدث خطأ أثناء التصدير');
  }
});


app.get("/profile", authenticateToken, (req, res) => {
  
  res.json({ message: "Welcome to your profile!", user: req.user });
});

(async () => {
  try {
    await sequelize.authenticate(); 
    console.log("✅ Database connected...");

    await sequelize.sync({ alter : true }); 
    console.log("✅ All models synchronized");

    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (err) {
    console.error("❌ Unable to connect to the database:", err);
  }
})();
