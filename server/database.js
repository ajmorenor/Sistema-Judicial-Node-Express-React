// backend/database.js
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

// Función para inicializar la base de datos y las tablas
const initializeDB = async () => {
    try {
        const dbPath = path.resolve(process.cwd(), 'database.db');
        const db = await open({
            filename: dbPath,
            driver: sqlite3.Database
        });

        // Habilitar claves foráneas
        await db.exec('PRAGMA foreign_keys = ON;');

        // Creación de la tabla Procesados
        await db.exec(`
            CREATE TABLE IF NOT EXISTS Procesados (
                id_procesado INTEGER PRIMARY KEY AUTOINCREMENT,
                expediente TEXT NOT NULL UNIQUE,
                nombre_completo TEXT NOT NULL,
                cedula_identidad TEXT NOT NULL,
                tribunal TEXT NOT NULL,
                proceso_alternativo TEXT NOT NULL,
                articulo_legal TEXT NOT NULL,
                fecha_constancia DATE NOT NULL,
                direccion TEXT,
                total_labores INTEGER
            );
        `);

        // Creación de la tabla Confirmaciones
        await db.exec(`
            CREATE TABLE IF NOT EXISTS Confirmaciones (
                id_confirmacion INTEGER PRIMARY KEY AUTOINCREMENT,
                cedula TEXT NOT NULL UNIQUE,
                nombre TEXT NOT NULL,
                telefono TEXT,
                institucion_pertenece TEXT NOT NULL
            );
        `);

        // Creación de la tabla LaboresComunitarias
        await db.exec(`
            CREATE TABLE IF NOT EXISTS LaboresComunitarias (
                id_labor INTEGER PRIMARY KEY AUTOINCREMENT,
                expediente_id TEXT NOT NULL,
                fecha_labor DATE NOT NULL,
                descripcion_labor TEXT NOT NULL,
                direccion TEXT NOT NULL,
                confirmacion_id INTEGER,
                observaciones TEXT,
                confirmada BOOLEAN DEFAULT FALSE,     -- ¡NUEVA COLUMNA!
                FOREIGN KEY (expediente_id) REFERENCES Procesados(expediente) ON DELETE CASCADE,
                FOREIGN KEY (confirmacion_id) REFERENCES Confirmaciones(id_confirmacion) ON DELETE SET NULL
            );
        `);

        // Creación de la tabla Firmantes
        await db.exec(`
            CREATE TABLE IF NOT EXISTS Firmantes (
                id_firmante INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre_firmante TEXT NOT NULL,
                cedula_firmante TEXT NOT NULL,
                cargo TEXT NOT NULL,
                oficina TEXT NOT NULL,
                rol TEXT NOT NULL
            );
        `);

        console.log("Base de datos y tablas creadas exitosamente.");
        return db;
    } catch (error) {
        console.error("Error al inicializar la base de datos:", error);
        throw error;
    }
};

export default initializeDB;
