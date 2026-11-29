import { z } from 'zod';

export const CustomerRequirementsSchema = z.object({
  rawPrompt: z.string().optional(),
  deviceType: z.string().optional(),
  deviceBrand: z.string().optional(),
  deviceModel: z.string().optional(),
  category: z.string().optional(),
  requiredWattage: z.number().positive().optional(),
  requiredVoltage: z.number().positive().optional(),
  connectorType: z.string().optional(),
  chargingProtocol: z.string().optional(),
  ramGen: z.string().optional(),
  ramCapacityGb: z.number().positive().optional(),
  ssdInterface: z.string().optional(),
  budget: z.number().positive().optional(),
  intendedUsage: z.string().optional(),
  missingInfo: z.array(z.string()).default([]),
  isConfirmed: z.boolean().default(false),
});

export type CustomerRequirementsInput = z.infer<typeof CustomerRequirementsSchema>;

export const AddToCartSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  quantity: z.number().int().min(1).default(1),
});

export const UpdateCartSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  quantity: z.number().int().min(0),
});

export const ReplaceProductSchema = z.object({
  oldProductId: z.string().min(1, 'Old product ID is required'),
  newProductId: z.string().min(1, 'New product ID is required'),
});

export const ExtractRequirementsSchema = z.object({
  userPrompt: z.string().min(3, 'Please provide more details about your device or requirements'),
});

export const CheckoutSchema = z.object({
  customerName: z.string().min(2, 'Name is required').optional(),
  shippingAddress: z.string().min(5, 'Address is required').optional(),
});
