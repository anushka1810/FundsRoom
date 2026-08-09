import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  sku: z.string().min(1, 'SKU is required'),
  category: z.string().optional(),
  unitPrice: z.number().positive('Unit price must be positive'),
  minStockAlert: z.number().int().nonnegative('Min stock alert must be non-negative').optional(),
  warehouseLocation: z.string().optional(),
});

export const updateProductSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  category: z.string().optional(),
  unitPrice: z.number().positive('Unit price must be positive').optional(),
  minStockAlert: z.number().int().nonnegative('Min stock alert must be non-negative').optional(),
  warehouseLocation: z.string().optional(),
});

export const stockMovementSchema = z.object({
  quantity: z.number().int().positive('Quantity must be positive'),
  movementType: z.enum(['IN', 'OUT'], { message: 'Movement type must be IN or OUT' }),
  reason: z.string().min(1, 'Reason is required'),
});
