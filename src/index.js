import express from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import productsRoutes from './routes/products.routes.js';
import userRoutes from './routes/users.routes.js';
import useCarrito from './routes/carrito.routes.js';

const app = express();
app.use(express.json());

// --- Configuración de Swagger ---
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Api rest con Express y SQL Server',
      version: '1.0.0',
      description: 'Documentación de la API REST creada con Express y SQL Server',
    },
  },
  apis: ['./src/routes/*.js'], // ← ruta a tus archivos de rutas
};

const specs = swaggerJsdoc(options);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// --- Tus rutas ---
app.use('/api', productsRoutes);
app.use('/api', userRoutes);
app.use('/api', useCarrito);

// --- Servidor ---
app.listen(3000, () => console.log('Servidor corriendo en http://localhost:3000'));
