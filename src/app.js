import express from 'express';
import productRoutes from './routes/products.routes.js';
import userRoutes from './routes/users.routes.js';
import userCarrito from './routes/carrito.routes.js';
import dotenv from 'dotenv';
dotenv.config(); // 🔥 Cargar .env

const app = express();
app.use(express.json());

app.use(productRoutes);
app.use(userRoutes);
app.use(userCarrito);

export default app;