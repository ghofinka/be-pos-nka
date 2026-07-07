import { prisma } from "../prisma";
import createError from "http-errors";

export interface ProductInput {
  name: string;
  price: number;
  stock?: number;
}

export class ProductService {
  static async getAllProducts() {
    return await prisma.product.findMany({
      orderBy: { name: "asc" },
    });
  }

  static async createProduct(data: ProductInput) {
    if (!data.name || data.price === undefined || data.price === null) {
      throw createError(400, "Product name and price are required");
    }

    if (data.price < 0) {
      throw createError(400, "Price cannot be negative");
    }

    if (data.stock !== undefined && data.stock < 0) {
      throw createError(400, "Stock cannot be negative");
    }

    return await prisma.product.create({
      data: {
        name: data.name,
        price: Number(data.price),
        stock: data.stock !== undefined ? Number(data.stock) : 0,
      },
    });
  }

  static async updateProduct(id: string, data: Partial<ProductInput>) {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw createError(404, "Product not found");
    }

    if (data.price !== undefined && data.price < 0) {
      throw createError(400, "Price cannot be negative");
    }

    if (data.stock !== undefined && data.stock < 0) {
      throw createError(400, "Stock cannot be negative");
    }

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.price !== undefined) updateData.price = Number(data.price);
    if (data.stock !== undefined) updateData.stock = Number(data.stock);

    return await prisma.product.update({
      where: { id },
      data: updateData,
    });
  }

  static async deleteProduct(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw createError(404, "Product not found");
    }

    // Check if product is referenced in any transaction items
    const isReferenced = await prisma.transactionItem.findFirst({
      where: { productId: id },
    });

    if (isReferenced) {
      throw createError(400, "Cannot delete product because it has associated transactions");
    }

    return await prisma.product.delete({
      where: { id },
    });
  }
}
