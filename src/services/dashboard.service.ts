import { prisma } from "../prisma";

export class DashboardService {
  static async getSummary() {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // 1. Total Sales Today
    const todayTransactions = await prisma.transaction.findMany({
      where: {
        createdAt: {
          gte: startOfToday,
        },
      },
      select: {
        total: true,
      },
    });

    const totalSalesToday = todayTransactions.reduce((sum, tx) => sum + tx.total, 0);
    const transactionsCountToday = todayTransactions.length;

    // 2. Total Products Count
    const totalProductsCount = await prisma.product.count();

    // 3. Last 7 Days Sales Trend
    const salesTrend = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dayEnd = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

      const dayTransactions = await prisma.transaction.findMany({
        where: {
          createdAt: {
            gte: dayStart,
            lt: dayEnd,
          },
        },
        select: {
          total: true,
        },
      });

      const daySales = dayTransactions.reduce((sum, tx) => sum + tx.total, 0);
      
      // Formatting date label as YYYY-MM-DD
      const dateString = dayStart.toISOString().split("T")[0];

      salesTrend.push({
        date: dateString,
        sales: Number(daySales.toFixed(2)),
        count: dayTransactions.length,
      });
    }

    // 4. Top Selling Products
    // Get all transaction items
    const allItems = await prisma.transactionItem.findMany({
      include: {
        product: true,
      },
    });

    // Aggregate by product ID
    const productSalesMap: Record<string, { name: string; quantity: number; revenue: number }> = {};
    for (const item of allItems) {
      if (!productSalesMap[item.productId]) {
        productSalesMap[item.productId] = {
          name: item.product.name,
          quantity: 0,
          revenue: 0,
        };
      }
      productSalesMap[item.productId].quantity += item.quantity;
      productSalesMap[item.productId].revenue += item.price * item.quantity;
    }

    // Convert map to array and sort
    const topProducts = Object.values(productSalesMap)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5); // Limit to top 5

    return {
      salesToday: Number(totalSalesToday.toFixed(2)),
      transactionsToday: transactionsCountToday,
      totalProducts: totalProductsCount,
      salesTrend,
      topProducts,
    };
  }
}
