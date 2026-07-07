import { prisma } from "../prisma";
import createError from "http-errors";

export interface TransactionItemInput {
  productId: string;
  quantity: number;
}

export interface CheckoutInput {
  items: TransactionItemInput[];
}

export class TransactionService {
  static async checkout(data: CheckoutInput) {
    if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
      throw createError(400, "Checkout items are required and must be a non-empty array");
    }

    // Step 1: Validate items and fetch prices
    const validationItems: Array<{
      productId: string;
      quantity: number;
      price: number;
      name: string;
      currentStock: number;
    }> = [];

    let calculatedTotal = 0;

    for (const item of data.items) {
      if (!item.productId || !item.quantity || item.quantity <= 0) {
        throw createError(400, "Each item must have a valid productId and a positive quantity");
      }

      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        throw createError(404, `Product with ID ${item.productId} not found`);
      }

      if (product.stock < item.quantity) {
        throw createError(400, `Insufficient stock for product "${product.name}". Available: ${product.stock}, Requested: ${item.quantity}`);
      }

      validationItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
        name: product.name,
        currentStock: product.stock,
      });

      calculatedTotal += product.price * item.quantity;
    }

    // Step 2: Run Database transaction (Update stock, create transaction, create transaction items)
    const result = await prisma.$transaction(async (tx) => {
      // 1. Decrement stock levels
      for (const item of validationItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: item.currentStock - item.quantity,
          },
        });
      }

      // 2. Create the parent transaction
      const transaction = await tx.transaction.create({
        data: {
          total: Number(calculatedTotal.toFixed(2)),
          items: {
            create: validationItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      return transaction;
    });

    return result;
  }

  static async getTransactionHistory() {
    return await prisma.transaction.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  static async getTransactionDetail(id: string) {
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!transaction) {
      throw createError(404, "Transaction not found");
    }

    return transaction;
  }
}
