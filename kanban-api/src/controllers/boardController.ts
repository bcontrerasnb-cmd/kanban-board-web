import { Request, Response } from 'express';
import Board from '../models/Board';
import List from '../models/List';
import Card from '../models/Card';

// Crear un nuevo tablero
export const createBoard = async (req: Request, res: Response): Promise<void> => {
    try {
        const { title } = req.body;
        const newBoard = new Board({ title });
        await newBoard.save();
        res.status(201).json(newBoard);
    } catch (error) {
        res.status(500).json({ message: 'Error al crear el tablero', error });
    }
};

// Obtener todos los tableros (si está vacío, crea datos demo automáticamente)
export const getBoards = async (req: Request, res: Response): Promise<void> => {
    try {
        let boards = await Board.find();

        if (boards.length === 0) {
            const defaultBoard = await Board.create({ title: 'Gestión de Proyecto Full Stack' });

            const listTodo = await List.create({ title: 'Por Hacer', boardId: defaultBoard._id, position: 0 });
            const listDoing = await List.create({ title: 'En Progreso', boardId: defaultBoard._id, position: 1 });
            const listDone = await List.create({ title: 'Completado', boardId: defaultBoard._id, position: 2 });

            await Card.insertMany([
                { title: 'Configurar despliegue continuo', description: 'Conectar repositorio con Render y GitHub Pages', listId: listTodo._id, position: 0 },
                { title: 'Revisar endpoints REST', description: 'Validar respuestas JSON de tableros y tarjetas', listId: listTodo._id, position: 1 },
                { title: 'Integrar Angular CDK Drag & Drop', description: 'Sincronizar movimiento de tarjetas con MongoDB', listId: listDoing._id, position: 0 },
                { title: 'Arquitectura API Node + TypeScript', description: 'Modelos Mongoose y controladores configurados', listId: listDone._id, position: 0 }
            ]);

            boards = [defaultBoard];
        }

        res.status(200).json(boards);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener los tableros', error });
    }
};