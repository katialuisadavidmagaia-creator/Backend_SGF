import express from 'express';
import cors    from 'cors';
import dotenv  from 'dotenv';
import { route } from './application/routes/api'
const app = express();
dotenv.config();

const corsOptions = {
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    origin: "*"
}

app.set("trust proxy", 1);
app.use(cors(corsOptions));
app.use(express.json());

app.use("/api", route)

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
    })
})


const PORT = process.env.PORT ?? "4000";
const server = app.listen(PORT, () => {
    console.log(`APP listening on port: ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
    console.log(`URL: http://localhost:${PORT}/`)
})

server.timeout = 120000;

export { app }
