import { Router } from 'express';
import { updateCard, createCard, getCardsByList, deleteCard } from '../controllers/cardController';

const router = Router();

router.post('/', createCard);
router.get('/:listId', getCardsByList);
router.put('/:cardId', updateCard);
router.delete('/:cardId', deleteCard);

export default router;