import { Request, Response } from 'express';
import Card from '../models/Card';

export const createCard = async (req: Request, res: Response): Promise<void> => {
    try {
        const { title, description, listId, position } = req.body;
        const cardPosition = position !== undefined ? position : await Card.countDocuments({ listId });

        const newCard = new Card({
            title,
            description: description || '',
            listId,
            position: cardPosition
        });
        await newCard.save();

        res.status(201).json(newCard);
    } catch (error) {
        res.status(500).json({ message: 'Error al crear la tarjeta', error });
    }
};

export const getCardsByList = async (req: Request, res: Response): Promise<void> => {
    try {
        const { listId } = req.params;
        const cards = await Card.find({ listId }).sort({ position: 1 });
        res.status(200).json(cards);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener las tarjetas', error });
    }
};

export const updateCard = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cardId } = req.params;
        const { title, description, listId, position } = req.body;

        const updateFields: Record<string, any> = {};
        if (title !== undefined) updateFields['title'] = title;
        if (description !== undefined) updateFields['description'] = description;
        if (listId !== undefined) updateFields['listId'] = listId;
        if (position !== undefined) updateFields['position'] = position;

        const updatedCard = await Card.findByIdAndUpdate(
            cardId,
            { $set: updateFields },
            { new: true }
        );

        if (!updatedCard) {
            res.status(404).json({ message: 'Tarjeta no encontrada' });
            return;
        }

        res.status(200).json(updatedCard);
    } catch (error) {
        res.status(500).json({ message: 'Error al actualizar la tarjeta', error });
    }
};

export const deleteCard = async (req: Request, res: Response): Promise<void> => {
    try {
        const { cardId } = req.params;
        const deletedCard = await Card.findByIdAndDelete(cardId);

        if (!deletedCard) {
            res.status(404).json({ message: 'Tarjeta no encontrada' });
            return;
        }

        res.status(200).json({ message: 'Tarjeta eliminada correctamente', id: cardId });
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar la tarjeta', error });
    }
};