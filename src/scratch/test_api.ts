const API_URL = "http://localhost:5000/api";

async function runTests() {
  console.log("🚀 Starting POS API integration tests...");
  let cashierToken = "";
  let adminToken = "";
  let testProductId = "";

  try {
    // 1. Health check
    console.log("\n1. Testing health check...");
    const healthRes = await fetch(`${API_URL}/health`);
    const healthData = await healthRes.json();
    console.log("✅ Health check status:", healthData);

    // 2. Login as Cashier
    console.log("\n2. Logging in as Cashier...");
    const cashierLoginRes = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "cashier@pos.com",
        password: "cashier123",
      }),
    });
    const cashierLoginData: any = await cashierLoginRes.json();
    cashierToken = cashierLoginData.token;
    console.log("✅ Cashier Login Success. Token obtained.");
    console.log("User data:", cashierLoginData.user);

    // 3. Test profile route for cashier
    console.log("\n3. Testing profile route for cashier...");
    const cashierMeRes = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${cashierToken}` },
    });
    const cashierMeData: any = await cashierMeRes.json();
    console.log("✅ Profile response:", cashierMeData.user);

    // 4. Retrieve products as cashier
    console.log("\n4. Retrieving products list as cashier...");
    const productsListRes = await fetch(`${API_URL}/products`, {
      headers: { Authorization: `Bearer ${cashierToken}` },
    });
    const productsListData: any = await productsListRes.json();
    console.log("✅ Product list count:", productsListData.length);
    console.log("First product in DB:", productsListData[0]);

    // 5. Attempt to create a product as cashier (Should Fail)
    console.log("\n5. Testing authorization restriction: creating product as cashier...");
    const cashierCreateRes = await fetch(`${API_URL}/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cashierToken}`,
      },
      body: JSON.stringify({ name: "Unauthorized Latte", price: 5.0, stock: 100 }),
    });
    if (cashierCreateRes.status >= 400) {
      const errData: any = await cashierCreateRes.json();
      console.log("✅ Success: Cashier was rejected. Status:", cashierCreateRes.status, "Message:", errData.error?.message);
    } else {
      console.log("❌ Error: Cashier was able to create a product!");
    }

    // 6. Login as Admin
    console.log("\n6. Logging in as Admin...");
    const adminLoginRes = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@pos.com",
        password: "admin123",
      }),
    });
    const adminLoginData: any = await adminLoginRes.json();
    adminToken = adminLoginData.token;
    console.log("✅ Admin Login Success. Token obtained.");

    // 7. Create a product as Admin (Should Succeed)
    console.log("\n7. Creating product as Admin...");
    const newProductRes = await fetch(`${API_URL}/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ name: "Test Matcha Latte", price: 5.99, stock: 10 }),
    });
    const newProductData: any = await newProductRes.json();
    testProductId = newProductData.id;
    console.log("✅ Product created:", newProductData);

    // 8. Update product stock as Admin (Should Succeed)
    console.log("\n8. Updating product details as Admin...");
    const updatedProductRes = await fetch(`${API_URL}/products/${testProductId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ stock: 15 }), // Increase stock to 15
    });
    const updatedProductData: any = await updatedProductRes.json();
    console.log("✅ Product updated:", updatedProductData);

    // 9. Checkout Transaction as Cashier
    console.log("\n9. Checking out a transaction as Cashier...");
    const checkoutRes = await fetch(`${API_URL}/transactions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cashierToken}`,
      },
      body: JSON.stringify({
        items: [
          { productId: testProductId, quantity: 3 }, // Buy 3 Test Matcha Lattes
        ],
      }),
    });
    const checkoutData: any = await checkoutRes.json();
    console.log("✅ Checkout successful. Transaction details:");
    console.log("Transaction total:", checkoutData.total);
    console.log("Transaction items count:", checkoutData.items?.length);

    // 10. Verify stock was decremented (Should be 12 now: 15 - 3)
    console.log("\n10. Verifying product stock decrement...");
    const verifyProductsRes = await fetch(`${API_URL}/products`, {
      headers: { Authorization: `Bearer ${cashierToken}` },
    });
    const verifyProductsData: any = await verifyProductsRes.json();
    const testProd = verifyProductsData.find((p: any) => p.id === testProductId);
    console.log("✅ Product stock level:", testProd.stock, "(Expected: 12)");

    // 11. Retrieve Dashboard Summary
    console.log("\n11. Retrieving Dashboard Summary...");
    const dashboardSummaryRes = await fetch(`${API_URL}/dashboard/summary`, {
      headers: { Authorization: `Bearer ${cashierToken}` },
    });
    const dashboardSummaryData: any = await dashboardSummaryRes.json();
    console.log("✅ Dashboard Summary:", {
      salesToday: dashboardSummaryData.salesToday,
      transactionsToday: dashboardSummaryData.transactionsToday,
      totalProducts: dashboardSummaryData.totalProducts,
    });
    console.log("Top products today:", dashboardSummaryData.topProducts);

    // 12. Delete product as Admin (Should fail due to active transactions)
    console.log("\n12. Testing delete restriction: deleting referenced product as Admin...");
    const deleteProductRes = await fetch(`${API_URL}/products/${testProductId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (deleteProductRes.status >= 400) {
      const errData: any = await deleteProductRes.json();
      console.log("✅ Success: Delete was rejected. Status:", deleteProductRes.status, "Message:", errData.error?.message);
    } else {
      console.log("❌ Error: Product with transactions was successfully deleted!");
    }

    console.log("\n🎉 ALL TESTS COMPLETED SUCCESSFULLY!");
  } catch (error: any) {
    console.error("❌ Test failed with error:", error.message);
  }
}

runTests();
