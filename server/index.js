import "./loadEnv.js";

import express from "express";
import cors from "cors";
import { requestLogger } from "./middleware/index.js";
import routes from "./routes/index.js";

console.log("SHIPROCKET_EMAIL:", process.env.SHIPROCKET_EMAIL);
console.log("SHIPROCKET_PASSWORD exists:", !!process.env.SHIPROCKET_PASSWORD);

const app = express();

const allowedOrigins = new Set([
  "https://eucrasia.in",
  "https://www.eucrasia.in",
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:3001"
]);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json());
app.use(requestLogger);

app.use(routes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Eucrasia production API server listening on port ${PORT}`);
});
