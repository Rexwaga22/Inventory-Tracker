import { Request, Response } from 'express';
import { inventoryService } from '../services/inventoryService.js';
import { z } from 'zod';

const itemSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  sku: z.string().min(1, 'SKU is required'),
  category: z.string().min(1, 'Category is required'),
  stock_quantity: z.number().int().min(0, 'Stock cannot be negative'),
  reorder_threshold: z.number().int().min(0, 'Threshold cannot be negative'),
  unit_price: z.number().min(0).optional(),
  supplier: z.string().optional(),
});

const stockUpdateSchema = z.object({
  changeType: z.enum(['INCREASE', 'DECREASE']),
  quantity: z.number().int().positive('Quantity must be positive'),
  reason: z.string().min(1, 'Reason is required'),
});

export const inventoryController = {
  async getItems(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const search = req.query.search as string;
      const category = req.query.category as string;
      const status = req.query.status as string;

      const data = await inventoryService.getItems(page, limit, search, category, status);
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  async getItemById(req: Request, res: Response) {
    try {
      const item = await inventoryService.getItemById(req.params.id);
      if (!item) return res.status(404).json({ message: 'Item not found' });
      res.json(item);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  async createItem(req: Request, res: Response) {
    try {
      const validatedData = itemSchema.parse(req.body);
      const newItem = await inventoryService.createItem(validatedData);
      res.status(201).json(newItem);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      if (error.code === '23505') { // Postgres unique_violation (SKU)
        return res.status(400).json({ message: 'SKU already exists' });
      }
      res.status(500).json({ message: error.message });
    }
  },

  async updateStock(req: Request, res: Response) {
    try {
      const validatedData = stockUpdateSchema.parse(req.body);
      const updatedItem = await inventoryService.updateStock(
        req.params.id,
        validatedData.changeType,
        validatedData.quantity,
        validatedData.reason
      );
      res.json(updatedItem);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      if (error.message === 'Stock quantity cannot be negative') {
        return res.status(400).json({ message: error.message });
      }
      if (error.message === 'Item not found') {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  },

  async getTransactions(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const data = await inventoryService.getTransactions(req.params.id, page, limit);
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
};
