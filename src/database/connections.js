import sql from 'mssql';
const dbSettings = {
    user: 'bakinaru',
    password: '12345',
    port: 1433,
    server: 'localhost',
    database: 'iac_createdb2',
    options: {
        encrypt: false, // necesario si usas Azure o SSL
        trustServerCertificate: true, // útil para entornos locales
    },
};

export const getConnection = async () => {
    try {
        const pool = await sql.connect(dbSettings);
        console.log('Conectado a la base de datos');
        return pool;
    } catch (error) {
        console.error(error);
    }
};