// backend/server.js
import express from 'express';
import initializeDB from './database.js';
import cors from 'cors';

const app = express();
const PORT = 5000;

app.use(express.json());
app.use(cors());

let db;

initializeDB().then(database => {
    db = database;

    // --- Rutas para PROCESADOS ---
    // Agregar nuevo procesado
    app.post('/api/procesados', async (req, res) => {
        const { expediente, nombre_completo, cedula_identidad, tribunal, proceso_alternativo, articulo_legal, fecha_constancia, direccion, total_labores } = req.body;
        try {
            // Validar que el expediente no esté duplicado
            const existingProcesado = await db.get(`SELECT expediente FROM Procesados WHERE expediente = ?`, [expediente]);
            if (existingProcesado) {
                return res.status(409).json({ error: "El expediente ya existe. Debe ser único." });
            }

            const result = await db.run(
                `INSERT INTO Procesados (expediente, nombre_completo, cedula_identidad, tribunal, proceso_alternativo, articulo_legal, fecha_constancia, direccion, total_labores) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [expediente, nombre_completo, cedula_identidad, tribunal, proceso_alternativo, articulo_legal, fecha_constancia, direccion, total_labores]
            );
            res.status(201).json({ message: "Procesado agregado con éxito", id: result.lastID });
        } catch (error) {
            console.error("Error al agregar procesado:", error);
            res.status(500).json({ error: error.message });
        }
    });

    // Obtener todos los procesados
    app.get('/api/procesados', async (req, res) => {
        try {
            const procesados = await db.all('SELECT * FROM Procesados ORDER BY nombre_completo ASC'); // Ordenar por nombre
            res.status(200).json(procesados);
        } catch (error) {
            console.error("Error al obtener procesados:", error);
            res.status(500).json({ error: error.message });
        }
    });

    // Obtener un solo procesado por ID (id_procesado)
    app.get('/api/procesados/:id', async (req, res) => {
        const { id } = req.params;
        try {
            const procesado = await db.get('SELECT * FROM Procesados WHERE id_procesado = ?', [id]);
            if (!procesado) {
                return res.status(404).json({ message: 'Procesado no encontrado.' });
            }
            res.status(200).json(procesado);
        } catch (error) {
            console.error(`Error al obtener procesado con ID ${id}:`, error);
            res.status(500).json({ error: error.message });
        }
    });

    // Actualizar un procesado por ID (id_procesado)
    app.put('/api/procesados/:id', async (req, res) => {
        const { id } = req.params;
        const { expediente, nombre_completo, cedula_identidad, tribunal, proceso_alternativo, articulo_legal, fecha_constancia, direccion, total_labores } = req.body;
        try {
            // Opcional: Validar unicidad del expediente si cambia y no es el mismo que el original
            const existingProcesado = await db.get(`SELECT id_procesado FROM Procesados WHERE expediente = ? AND id_procesado != ?`, [expediente, id]);
            if (existingProcingProcesado) {
                return res.status(409).json({ error: "El expediente ya existe para otro procesado." });
            }

            const result = await db.run(
                `UPDATE Procesados SET
                    expediente = ?,
                    nombre_completo = ?,
                    cedula_identidad = ?,
                    tribunal = ?,
                    proceso_alternativo = ?,
                    articulo_legal = ?,
                    fecha_constancia = ?,
                    direccion = ?,
                    total_labores = ?
                 WHERE id_procesado = ?`,
                [expediente, nombre_completo, cedula_identidad, tribunal, proceso_alternativo, articulo_legal, fecha_constancia, direccion, total_labores, id]
            );
            if (result.changes === 0) {
                return res.status(404).json({ message: 'Procesado no encontrado o no hubo cambios.' });
            }
            res.status(200).json({ message: 'Procesado actualizado con éxito.' });
        } catch (error) {
            console.error(`Error al actualizar procesado con ID ${id}:`, error);
            res.status(500).json({ error: error.message });
        }
    });

    // Eliminar un procesado por ID (id_procesado)
    app.delete('/api/procesados/:id', async (req, res) => {
        const { id } = req.params;
        try {
            const result = await db.run(`DELETE FROM Procesados WHERE id_procesado = ?`, [id]);
            if (result.changes === 0) {
                return res.status(404).json({ message: 'Procesado no encontrado.' });
            }
            res.status(200).json({ message: 'Procesado eliminado con éxito.' });
        } catch (error) {
            console.error(`Error al eliminar procesado con ID ${id}:`, error);
            res.status(500).json({ error: error.message });
        }
    });

    // NUEVO ENDPOINT: Obtener ex-procesados (labores completadas y confirmadas)
    app.get('/api/ex-procesados', async (req, res) => {
        try {
            const exProcesados = await db.all(
                `SELECT
                    P.id_procesado,
                    P.expediente,
                    P.nombre_completo,
                    P.cedula_identidad,
                    P.tribunal,
                    P.proceso_alternativo,
                    P.articulo_legal,
                    P.fecha_constancia,
                    P.direccion,
                    P.total_labores
                FROM
                    Procesados P
                LEFT JOIN
                    LaboresComunitarias LC ON P.expediente = LC.expediente_id AND LC.confirmada = TRUE
                GROUP BY
                    P.id_procesado
                HAVING
                    COUNT(LC.id_labor) = P.total_labores OR P.total_labores = 0
                ORDER BY P.nombre_completo ASC;
                `
            );
            res.status(200).json(exProcesados);
        } catch (error) {
            console.error("Error al obtener ex-procesados:", error);
            res.status(500).json({ error: error.message });
        }
    });


    // --- Rutas para LABORES COMUNITARIAS ---
    app.get('/api/procesados/:expediente/labores', async (req, res) => {
        const { expediente } = req.params;
        try {
            const labores = await db.all(
                `SELECT
                    lc.*,
                    c.nombre AS confirmador_nombre,
                    c.telefono AS confirmador_telefono
                 FROM LaboresComunitarias lc
                 LEFT JOIN Confirmaciones c ON lc.confirmacion_id = c.id_confirmacion
                 WHERE lc.expediente_id = ?`,
                [expediente]
            );
            res.status(200).json(labores);
        } catch (error) {
            console.error(`Error al obtener labores para expediente ${expediente}:`, error);
            res.status(500).json({ error: error.message });
        }
    });

    // Endpoint: Conteo de labores para un procesado específico
    app.get('/api/procesados/:expediente/labores/count', async (req, res) => {
        const { expediente } = req.params;
        try {
            const result = await db.get(
                `SELECT COUNT(id_labor) AS count FROM LaboresComunitarias WHERE expediente_id = ?`,
                [expediente]
            );
            res.status(200).json({ count: result.count });
        } catch (error) {
            console.error(`Error al obtener el conteo de labores para expediente ${expediente}:`, error);
            res.status(500).json({ error: error.message });
        }
    });


    // Agregar nueva labor comunitaria
    app.post('/api/labores', async (req, res) => {
        const { expediente_id, fecha_labor, descripcion_labor, direccion, confirmacion_id, observaciones } = req.body;
        try {
            const result = await db.run(
                `INSERT INTO LaboresComunitarias (expediente_id, fecha_labor, descripcion_labor, direccion, confirmacion_id, observaciones) VALUES (?, ?, ?, ?, ?, ?)`,
                [expediente_id, fecha_labor, descripcion_labor, direccion, confirmacion_id || null, observaciones]
            );
            res.status(201).json({ message: "Labor agregada con éxito", id: result.lastID });
        } catch (error) {
            console.error("Error al agregar labor:", error);
            res.status(500).json({ error: error.message });
        }
    });

    // Actualizar una labor (usado para confirmar o editar)
    app.put('/api/labores/:id', async (req, res) => {
        const { id } = req.params;
        // Ahora también podemos recibir 'confirmada' en el body
        const { fecha_labor, descripcion_labor, direccion, confirmacion_id, observaciones, confirmada } = req.body;
        try {
            const result = await db.run(
                `UPDATE LaboresComunitarias SET
                    fecha_labor = ?,
                    descripcion_labor = ?,
                    direccion = ?,
                    confirmacion_id = ?,
                    observaciones = ?,
                    confirmada = ?
                 WHERE id_labor = ?`,
                [fecha_labor, descripcion_labor, direccion, confirmacion_id || null, observaciones, confirmada, id]
            );
            if (result.changes === 0) {
                return res.status(404).json({ message: "Labor no encontrada." });
            }
            res.status(200).json({ message: "Labor actualizada con éxito" });
        } catch (error) {
            console.error(`Error al actualizar labor con ID ${id}:`, error);
            res.status(500).json({ error: error.message });
        }
    });

    // Eliminar una labor
    app.delete('/api/labores/:id', async (req, res) => {
        const { id } = req.params;
        try {
            const result = await db.run(`DELETE FROM LaboresComunitarias WHERE id_labor = ?`, [id]);
            if (result.changes === 0) {
                return res.status(404).json({ message: "Labor no encontrada." });
            }
            res.status(200).json({ message: "Labor eliminada con éxito." });
        } catch (error) {
            console.error(`Error al eliminar labor con ID ${id}:`, error);
            res.status(500).json({ error: error.message });
        }
    });


    // Obtener una labor por ID (para edición o confirmación)
    app.get('/api/labores/:id', async (req, res) => {
        const { id } = req.params;
        try {
            // Consulta para también obtener el nombre y teléfono del confirmador
            const labor = await db.get(
                `SELECT
                    lc.*,
                    c.nombre AS confirmador_nombre,
                    c.telefono AS confirmador_telefono
                 FROM LaboresComunitarias lc
                 LEFT JOIN Confirmaciones c ON lc.confirmacion_id = c.id_confirmacion
                 WHERE lc.id_labor = ?`,
                [id]
            );
            if (!labor) {
                return res.status(404).json({ message: "Labor no encontrada." });
            }
            res.status(200).json(labor);
        } catch (error) {
            console.error(`Error al obtener labor con ID ${id}:`, error);
            res.status(500).json({ error: error.message });
        }
    });

    // --- Rutas para CONFIRMACIONES ---
    app.get('/api/confirmaciones', async (req, res) => {
        try {
            const confirmaciones = await db.all('SELECT * FROM Confirmaciones');
            res.status(200).json(confirmaciones);
        } catch (error) {
            console.error("Error al obtener confirmaciones:", error);
            res.status(500).json({ error: error.message });
        }
    });

    app.post('/api/confirmaciones', async (req, res) => {
        const { cedula, nombre, telefono, institucion_pertenece } = req.body;
        try {
            const result = await db.run(
                `INSERT INTO Confirmaciones (cedula, nombre, telefono, institucion_pertenece) VALUES (?, ?, ?, ?)`,
                [cedula, nombre, telefono, institucion_pertenece]
            );
            res.status(201).json({ message: "Confirmador agregado con éxito", id: result.lastID });
        } catch (error) {
            console.error("Error al agregar confirmador:", error);
            res.status(500).json({ error: error.message });
        }
    });


    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error("No se pudo iniciar el servidor debido a un error en la base de datos:", err);
});
