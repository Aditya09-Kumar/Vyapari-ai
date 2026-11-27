/**
 * Vyapari AI - Natural Language Processing & Slot Extraction Engine
 * Handles multilingual intent detection, entity extraction (product, qty, price, category),
 * validation, ambiguity checks, and financial confirmation packaging.
 */

class VyapariNLPEngine {
  constructor() {
    // Multilingual dictionary of common Kirana items mapped to canonical names
    this.productSynonyms = {
      'chawal': 'Basmati Rice (Chawal)',
      'rice': 'Basmati Rice (Chawal)',
      'taandul': 'Basmati Rice (Chawal)', // Marathi
      'biyyam': 'Basmati Rice (Chawal)', // Telugu
      'akki': 'Basmati Rice (Chawal)', // Kannada
      'atta': 'Aashirvaad Atta',
      'aata': 'Aashirvaad Atta',
      'flour': 'Aashirvaad Atta',
      'godhumai': 'Aashirvaad Atta',
      'cheeni': 'Sugar (Cheeni)',
      'shakar': 'Sugar (Cheeni)',
      'sugar': 'Sugar (Cheeni)',
      'sakhar': 'Sugar (Cheeni)', // Marathi
      'panchadara': 'Sugar (Cheeni)', // Telugu
      'sakkare': 'Sugar (Cheeni)', // Kannada
      'dal': 'Toor Dal',
      'toor dal': 'Toor Dal',
      'tuvar': 'Toor Dal',
      'kandi pappu': 'Toor Dal', // Telugu
      'oil': 'Fortune Sunflower Oil',
      'tel': 'Fortune Sunflower Oil',
      'telu': 'Fortune Sunflower Oil',
      'refined oil': 'Fortune Sunflower Oil',
      'namak': 'Tata Salt',
      'salt': 'Tata Salt',
      'uppu': 'Tata Salt', // Telugu / Kannada
      'meeth': 'Tata Salt', // Marathi
      'doodh': 'Amul Taaza Milk',
      'milk': 'Amul Taaza Milk',
      'haalu': 'Amul Taaza Milk', // Kannada
      'paalu': 'Amul Taaza Milk', // Telugu
      'dood': 'Amul Taaza Milk',
      'butter': 'Amul Butter 100g',
      'makkhan': 'Amul Butter 100g',
      'loni': 'Amul Butter 100g',
      'tea': 'Taj Mahal Tea 250g',
      'chai': 'Taj Mahal Tea 250g',
      'chaipatti': 'Taj Mahal Tea 250g',
      'biscuit': 'Parle-G Biscuits',
      'parle g': 'Parle-G Biscuits',
      'parle-g': 'Parle-G Biscuits',
      'maggi': 'Maggi Noodles 70g',
      'noodles': 'Maggi Noodles 70g',
      'surf': 'Surf Excel 1kg',
      'surf excel': 'Surf Excel 1kg',
      'sabun': 'Surf Excel 1kg',
      'detergent': 'Surf Excel 1kg',
      'pyaaz': 'Onion (Pyaaz)',
      'onion': 'Onion (Pyaaz)',
      'kanda': 'Onion (Pyaaz)', // Marathi
      'ulli': 'Onion (Pyaaz)', // Telugu
      'eerulli': 'Onion (Pyaaz)', // Kannada
      'aloo': 'Potato (Aloo)',
      'potato': 'Potato (Aloo)',
      'batata': 'Potato (Aloo)', // Marathi
      'bangaladumpa': 'Potato (Aloo)', // Telugu
      'alugadde': 'Potato (Aloo)' // Kannada
    };

    // Units mapping
    this.unitSynonyms = {
      'kilo': 'kg',
      'kg': 'kg',
      'kilos': 'kg',
      'kilogram': 'kg',
      'packet': 'packet',
      'pkt': 'packet',
      'packets': 'packet',
      'peti': 'box',
      'box': 'box',
      'litre': 'litre',
      'liter': 'litre',
      'ltr': 'litre',
      'litres': 'litre',
      'piece': 'piece',
      'pc': 'piece',
      'darjan': 'dozen',
      'dozen': 'dozen'
    };

    // Expense Categories
    this.expenseKeywords = {
      'Electricity': ['electricity', 'bijli', 'current', 'light bill', 'power bill', 'vij'],
      'Shop Rent': ['rent', 'kiraya', 'makan malik', 'dukan rent', 'bhaada'],
      'Transport': ['transport', 'auto', 'tempo', 'bhada', 'delivery', 'petrol', 'diesel'],
      'Salary & Labour': ['salary', 'tankhwah', 'labour', 'majdoori', 'helper', 'chhotu'],
      'Refreshments & Misc': ['chai', 'tea', 'nasta', 'snacks', 'safai', 'cleaning', 'misc', 'kharcha']
    };
  }

  /**
   * Main entry point to process a voice or text utterance
   */
  processUtterance(text, language = 'hi-IN') {
    if (!text || text.trim().length === 0) {
      return {
        success: false,
        intent: 'UNKNOWN',
        error: 'NO_SPEECH',
        message: 'Koi aawaz nahi suni gayi. Kripya dobara bolein (No speech detected. Please speak again).'
      };
    }

    const raw = text.trim();
    const clean = raw.toLowerCase();

    // 1. Detect Intent
    const intent = this.detectIntent(clean);

    // 2. Route to specialized intent extractor
    switch (intent) {
      case 'SALE':
        return this.parseSale(raw, clean, language);
      case 'PURCHASE':
        return this.parsePurchase(raw, clean, language);
      case 'EXPENSE':
        return this.parseExpense(raw, clean, language);
      case 'INVENTORY_QUERY':
        return this.parseInventoryQuery(raw, clean, language);
      case 'PROFIT_QUERY':
        return this.parseProfitQuery(raw, clean, language);
      case 'REPORT_QUERY':
        return this.parseReportQuery(raw, clean, language);
      case 'ADD_PRODUCT':
        return this.parseAddProduct(raw, clean, language);
      case 'HELP_QUERY':
        return this.parseHelpQuery(raw, clean, language);
      default:
        // Attempt fallback extraction: if numbers and product match, default to sale preview
        const fallbackSale = this.parseSale(raw, clean, language, true);
        if (fallbackSale.success) {
          return fallbackSale;
        }
        return {
          success: false,
          intent: 'AMBIGUOUS',
          rawText: raw,
          error: 'UNCLEAR_INTENT',
          message: 'Maaf kijiye, samajh nahi aaya. Aap sale ("5kg chawal 60 me becha"), khareed ("toor dal kharidi"), ya kharcha ("bijli bill 1500") bol sakte hain.',
          speechResponse: 'Maaf kijiye, samajh nahi aaya. Kripya sale, purchase ya kharch ka hisab dobara bolein.'
        };
    }
  }

  detectIntent(text) {
    // Inventory queries
    if (text.includes('kitna') || text.includes('kitni') || text.includes('stock') || text.includes('bacha') || text.includes('left') || text.includes('how much') || text.includes('enta') || text.includes('eshtu')) {
      if (text.includes('profit') || text.includes('munafa') || text.includes('fayda') || text.includes('kamai')) {
        return 'PROFIT_QUERY';
      }
      return 'INVENTORY_QUERY';
    }

    // Profit queries
    if (text.includes('profit') || text.includes('munafa') || text.includes('fayda') || text.includes('kamai') || text.includes('loss') || text.includes('labham')) {
      return 'PROFIT_QUERY';
    }

    // Report queries
    if (text.includes('report') || text.includes('hisab') || text.includes('summary') || text.includes('dikhao') || text.includes('batao') && (text.includes('aaj') || text.includes('hafte') || text.includes('today') || text.includes('week'))) {
      if (!text.includes('becha') && !text.includes('kharida') && !text.includes('bill')) {
        return 'REPORT_QUERY';
      }
    }

    // Add Product
    if (text.includes('naya product') || text.includes('add product') || text.includes('naya item') || text.includes('item jodo') || text.includes('add item')) {
      return 'ADD_PRODUCT';
    }

    // Expenses
    if (text.includes('bill') || text.includes('kiraya') || text.includes('rent') || text.includes('kharch') || text.includes('expense') || text.includes('kharcha') || text.includes('pay kiya') || text.includes('diya') && (text.includes('bijli') || text.includes('chai') || text.includes('light') || text.includes('petrol') || text.includes('salary'))) {
      return 'EXPENSE';
    }

    // Purchases
    if (text.includes('kharida') || text.includes('kharidi') || text.includes('bought') || text.includes('purchase') || text.includes('supplier') || text.includes('wholesaler') || text.includes('mangaaya') || text.includes('mangwaya') || text.includes('aaya')) {
      return 'PURCHASE';
    }

    // Sales (Sell, Becha, Sold, Diya, Maaride, Vikla, Ammanu)
    if (text.includes('becha') || text.includes('bechi') || text.includes('sold') || text.includes('sell') || text.includes('diya') || text.includes('vikla') || text.includes('ammanu') || text.includes('maaride')) {
      return 'SALE';
    }

    // Help
    if (text.includes('madad') || text.includes('help') || text.includes('kaise use') || text.includes('kaise chalaye') || text.includes('support')) {
      return 'HELP_QUERY';
    }

    return 'UNKNOWN';
  }

  // --- Entity Extraction Helpers ---
  extractNumbers(text) {
    // Matches integer or decimals
    const matches = text.match(/\d+(\.\d+)?/g);
    if (!matches) return [];
    return matches.map(Number);
  }

  extractProduct(text) {
    // 1. Direct match with productSynonyms
    for (const [key, canonical] of Object.entries(this.productSynonyms)) {
      if (text.includes(key)) {
        return { name: canonical, matchedKeyword: key };
      }
    }

    // 2. Check against existing catalog items in DB
    if (window.vyapariDB) {
      const dbProd = window.vyapariDB.findProductByName(text);
      if (dbProd) {
        return { name: dbProd.name, matchedKeyword: dbProd.name };
      }
    }

    return null;
  }

  extractUnit(text) {
    for (const [key, val] of Object.entries(this.unitSynonyms)) {
      if (text.includes(key)) {
        return val;
      }
    }
    return 'kg'; // sensible kirana default
  }

  // --- Specific Parsers ---
  parseSale(raw, clean, language, isFallback = false) {
    const prodMatch = this.extractProduct(clean);
    const numbers = this.extractNumbers(clean);
    const unit = this.extractUnit(clean);

    let quantity = 1;
    let unitPrice = 0;
    let totalAmount = 0;

    // Check existing catalog for standard price
    let existingProd = null;
    if (prodMatch && window.vyapariDB) {
      existingProd = window.vyapariDB.findProductByName(prodMatch.name);
    }

    if (numbers.length >= 2) {
      // E.g. "5 kilo chawal 60 rupaye" -> qty: 5, price: 60
      quantity = numbers[0];
      unitPrice = numbers[1];
      totalAmount = quantity * unitPrice;
    } else if (numbers.length === 1) {
      // Could be either total or quantity
      if (clean.includes('kilo') || clean.includes('kg') || clean.includes('packet') || clean.includes('litre')) {
        quantity = numbers[0];
        unitPrice = existingProd ? existingProd.sellingPrice : 0;
        totalAmount = quantity * unitPrice;
      } else {
        totalAmount = numbers[0];
        unitPrice = totalAmount;
      }
    }

    if (!prodMatch) {
      return {
        success: false,
        intent: 'SALE',
        rawText: raw,
        error: 'MISSING_PRODUCT',
        message: 'Kaunsa saaman becha hai? Kripya product ka naam bolein (e.g. Chawal, Dal, Atta).',
        speechResponse: 'Kaunsa saaman becha hai? Product ka naam batayein.'
      };
    }

    if (unitPrice === 0 && totalAmount === 0 && !existingProd) {
      return {
        success: false,
        intent: 'SALE',
        rawText: raw,
        productName: prodMatch.name,
        quantity,
        unit,
        error: 'MISSING_PRICE',
        message: `${prodMatch.name} kis rate par becha? Kripya daam bolein (e.g. 60 rupaye kilo).`,
        speechResponse: `${prodMatch.name} ka rate kya hai?`
      };
    }

    if (unitPrice === 0 && existingProd) {
      unitPrice = existingProd.sellingPrice;
      totalAmount = quantity * unitPrice;
    }

    // Package for confirmation modal
    return {
      success: true,
      intent: 'SALE',
      requiresConfirmation: true,
      rawText: raw,
      data: {
        productId: existingProd ? existingProd.id : null,
        productName: prodMatch.name,
        quantity,
        unit,
        unitPrice,
        totalAmount: totalAmount || (quantity * unitPrice),
        costPrice: existingProd ? existingProd.costPrice : Math.round(unitPrice * 0.8),
        paymentMethod: clean.includes('upi') || clean.includes('online') || clean.includes('phonepe') || clean.includes('paytm') ? 'UPI' : 'CASH',
        customer: clean.includes('ramesh') ? 'Ramesh' : (clean.includes('verma') ? 'Verma Ji' : 'Walk-in Customer'),
        source: 'VOICE'
      },
      previewTitle: 'Bikri Ki Pushti (Confirm Sale)',
      message: `Kya aap ${quantity} ${unit} ${prodMatch.name} ₹${totalAmount || (quantity * unitPrice)} me darj karna chahte hain?`,
      speechResponse: `${quantity} ${unit} ${prodMatch.name}, kul ${totalAmount || (quantity * unitPrice)} rupaye. Kya darj karein?`
    };
  }

  parsePurchase(raw, clean, language) {
    const prodMatch = this.extractProduct(clean);
    const numbers = this.extractNumbers(clean);
    const unit = this.extractUnit(clean);

    let quantity = 10;
    let unitCost = 0;
    let totalCost = 0;

    let existingProd = null;
    if (prodMatch && window.vyapariDB) {
      existingProd = window.vyapariDB.findProductByName(prodMatch.name);
    }

    if (numbers.length >= 2) {
      quantity = numbers[0];
      unitCost = numbers[1];
      totalCost = quantity * unitCost;
    } else if (numbers.length === 1) {
      totalCost = numbers[0];
      unitCost = existingProd ? existingProd.costPrice : totalCost / quantity;
    }

    if (!prodMatch) {
      return {
        success: false,
        intent: 'PURCHASE',
        rawText: raw,
        error: 'MISSING_PRODUCT',
        message: 'Kaunsa maal kharida hai? Kripya product ka naam batayein.',
        speechResponse: 'Kaunsa maal kharida hai? Naam batayein.'
      };
    }

    const supplier = clean.includes('sharma') ? 'Sharma Wholesalers' : (clean.includes('gupta') ? 'Gupta Dairy Agency' : 'Delhi Mandi Supplier');

    return {
      success: true,
      intent: 'PURCHASE',
      requiresConfirmation: true,
      rawText: raw,
      data: {
        productId: existingProd ? existingProd.id : null,
        productName: prodMatch.name,
        supplierName: supplier,
        quantity,
        unit,
        unitCost: unitCost || (existingProd ? existingProd.costPrice : 50),
        totalCost: totalCost || (quantity * (unitCost || 50)),
        paymentStatus: 'PAID',
        source: 'VOICE'
      },
      previewTitle: 'Khareed Ki Pushti (Confirm Purchase)',
      message: `${supplier} se ${quantity} ${unit} ${prodMatch.name} ₹${totalCost || (quantity * (unitCost || 50))} me kharida. Kya stock badhayein?`,
      speechResponse: `${quantity} ${unit} ${prodMatch.name} khareed darj karein?`
    };
  }

  parseExpense(raw, clean, language) {
    const numbers = this.extractNumbers(clean);
    const amount = numbers.length > 0 ? numbers[0] : 0;

    if (amount <= 0) {
      return {
        success: false,
        intent: 'EXPENSE',
        rawText: raw,
        error: 'MISSING_AMOUNT',
        message: 'Kitna kharcha hua? Kripya amount bolein (e.g. 1500 rupaye).',
        speechResponse: 'Kharch ki rashi kitni hai?'
      };
    }

    // Determine category
    let category = 'Refreshments & Misc';
    for (const [cat, keywords] of Object.entries(this.expenseKeywords)) {
      if (keywords.some(kw => clean.includes(kw))) {
        category = cat;
        break;
      }
    }

    let description = raw;
    if (category === 'Electricity') description = 'Electricity Bill (Bijli Bill)';
    if (category === 'Shop Rent') description = 'Shop Rent (Dukan Kiraya)';
    if (category === 'Transport') description = 'Transport / Delivery Auto';

    return {
      success: true,
      intent: 'EXPENSE',
      requiresConfirmation: true,
      rawText: raw,
      data: {
        category,
        amount,
        description,
        paymentMethod: clean.includes('cash') ? 'CASH' : 'UPI',
        paidTo: category,
        source: 'VOICE'
      },
      previewTitle: 'Kharcha Pushti (Confirm Expense)',
      message: `₹${amount} ka ${category} kharcha record karna chahte hain?`,
      speechResponse: `${category} ke liye ${amount} rupaye ka kharch darj karein?`
    };
  }

  parseInventoryQuery(raw, clean, language) {
    const prodMatch = this.extractProduct(clean);

    if (clean.includes('low') || clean.includes('kam') || clean.includes('khatam')) {
      const lowStock = window.vyapariDB.getLowStockProducts();
      if (lowStock.length === 0) {
        return {
          success: true,
          intent: 'INVENTORY_QUERY',
          rawText: raw,
          message: 'Badhai ho! Saara stock theek hai, koi bhi item low stock nahi hai.',
          speechResponse: 'Aapke sabhi item stock me hain, koi item kam nahi hai.'
        };
      }
      const names = lowStock.map(p => `${p.name} (${p.stock} ${p.unit})`).join(', ');
      return {
        success: true,
        intent: 'INVENTORY_QUERY',
        rawText: raw,
        message: `In items ka stock kam hai: ${names}`,
        speechResponse: `Aapke paas ${lowStock.length} items ka stock kam hai: ${lowStock[0].name}. Kripya naya stock order karein.`
      };
    }

    if (!prodMatch) {
      return {
        success: false,
        intent: 'INVENTORY_QUERY',
        rawText: raw,
        message: 'Aap kis item ka stock janna chahte hain? (e.g. Chawal, Dal, Doodh)',
        speechResponse: 'Aap kis product ka stock dekhna chahte hain?'
      };
    }

    const prod = window.vyapariDB.findProductByName(prodMatch.name);
    if (!prod) {
      return {
        success: true,
        intent: 'INVENTORY_QUERY',
        rawText: raw,
        message: `${prodMatch.name} aapke catalog me darj nahi hai.`,
        speechResponse: `${prodMatch.name} aapke catalog me nahi mila.`
      };
    }

    const isLow = prod.stock <= prod.minStock;
    const alertMsg = isLow ? ' (Alert: Stock kam hai, reorder karein!)' : '';

    return {
      success: true,
      intent: 'INVENTORY_QUERY',
      rawText: raw,
      data: prod,
      message: `Aapke paas ${prod.name} ka kul ${prod.stock} ${prod.unit} bacha hai.${alertMsg}`,
      speechResponse: `Aapke paas ${prod.name} ka kul ${prod.stock} ${prod.unit} bacha hai.`
    };
  }

  parseProfitQuery(raw, clean, language) {
    const isWeek = clean.includes('hafte') || clean.includes('week') || clean.includes('7');
    const isMonth = clean.includes('mahina') || clean.includes('month') || clean.includes('30');
    
    let days = 0; // today
    let periodLabel = 'Aaj';
    if (isWeek) { days = 7; periodLabel = 'Pichhle 7 din'; }
    if (isMonth) { days = 30; periodLabel = 'Is mahine'; }

    const summary = window.vyapariDB.getFinancialSummary(days);

    const message = `${periodLabel} ka hisab:
• Kul Bikri (Revenue): ₹${summary.revenue}
• Maal Ki Lagat (COGS): ₹${summary.cogs}
• Sakal Munafa (Gross Profit): ₹${summary.grossProfit} (${summary.grossMarginPercent}%)
• Dukan Kharch (Expenses): ₹${summary.totalExpenses}
• Shuddh Munafa (Net Profit): ₹${summary.netProfit} (${summary.netMarginPercent}%)`;

    const speech = `${periodLabel} aapki kul bikri ${summary.revenue} rupaye hui, aur shuddh munafa ya net profit ${summary.netProfit} rupaye hua hai.`;

    return {
      success: true,
      intent: 'PROFIT_QUERY',
      rawText: raw,
      data: summary,
      message,
      speechResponse: speech
    };
  }

  parseReportQuery(raw, clean, language) {
    const isWeek = clean.includes('hafte') || clean.includes('week');
    const days = isWeek ? 7 : 0;
    const periodLabel = isWeek ? 'Hafte' : 'Aaj';
    const summary = window.vyapariDB.getFinancialSummary(days);

    return {
      success: true,
      intent: 'REPORT_QUERY',
      rawText: raw,
      data: summary,
      action: 'NAVIGATE_REPORTS',
      message: `${periodLabel} ki report taiyaar hai. Bikri ₹${summary.revenue}, Kharch ₹${summary.totalExpenses}, Net Profit ₹${summary.netProfit}. Niche report kholi gayi hai.`,
      speechResponse: `${periodLabel} ki vyapar report screen par open kar di gayi hai.`
    };
  }

  parseAddProduct(raw, clean, language) {
    const numbers = this.extractNumbers(clean);
    const unit = this.extractUnit(clean);
    
    // Extract item name between "add" and number
    let name = 'New Kirana Item';
    const cleanLower = clean.replace('naya product', '').replace('naya item', '').replace('add product', '').replace('add item', '');
    const tokens = cleanLower.split(/\d+/)[0].trim();
    if (tokens.length > 2) {
      name = tokens.charAt(0).toUpperCase() + tokens.slice(1);
    }

    const cost = numbers.length > 0 ? numbers[0] : 100;
    const sell = numbers.length > 1 ? numbers[1] : Math.round(cost * 1.25);
    const stock = numbers.length > 2 ? numbers[2] : 20;

    return {
      success: true,
      intent: 'ADD_PRODUCT',
      requiresConfirmation: true,
      rawText: raw,
      data: {
        name,
        category: 'General Kirana',
        unit,
        costPrice: cost,
        sellingPrice: sell,
        stock,
        minStock: 5
      },
      previewTitle: 'Naya Item Jodein (Confirm Add Product)',
      message: `Kya aap "${name}" (Stock: ${stock} ${unit}, Cost: ₹${cost}, MRP: ₹${sell}) catalog me jodna chahte hain?`,
      speechResponse: `Naya item ${name} catalog me jodna chahte hain?`
    };
  }

  parseHelpQuery(raw, clean, language) {
    return {
      success: true,
      intent: 'HELP_QUERY',
      rawText: raw,
      action: 'NAVIGATE_HELP',
      message: 'Vyapari AI me aap aawaz se Bikri, Khareed, Kharcha, Stock aur Munafa manage kar sakte hain. Help center khola gaya hai.',
      speechResponse: 'Help section open kar diya gaya hai. Aap kisi bhi feature ki jankari yahan dekh sakte hain.'
    };
  }
}

window.vyapariNLP = new VyapariNLPEngine();
