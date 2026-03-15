import { Router } from 'express';
import { inventoryController } from '../controllers/inventoryController.js';

const router = Router();

router.get('/', inventoryController.getItems);
router.post('/', inventoryController.createItem);
router.get('/:id', inventoryController.getItemById);
router.put('/:id/stock', inventoryController.updateStock);
router.get('/:id/transactions', inventoryController.getTransactions);

export default router;
