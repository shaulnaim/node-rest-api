import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Product, ApiResponse } from "../types";
import { AppError } from "../middleware/errorHandler";

const products: Product[] = [
  { id: "1", name: "Laptop Pro", description: "High-performance laptop", price: 1299, category: "electronics", stock: 50, createdAt: "2024-01-01" },
  { id: "2", name: "Wireless Mouse", description: "Ergonomic wireless mouse", price: 49, category: "accessories", stock: 200, createdAt: "2024-01-02" },
  { id: "3", name: "Mechanical Keyboard", description: "RGB mechanical keyboard", price: 129, category: "accessories", stock: 75, createdAt: "2024-01-03" },
];

const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(10),
  price: z.number().positive(),
  category: z.string().min(2),
  stock: z.number().int().nonnegative(),
});

export const getProducts = (req: Request, res: Response): void => {
  const { category, minPrice, maxPrice, page = "1", limit = "10" } = req.query;

  let filtered = [...products];

  if (category) filtered = filtered.filter((p) => p.category === category);
  if (minPrice) filtered = filtered.filter((p) => p.price >= Number(minPrice));
  if (maxPrice) filtered = filtered.filter((p) => p.price <= Number(maxPrice));

  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const total = filtered.length;
  const paginated = filtered.slice((pageNum - 1) * limitNum, pageNum * limitNum);

  const response: ApiResponse<Product[]> = {
    success: true,
    data: paginated,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  };

  res.json(response);
};

export const getProductById = (req: Request, res: Response, next: NextFunction): void => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) return next(new AppError(404, "Product not found"));
  res.json({ success: true, data: product });
};

export const createProduct = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, parsed.error.errors[0].message);

    const product: Product = {
      id: String(products.length + 1),
      ...parsed.data,
      createdAt: new Date().toISOString().split("T")[0],
    };
    products.push(product);

    res.status(201).json({ success: true, data: product, message: "Product created" });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = (req: Request, res: Response, next: NextFunction): void => {
  const index = products.findIndex((p) => p.id === req.params.id);
  if (index === -1) return next(new AppError(404, "Product not found"));

  products[index] = { ...products[index], ...req.body };
  res.json({ success: true, data: products[index], message: "Product updated" });
};

export const deleteProduct = (req: Request, res: Response, next: NextFunction): void => {
  const index = products.findIndex((p) => p.id === req.params.id);
  if (index === -1) return next(new AppError(404, "Product not found"));

  products.splice(index, 1);
  res.json({ success: true, message: "Product deleted successfully" });
};
