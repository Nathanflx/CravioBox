import express, { Application, Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./router/auth_route";
import userRoutes from "./router/user_route";
import panduanRoutes from "./router/panduan_route";
import kategoriRoutes from "./router/kategori_route";


dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req: Request, res: Response) => {
  res.json({
    status: true,
    message: "🎨 CravioBox API",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      user: "/api/user",
      panduan: "/api/panduan",
      karya: "/api/karya",
      tantangan: "/api/tantangan",
    }
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/panduan", panduanRoutes);
app.use("/api/kategori", kategoriRoutes);


app.use((req: Request, res: Response) => {
  res.status(404).json({
    status: false,
    message: `Endpoint ${req.method} ${req.path} tidak ditemukan`
  });
});

app.listen(PORT, () => {
  console.log(`[server]: Server is running at http://localhost:${PORT}`);
});