/**
 * Vyapari AI - Core Database & Business Logic Engine
 * Handles persistent storage, inventory updates, financial calculations, and seed data.
 */

const DB_KEY = 'vyapari_ai_store_v1';

// Initial realistic seed dataset for an Indian Kirana store
const DEFAULT_SHOP = {
  id: 'shop_001',
  name: 'Sharma Kirana & General Store',
  owner: 'Rajesh Sharma',
  phone: '+91 98765 43210',
  city: 'Delhi',
  currency: '₹',
  language: 'hi-IN'
};

const DEFAULT_PRODUCTS = [
  { id: 'p1', name: 'Basmati Rice (Chawal)', hindiName: 'चावल (बासमती)', category: 'Grains & Pulses', unit: 'kg', costPrice: 50, sellingPrice: 65, stock: 45, minStock: 15 },
  { id: 'p2', name: 'Aashirvaad Atta', hindiName: 'आशीर्वाद आटा', category: 'Flour & Grains', unit: 'kg', costPrice: 36, sellingPrice: 44, stock: 38, minStock: 12 },
  { id: 'p3', name: 'Sugar (Cheeni)', hindiName: 'चीनी', category: 'Essentials', unit: 'kg', costPrice: 38, sellingPrice: 46, stock: 40, minStock: 10 },
  { id: 'p4', name: 'Toor Dal', hindiName: 'तूर दाल', category: 'Grains & Pulses', unit: 'kg', costPrice: 120, sellingPrice: 150, stock: 28, minStock: 8 },
  { id: 'p5', name: 'Fortune Sunflower Oil', hindiName: 'फॉर्च्यून तेल', category: 'Edible Oils', unit: 'litre', costPrice: 125, sellingPrice: 155, stock: 22, minStock: 6 },
  { id: 'p6', name: 'Tata Salt', hindiName: 'टाटा नमक', category: 'Spices & Salt', unit: 'packet', costPrice: 20, sellingPrice: 28, stock: 35, minStock: 10 },
  { id: 'p7', name: 'Amul Taaza Milk', hindiName: 'अमूल ताज़ा दूध', category: 'Dairy', unit: 'packet', costPrice: 24, sellingPrice: 27, stock: 4, minStock: 12 }, // Low stock
  { id: 'p8', name: 'Amul Butter 100g', hindiName: 'अमूल बटर', category: 'Dairy', unit: 'packet', costPrice: 50, sellingPrice: 58, stock: 14, minStock: 5 },
  { id: 'p9', name: 'Taj Mahal Tea 250g', hindiName: 'ताजमहल चाय', category: 'Beverages', unit: 'packet', costPrice: 140, sellingPrice: 170, stock: 12, minStock: 5 },
  { id: 'p10', name: 'Parle-G Biscuits', hindiName: 'पारले-जी', category: 'Snacks & Biscuits', unit: 'packet', costPrice: 8, sellingPrice: 10, stock: 55, minStock: 15 },
  { id: 'p11', name: 'Maggi Noodles 70g', hindiName: 'मैगी नूडल्स', category: 'Snacks & Biscuits', unit: 'packet', costPrice: 11, sellingPrice: 14, stock: 42, minStock: 15 },
  { id: 'p12', name: 'Surf Excel 1kg', hindiName: 'सर्फ एक्सेल', category: 'Cleaning & Home', unit: 'packet', costPrice: 115, sellingPrice: 135, stock: 18, minStock: 5 },
  { id: 'p13', name: 'Onion (Pyaaz)', hindiName: 'प्याज', category: 'Vegetables', unit: 'kg', costPrice: 22, sellingPrice: 32, stock: 25, minStock: 10 },
  { id: 'p14', name: 'Potato (Aloo)', hindiName: 'आलू', category: 'Vegetables', unit: 'kg', costPrice: 18, sellingPrice: 26, stock: 30, minStock: 10 }
];

const DEFAULT_SUPPLIERS = [
  { id: 'sup1', name: 'Delhi Grain Wholesalers', contact: '+91 98111 22233', categories: ['Grains & Pulses', 'Flour & Grains'] },
  { id: 'sup2', name: 'Gupta Dairy Agency', contact: '+91 98222 33344', categories: ['Dairy'] },
  { id: 'sup3', name: 'Aggarwal FMCG Distributors', contact: '+91 98333 44455', categories: ['Beverages', 'Snacks & Biscuits', 'Cleaning & Home'] }
];

// Helper for dates in past N days
function getDateDaysAgo(days, hours = 11, minutes = 30) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

const DEFAULT_SALES = [
  { id: 's1', productId: 'p1', productName: 'Basmati Rice (Chawal)', quantity: 5, unit: 'kg', unitPrice: 65, totalAmount: 325, costPrice: 50, cogs: 250, profit: 75, paymentMethod: 'CASH', customer: 'Walk-in', timestamp: getDateDaysAgo(0, 10, 15), source: 'VOICE' },
  { id: 's2', productId: 'p3', productName: 'Sugar (Cheeni)', quantity: 2, unit: 'kg', unitPrice: 46, totalAmount: 92, costPrice: 38, cogs: 76, profit: 16, paymentMethod: 'UPI', customer: 'Suresh Kumar', timestamp: getDateDaysAgo(0, 11, 40), source: 'VOICE' },
  { id: 's3', productId: 'p5', productName: 'Fortune Sunflower Oil', quantity: 2, unit: 'litre', unitPrice: 155, totalAmount: 310, costPrice: 125, cogs: 250, profit: 60, paymentMethod: 'CASH', customer: 'Walk-in', timestamp: getDateDaysAgo(0, 14, 20), source: 'MANUAL' },
  { id: 's4', productId: 'p7', productName: 'Amul Taaza Milk', quantity: 3, unit: 'packet', unitPrice: 27, totalAmount: 81, costPrice: 24, cogs: 72, profit: 9, paymentMethod: 'UPI', customer: 'Mrs. Verma', timestamp: getDateDaysAgo(0, 16, 5), source: 'VOICE' },
  { id: 's5', productId: 'p2', productName: 'Aashirvaad Atta', quantity: 10, unit: 'kg', unitPrice: 44, totalAmount: 440, costPrice: 36, cogs: 360, profit: 80, paymentMethod: 'CASH', customer: 'Ramesh', timestamp: getDateDaysAgo(1, 11, 10), source: 'VOICE' },
  { id: 's6', productId: 'p4', productName: 'Toor Dal', quantity: 3, unit: 'kg', unitPrice: 150, totalAmount: 450, costPrice: 120, cogs: 360, profit: 90, paymentMethod: 'CASH', customer: 'Walk-in', timestamp: getDateDaysAgo(1, 15, 30), source: 'VOICE' },
  { id: 's7', productId: 'p1', productName: 'Basmati Rice (Chawal)', quantity: 10, unit: 'kg', unitPrice: 65, totalAmount: 650, costPrice: 50, cogs: 500, profit: 150, paymentMethod: 'UPI', customer: 'Verma Ji', timestamp: getDateDaysAgo(2, 12, 0), source: 'VOICE' },
  { id: 's8', productId: 'p6', productName: 'Tata Salt', quantity: 4, unit: 'packet', unitPrice: 28, totalAmount: 112, costPrice: 20, cogs: 80, profit: 32, paymentMethod: 'CASH', customer: 'Walk-in', timestamp: getDateDaysAgo(3, 10, 30), source: 'MANUAL' },
  { id: 's9', productId: 'p10', productName: 'Parle-G Biscuits', quantity: 10, unit: 'packet', unitPrice: 10, totalAmount: 100, costPrice: 8, cogs: 80, profit: 20, paymentMethod: 'CASH', customer: 'Kids', timestamp: getDateDaysAgo(4, 16, 0), source: 'VOICE' },
  { id: 's10', productId: 'p5', productName: 'Fortune Sunflower Oil', quantity: 4, unit: 'litre', unitPrice: 155, totalAmount: 620, costPrice: 125, cogs: 500, profit: 120, paymentMethod: 'UPI', customer: 'Sharmaji Sweet', timestamp: getDateDaysAgo(5, 17, 45), source: 'VOICE' }
];

const DEFAULT_PURCHASES = [
  { id: 'pur1', supplierId: 'sup1', supplierName: 'Delhi Grain Wholesalers', productId: 'p1', productName: 'Basmati Rice (Chawal)', quantity: 50, unit: 'kg', unitCost: 50, totalCost: 2500, invoiceNo: 'INV-8821', paymentStatus: 'PAID', timestamp: getDateDaysAgo(3, 9, 0), source: 'VOICE' },
  { id: 'pur2', supplierId: 'sup2', supplierName: 'Gupta Dairy Agency', productId: 'p7', productName: 'Amul Taaza Milk', quantity: 20, unit: 'packet', unitCost: 24, totalCost: 480, invoiceNo: 'INV-4029', paymentStatus: 'PAID', timestamp: getDateDaysAgo(1, 8, 30), source: 'VOICE' },
  { id: 'pur3', supplierId: 'sup3', supplierName: 'Aggarwal FMCG Distributors', productId: 'p5', productName: 'Fortune Sunflower Oil', quantity: 15, unit: 'litre', unitCost: 125, totalCost: 1875, invoiceNo: 'INV-3199', paymentStatus: 'PAID', timestamp: getDateDaysAgo(4, 14, 0), source: 'MANUAL' }
];

const DEFAULT_EXPENSES = [
  { id: 'exp1', category: 'Electricity', amount: 1500, description: 'Dukan ka bijli bill', paidTo: 'BSES Delhi', paymentMethod: 'UPI', timestamp: getDateDaysAgo(0, 9, 30), source: 'VOICE' },
  { id: 'exp2', category: 'Refreshments & Misc', amount: 140, description: 'Chai aur biscuit dukan ke liye', paidTo: 'Raju Chaiwala', paymentMethod: 'CASH', timestamp: getDateDaysAgo(0, 15, 0), source: 'VOICE' },
  { id: 'exp3', category: 'Shop Rent', amount: 8000, description: 'Makan malik ko dukan ka kiraya', paidTo: 'Guptaji Landlord', paymentMethod: 'BANK_TRANSFER', timestamp: getDateDaysAgo(5, 11, 0), source: 'MANUAL' },
  { id: 'exp4', category: 'Transport', amount: 350, description: 'Mandi se auto bhada', paidTo: 'Auto driver', paymentMethod: 'CASH', timestamp: getDateDaysAgo(3, 10, 15), source: 'VOICE' }
];

class VyapariDB {
  constructor() {
    this.init();
  }

  init() {
    const saved = localStorage.getItem(DB_KEY);
    if (!saved) {
      this.resetToDefaults();
    } else {
      try {
        this.data = JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse Vyapari DB, resetting', e);
        this.resetToDefaults();
      }
    }
  }

  save() {
    localStorage.setItem(DB_KEY, JSON.stringify(this.data));
  }

  resetToDefaults() {
    this.data = {
      shop: { ...DEFAULT_SHOP },
      products: JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)),
      suppliers: JSON.parse(JSON.stringify(DEFAULT_SUPPLIERS)),
      sales: JSON.parse(JSON.stringify(DEFAULT_SALES)),
      purchases: JSON.parse(JSON.stringify(DEFAULT_PURCHASES)),
      expenses: JSON.parse(JSON.stringify(DEFAULT_EXPENSES)),
      auditLog: []
    };
    this.save();
  }

  // --- Product & Inventory Management ---
  getProducts() {
    return this.data.products;
  }

  getProductById(id) {
    return this.data.products.find(p => p.id === id);
  }

  findProductByName(name) {
    if (!name) return null;
    const clean = name.toLowerCase().trim();
    // Direct or partial match on name or hindiName
    return this.data.products.find(p => 
      p.name.toLowerCase().includes(clean) || 
      clean.includes(p.name.toLowerCase()) ||
      (p.hindiName && p.hindiName.includes(name))
    );
  }

  addProduct(productData) {
    const id = 'p_' + Date.now();
    const newProd = {
      id,
      name: productData.name,
      hindiName: productData.hindiName || productData.name,
      category: productData.category || 'General',
      unit: productData.unit || 'kg',
      costPrice: Number(productData.costPrice) || 0,
      sellingPrice: Number(productData.sellingPrice) || Number(productData.costPrice) * 1.2,
      stock: Number(productData.stock) || 0,
      minStock: Number(productData.minStock) || 5
    };
    this.data.products.push(newProd);
    this.logAudit('PRODUCT_ADDED', `Added product ${newProd.name} (Stock: ${newProd.stock} ${newProd.unit})`);
    this.save();
    return newProd;
  }

  updateProduct(id, updates) {
    const prod = this.getProductById(id);
    if (!prod) return null;
    Object.assign(prod, updates);
    this.save();
    return prod;
  }

  updateStock(productId, delta) {
    const prod = this.getProductById(productId);
    if (!prod) return null;
    prod.stock = Math.max(0, Number(prod.stock) + Number(delta));
    this.save();
    return prod;
  }

  getLowStockProducts() {
    return this.data.products.filter(p => p.stock <= p.minStock);
  }

  getTotalInventoryValue() {
    return this.data.products.reduce((acc, p) => acc + (p.stock * p.costPrice), 0);
  }

  // --- Sales Transactions ---
  recordSale(saleData) {
    const id = 's_' + Date.now();
    let product = this.getProductById(saleData.productId);
    if (!product && saleData.productName) {
      product = this.findProductByName(saleData.productName);
    }

    const qty = Number(saleData.quantity) || 1;
    const unitPrice = Number(saleData.unitPrice) || (product ? product.sellingPrice : 0);
    const totalAmount = saleData.totalAmount ? Number(saleData.totalAmount) : (qty * unitPrice);
    const costPrice = product ? product.costPrice : (unitPrice * 0.8); // estimated cost if uncatalogued
    const cogs = qty * costPrice;
    const profit = totalAmount - cogs;

    const sale = {
      id,
      productId: product ? product.id : null,
      productName: product ? product.name : (saleData.productName || 'Uncatalogued Item'),
      quantity: qty,
      unit: saleData.unit || (product ? product.unit : 'unit'),
      unitPrice,
      totalAmount,
      costPrice,
      cogs,
      profit,
      paymentMethod: saleData.paymentMethod || 'CASH',
      customer: saleData.customer || 'Walk-in Customer',
      timestamp: saleData.timestamp || new Date().toISOString(),
      source: saleData.source || 'VOICE'
    };

    // 1. Deduct stock if catalog product
    if (product) {
      this.updateStock(product.id, -qty);
    }

    // 2. Add to sales list
    this.data.sales.unshift(sale);
    this.logAudit('SALE_RECORDED', `Sold ${sale.quantity} ${sale.unit} ${sale.productName} for ₹${sale.totalAmount}`);
    this.save();
    return sale;
  }

  // --- Purchase Transactions ---
  recordPurchase(purchaseData) {
    const id = 'pur_' + Date.now();
    let product = this.getProductById(purchaseData.productId);
    if (!product && purchaseData.productName) {
      product = this.findProductByName(purchaseData.productName);
    }

    const qty = Number(purchaseData.quantity) || 1;
    const unitCost = Number(purchaseData.unitCost) || (product ? product.costPrice : 0);
    const totalCost = purchaseData.totalCost ? Number(purchaseData.totalCost) : (qty * unitCost);

    // If product doesn't exist, auto-create it
    if (!product && purchaseData.productName) {
      product = this.addProduct({
        name: purchaseData.productName,
        category: purchaseData.category || 'General',
        unit: purchaseData.unit || 'kg',
        costPrice: unitCost,
        sellingPrice: Math.round(unitCost * 1.25),
        stock: 0
      });
    }

    const purchase = {
      id,
      supplierId: purchaseData.supplierId || null,
      supplierName: purchaseData.supplierName || 'General Supplier',
      productId: product ? product.id : null,
      productName: product ? product.name : purchaseData.productName,
      quantity: qty,
      unit: purchaseData.unit || (product ? product.unit : 'unit'),
      unitCost,
      totalCost,
      invoiceNo: purchaseData.invoiceNo || `INV-${Math.floor(1000 + Math.random() * 9000)}`,
      paymentStatus: purchaseData.paymentStatus || 'PAID',
      timestamp: purchaseData.timestamp || new Date().toISOString(),
      source: purchaseData.source || 'VOICE'
    };

    // Add stock
    if (product) {
      this.updateStock(product.id, qty);
      // optionally update latest purchase cost
      product.costPrice = unitCost;
    }

    this.data.purchases.unshift(purchase);
    this.logAudit('PURCHASE_RECORDED', `Purchased ${purchase.quantity} ${purchase.unit} ${purchase.productName} for ₹${purchase.totalCost}`);
    this.save();
    return purchase;
  }

  // --- Expense Transactions ---
  recordExpense(expenseData) {
    const id = 'exp_' + Date.now();
    const expense = {
      id,
      category: expenseData.category || 'Miscellaneous',
      amount: Number(expenseData.amount) || 0,
      description: expenseData.description || 'General expense',
      paidTo: expenseData.paidTo || 'Shop Expense',
      paymentMethod: expenseData.paymentMethod || 'CASH',
      timestamp: expenseData.timestamp || new Date().toISOString(),
      source: expenseData.source || 'VOICE'
    };

    this.data.expenses.unshift(expense);
    this.logAudit('EXPENSE_RECORDED', `Expense ₹${expense.amount} under ${expense.category}: ${expense.description}`);
    this.save();
    return expense;
  }

  // --- Financial Analytics & Formulas ---
  getFinancialSummary(days = 0) {
    // days = 0 means today. days = 7 means last 7 days. days = 30 means last 30 days.
    const now = new Date();
    const startOfPeriod = new Date();
    if (days === 0) {
      startOfPeriod.setHours(0, 0, 0, 0);
    } else {
      startOfPeriod.setDate(now.getDate() - days);
      startOfPeriod.setHours(0, 0, 0, 0);
    }

    const filteredSales = this.data.sales.filter(s => new Date(s.timestamp) >= startOfPeriod);
    const filteredPurchases = this.data.purchases.filter(p => new Date(p.timestamp) >= startOfPeriod);
    const filteredExpenses = this.data.expenses.filter(e => new Date(e.timestamp) >= startOfPeriod);

    // Revenue = Total Sales
    const revenue = filteredSales.reduce((acc, s) => acc + s.totalAmount, 0);

    // COGS = Cost of Goods Sold for these sales
    const cogs = filteredSales.reduce((acc, s) => acc + s.cogs, 0);

    // Gross Profit = Revenue - COGS
    const grossProfit = revenue - cogs;

    // Total Operating Expenses
    const totalExpenses = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);

    // Net Profit = Gross Profit - Operating Expenses
    const netProfit = grossProfit - totalExpenses;

    const totalPurchasesAmount = filteredPurchases.reduce((acc, p) => acc + p.totalCost, 0);

    const grossMarginPercent = revenue > 0 ? ((grossProfit / revenue) * 100).toFixed(1) : 0;
    const netMarginPercent = revenue > 0 ? ((netProfit / revenue) * 100).toFixed(1) : 0;

    return {
      periodDays: days,
      revenue,
      cogs,
      grossProfit,
      totalExpenses,
      netProfit,
      totalPurchasesAmount,
      grossMarginPercent,
      netMarginPercent,
      salesCount: filteredSales.length,
      purchasesCount: filteredPurchases.length,
      expensesCount: filteredExpenses.length
    };
  }

  getDailyTrend(days = 7) {
    const trend = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      
      const dayStart = new Date(d);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(d);
      dayEnd.setHours(23, 59, 59, 999);

      const daySales = this.data.sales.filter(s => {
        const t = new Date(s.timestamp);
        return t >= dayStart && t <= dayEnd;
      });
      const dayExpenses = this.data.expenses.filter(e => {
        const t = new Date(e.timestamp);
        return t >= dayStart && t <= dayEnd;
      });

      const revenue = daySales.reduce((acc, s) => acc + s.totalAmount, 0);
      const cogs = daySales.reduce((acc, s) => acc + s.cogs, 0);
      const grossProfit = revenue - cogs;
      const expenses = dayExpenses.reduce((acc, e) => acc + e.amount, 0);
      const netProfit = grossProfit - expenses;

      trend.push({
        date: dayStr,
        revenue,
        cogs,
        grossProfit,
        expenses,
        netProfit
      });
    }
    return trend;
  }

  getTopSellingProducts(limit = 5) {
    const map = {};
    this.data.sales.forEach(s => {
      const key = s.productName || 'Other';
      if (!map[key]) {
        map[key] = { name: key, quantity: 0, unit: s.unit, revenue: 0, profit: 0 };
      }
      map[key].quantity += s.quantity;
      map[key].revenue += s.totalAmount;
      map[key].profit += s.profit;
    });

    return Object.values(map)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, limit);
  }

  getExpenseCategoryBreakdown() {
    const map = {};
    this.data.expenses.forEach(e => {
      const cat = e.category || 'Other';
      map[cat] = (map[cat] || 0) + e.amount;
    });
    return map;
  }

  logAudit(action, details) {
    this.data.auditLog.unshift({
      id: 'aud_' + Date.now(),
      action,
      details,
      timestamp: new Date().toISOString()
    });
    if (this.data.auditLog.length > 50) {
      this.data.auditLog.pop();
    }
  }
}

// Global instance
window.vyapariDB = new VyapariDB();
