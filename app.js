import dotenv from "dotenv";
dotenv.config();

import express from "express";
import http from "http";
import cors from "cors";
// import cookieParser from 'cookie-parser';
import fileUpload from "express-fileupload";

import authRoutes from "./routes/auth.route.js";
import profileRoute from "./routes/profile.route.js";
import userRoute from "./routes/user.route.js";
import skillRoute from "./routes/skill.route.js";
import categoryRoute from "./routes/category.route.js";
import notiRoute from "./routes/notification.route.js";
import jobRoute from "./routes/job.route.js";
import serviceRoute from "./routes/services.route.js";
import reviewRoute from "./routes/review.route.js";
import summaryRoute from "./routes/summary.route.js";


const app = express();
const server = http.createServer(app);

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));
// app.use(cookieParser());
app.use(fileUpload());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use("/api/uploads",express.static("public/uploads"));

//api
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoute);
app.use("/api/user", userRoute);
app.use("/api/skill", skillRoute);
app.use("/api/category", categoryRoute);
app.use("/api/job", jobRoute);
app.use("/api/service", serviceRoute);
app.use("/api/notification", notiRoute);
app.use("/api/review", reviewRoute);
app.use("/api/summary", summaryRoute);

const PORT = process.env.PORT || 3000;


// app.use((req, res) => {
//   res.status(404).render("pages/static/404", {title: "404"})
// });
// app.get("/", (req, res) => {
//   res.send("API is running...");
// });

// server.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`);
// });
app.get("/", (req, res) => {
  res.send("API is running test CI/CD 1 ");
});
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

