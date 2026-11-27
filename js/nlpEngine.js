/**
 * Vyapari AI - Natural Language Processing & Slot Extraction Engine
 * Enhanced with Hindi / Hinglish / English number word converters,
 * flexible kirana vocabulary, robust intent classification, and ambiguity safeguards.
 */

class VyapariNLPEngine {
  constructor() {
    // Number words mapping (English, Hindi phonetics, Devanagari)
    this.wordNumbers = {
      'one': 1, 'ek': 1, 'एक': 1, 'first': 1,
      'two': 2, 'do': 2, 'दो': 2,
      'three': 3, 'teen': 3, 'तीन': 3,
      'four': 4, 'chaar': 4, 'चार': 4,
      'five': 5, 'paanch': 5, 'पांच': 5, 'पाँच': 5,
      'six': 6, 'chhah': 6, 'che': 6, 'छह': 6,
      'seven': 7, 'saat': 7, 'सात': 7,
      'eight': 8, 'aath': 8, 'आठ': 8,
      'nine': 9, 'nau': 9, 'नौ': 9,
      'ten': 10, 'das': 10, 'दस': 10,
      'eleven': 11, 'gyarah': 11,
      'twelve': 12, 'barah': 12, 'barha': 12,
      'fifteen': 15, 'pandrah': 15,
      'twenty': 20, 'bees': 20, 'बीस': 20,
      'twentyfive': 25, 'pachis': 25, 'पच्चीस': 25,
      'thirty': 30, 'tees': 30, 'तीस': 30,
      'forty': 40, 'chalis': 40, 'चालीस': 40,
      'fifty': 50, 'pachaas': 50, 'pachas': 50, 'पचास': 50,
      'sixty': 60, 'saath': 60, 'saat': 60, 'साठ': 60,
      'seventy': 70, 'sattar': 70, 'सत्तर': 70,
      'eighty': 80, 'assi': 80, 'अस्सी': 80,
      'ninety': 90, 'nabbe': 90, 'नब्बे': 90,
      'hundred': 100, 'sau': 100, 'सौ': 100,
      'five hundred': 500, 'paanso': 500, 'paan sau': 500, 'पाँच सौ': 500,
      'thousand': 1000, 'hazaar': 1000, 'hazar': 1000, 'हजार': 1000,
      'fifteen hundred': 1500, 'pandrah sau': 1500
    };

    // Multilingual dictionary of common Kirana items mapped to canonical names
    this.productSynonyms = {
      'chawal': 'Basmati Rice (Chawal)',
      'rice': 'Basmati Rice (Chawal)',
      'चावल': 'Basmati Rice (Chawal)',
      'taandul': 'Basmati Rice (Chawal)',
      'biyyam': 'Basmati Rice (Chawal)',
      'akki': 'Basmati Rice (Chawal)',
      'atta': 'Aashirvaad Atta',
      'aata': 'Aashirvaad Atta',
      'flour': 'Aashirvaad Atta',
      'आटा': 'Aashirvaad Atta',
      'godhumai': 'Aashirvaad Atta',
      'cheeni': 'Sugar (Cheeni)',
      'shakar': 'Sugar (Cheeni)',
      'sugar': 'Sugar (Cheeni)',
      'चीनी': 'Sugar (Cheeni)',
      'sakhar': 'Sugar (Cheeni)',
      'panchadara': 'Sugar (Cheeni)',
      'sakkare': 'Sugar (Cheeni)',
      'dal': 'Toor Dal',
      'toor dal': 'Toor Dal',
      'tuvar': 'Toor Dal',
      'दाल': 'Toor Dal',
      'kandi pappu': 'Toor Dal',
      'oil': 'Fortune Sunflower Oil',
      'tel': 'Fortune Sunflower Oil',
      'तेल': 'Fortune Sunflower Oil',
      'telu': 'Fortune Sunflower Oil',
      'refined oil': 'Fortune Sunflower Oil',
      'namak': 'Tata Salt',
      'salt': 'Tata Salt',
      'नमक': 'Tata Salt',
      'uppu': 'Tata Salt',
      'meeth': 'Tata Salt',
      'doodh': 'Amul Taaza Milk',
      'milk': 'Amul Taaza Milk',
      'दूध': 'Amul Taaza Milk',
      'haalu': 'Amul Taaza Milk',
      'paalu': 'Amul Taaza Milk',
      'dood': 'Amul Taaza Milk',
      'butter': 'Amul Butter 100g',
      'makkhan': 'Amul Butter 100g',
      'बटर': 'Amul Butter 100g',
      'loni': 'Amul Butter 100g',
      'tea': 'Taj Mahal Tea 250g',
      'chai': 'Taj Mahal Tea 250g',
      'चाय': 'Taj Mahal Tea 250g',
      'chaipatti': 'Taj Mahal Tea 250g',
      'biscuit': 'Parle-G Biscuits',
      'parle g': 'Parle-G Biscuits',
      'parle-g': 'Parle-G Biscuits',
      'parle': 'Parle-G Biscuits',
      'maggi': 'Maggi Noodles 70g',
      'noodles': 'Maggi Noodles 70g',
      'मैगी': 'Maggi Noodles 70g',
      'surf': 'Surf Excel 1kg',
      'surf excel': 'Surf Excel 1kg',
      'sabun': 'Surf Excel 1kg',
      'detergent': 'Surf Excel 1kg',
      'pyaaz': 'Onion (Pyaaz)',
      'onion': 'Onion (Pyaaz)',
      'प्याज': 'Onion (Pyaaz)',
      'kanda': 'Onion (Pyaaz)',
      'ulli': 'Onion (Pyaaz)',
      'eerulli': 'Onion (Pyaaz)',
      'aloo': 'Potato (Aloo)',
      'potato': 'Potato (Aloo)',
      'आलू': 'Potato (Aloo)',
      'batata': 'Potato (Aloo)',
      'bangaladumpa': 'Potato (Aloo)',
      'alugadde': 'Potato (Aloo)'
    };

    // Units mapping
    this.unitSynonyms = {
      'kilo': 'kg',
      'kg': 'kg',
      'kilos': 'kg',
      'किलो': 'kg',
      'kilogram': 'kg',
      'packet': 'packet',
      'पैकेट': 'packet',
      'pkt': 'packet',
      'packets': 'packet',
      'peti': 'box',
      'पेटी': 'box',
      'box': 'box',
      'litre': 'litre',
      'लीटर': 'litre',
      'liter': 'litre',
      'ltr': 'litre',
      'litres': 'litre',
      'piece': 'piece',
      'पीस': 'piece',
      'pc': 'piece',
      'darjan': 'dozen',
      'दर्जन': 'dozen',
      'dozen': 'dozen'
    };

    // Expense Categories
    this.expenseKeywords = {
      'Electricity': ['electricity', 'bijli', 'current', 'light bill', 'power bill', 'vij', 'बिजली'],
      'Shop Rent': ['rent', 'kiraya', 'makan malik', 'dukan rent', 'bhaada', 'किराया'],
      'Transport': ['transport', 'auto', 'tempo', 'bhada', 'delivery', 'petrol', 'diesel', 'भाड़ा'],
      'Salary & Labour': ['salary', 'tankhwah', 'labour', 'majdoori', 'helper', 'chhotu', 'तनख्वाह', 'मजदूरी'],
      'Refreshments & Misc': ['chai', 'tea', 'nasta', 'snacks', 'safai', 'cleaning', 'misc', 'kharcha', 'चाय', 'नाश्ता']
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
    // Normalize word numbers to digits
    const normalized = this.normalizeWordNumbers(raw.toLowerCase());
    const clean = normalized.toLowerCase();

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
        // Smart fallback: if a known product is mentioned or price/qty is present, default to sale
        const prodMatch = this.extractProduct(clean);
        if (prodMatch) {
          return this.parseSale(raw, clean, language, true);
        }
        return {
          success: false,
          intent: 'AMBIGUOUS',
          rawText: raw,
          error: 'UNCLEAR_INTENT',
          message: 'Maaf kijiye, samajh nahi aaya. Aap bole: "5 kilo chawal 60 me becha", ya "Aaj kitna profit hua?".',
          speechResponse: 'Maaf kijiye, samajh nahi aaya. Kripya bikri, khareed ya munafa dobara bolein.'
        };
    }
  }

  normalizeWordNumbers(text) {
    let t = text;
    // Replace complex phrases first
    t = t.replace(/fifteen hundred|pandrah sau|पंद्रह सौ/gi, '1500');
    t = t.replace(/five hundred|paan sau|paanso|पाँच सौ/gi, '500');
    t = t.replace(/one thousand|ek hazaar|एक हजार/gi, '1000');

    // Replace individual number words
    for (const [word, num] of Object.entries(this.wordNumbers)) {
      const reg = new RegExp(`\\b${word}\\b`, 'gi');
      t = t.replace(reg, String(num));
    }
    return t;
  }

  detectIntent(text) {
    // Inventory queries
    if (text.includes('kitna') || text.includes('kitni') || text.includes('stock') || text.includes('bacha') || text.includes('left') || text.includes('how much') || text.includes('स्टॉक') || text.includes('बचा') || text.includes('कितना')) {
      if (text.includes('profit') || text.includes('munafa') || text.includes('fayda') || text.includes('kamai') || text.includes('मुनाफा')) {
        return 'PROFIT_QUERY';
      }
      return 'INVENTORY_QUERY';
    }

    // Profit queries
    if (text.includes('profit') || text.includes('munafa') || text.includes('fayda') || text.includes('kamai') || text.includes('loss') || text.includes('मुनाफा') || text.includes('कमाई')) {
      return 'PROFIT_QUERY';
    }

    // Report queries
    if (text.includes('report') || text.includes('hisab') || text.includes('summary') || text.includes('रिपोर्ट') || text.includes('हिसाब')) {
      if (!text.includes('becha') && !text.includes('kharida') && !text.includes('bill')) {
        return 'REPORT_QUERY';
      }
    }

    // Add Product
    if (text.includes('naya product') || text.includes('add product') || text.includes('naya item') || text.includes('item jodo') || text.includes('add item') || text.includes('नया')) {
      return 'ADD_PRODUCT';
    }

    // Expenses
    if (text.includes('bill') || text.includes('kiraya') || text.includes('rent') || text.includes('kharch') || text.includes('expense') || text.includes('kharcha') || text.includes('pay kiya') || text.includes('बिल') || text.includes('खर्च') || (text.includes('diya') && (text.includes('bijli') || text.includes('chai') || text.includes('light') || text.includes('petrol') || text.includes('salary')))) {
      return 'EXPENSE';
    }

    // Purchases
    if (text.includes('kharida') || text.includes('kharidi') || text.includes('bought') || text.includes('purchase') || text.includes('supplier') || text.includes('wholesaler') || text.includes('mangaaya') || text.includes('mangwaya') || text.includes('aaya') || text.includes('खरीदा') || text.includes('खरीदी')) {
      return 'PURCHASE';
    }

    // Sales (Sell, Becha, Sold, Diya, Maaride, Vikla, Ammanu)
    if (text.includes('becha') || text.includes('bechi') || text.includes('sold') || text.includes('sell') || text.includes('diya') || text.includes('vikla') || text.includes('ammanu') || text.includes('maaride') || text.includes('बेचा') || text.includes('बेची') || text.includes('बिक्री')) {
      return 'SALE';
    }

    // Help
    if (text.includes('madad') || text.includes('help') || text.includes('kaise use') || text.includes('kaise chalaye') || text.includes('support') || text.includes('मदद')) {
      return 'HELP_QUERY';
    }

    return 'UNKNOWN';
  }

  // --- Entity Extraction Helpers ---
  extractNumbers(text) {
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
    return 'kg'; // default
  }

  // --- Specific Parsers ---
  parseSale(raw, clean, language, isFallback = false) {
    const prodMatch = this.extractProduct(clean);
    const numbers = this.extractNumbers(clean);
    const unit = this.extractUnit(clean);

    let quantity = 1;
    let unitPrice = 0;
    let totalAmount = 0;

    let existingProd = null;
    if (prodMatch && window.vyapariDB) {
      existingProd = window.vyapariDB.findProductByName(prodMatch.name);
    }

    if (numbers.length >= 2) {
      quantity = numbers[0];
      unitPrice = numbers[1];
      totalAmount = quantity * unitPrice;
    } else if (numbers.length === 1) {
      if (clean.includes('kilo') || clean.includes('kg') || clean.includes('packet') || clean.includes('litre')) {
        quantity = numbers[0];
        unitPrice = existingProd ? existingProd.sellingPrice : 50;
        totalAmount = quantity * unitPrice;
      } else {
        totalAmount = numbers[0];
        unitPrice = totalAmount;
      }
    } else if (existingProd) {
      // Default 1 unit if no numbers mentioned
      quantity = 1;
      unitPrice = existingProd.sellingPrice;
      totalAmount = unitPrice;
    }

    const prodName = prodMatch ? prodMatch.name : 'Kirana Item';
    if (!prodMatch && numbers.length === 0) {
      return {
        success: false,
        intent: 'SALE',
        rawText: raw,
        error: 'MISSING_PRODUCT',
        message: 'Kaunsa saaman becha hai? Kripya product ka naam bolein (e.g. Chawal, Dal, Atta).',
        speechResponse: 'Kaunsa saaman becha hai? Product ka naam batayein.'
      };
    }

    if (unitPrice === 0) {
      unitPrice = existingProd ? existingProd.sellingPrice : 60;
      totalAmount = quantity * unitPrice;
    }

    return {
      success: true,
      intent: 'SALE',
      requiresConfirmation: true,
      rawText: raw,
      data: {
        productId: existingProd ? existingProd.id : null,
        productName: prodName,
        quantity,
        unit,
        unitPrice,
        totalAmount: totalAmount || (quantity * unitPrice),
        costPrice: existingProd ? existingProd.costPrice : Math.round(unitPrice * 0.8),
        paymentMethod: clean.includes('upi') || clean.includes('online') ? 'UPI' : 'CASH',
        customer: 'Walk-in Customer',
        source: 'VOICE'
      },
      previewTitle: 'Bikri Ki Pushti (Confirm Sale)',
      message: `Bikri: ${quantity} ${unit} ${prodName} ₹${totalAmount || (quantity * unitPrice)} me. Kripya confirm karein.`,
      speechResponse: `${quantity} ${unit} ${prodName}, kul ${totalAmount || (quantity * unitPrice)} rupaye. Kya darj karein?`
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
    } else {
      unitCost = existingProd ? existingProd.costPrice : 50;
      totalCost = quantity * unitCost;
    }

    const prodName = prodMatch ? prodMatch.name : 'Purchased Goods';
    const supplier = clean.includes('sharma') ? 'Sharma Wholesalers' : (clean.includes('gupta') ? 'Gupta Dairy Agency' : 'Delhi Mandi Supplier');

    return {
      success: true,
      intent: 'PURCHASE',
      requiresConfirmation: true,
      rawText: raw,
      data: {
        productId: existingProd ? existingProd.id : null,
        productName: prodName,
        supplierName: supplier,
        quantity,
        unit,
        unitCost: unitCost || 50,
        totalCost: totalCost || (quantity * 50),
        paymentStatus: 'PAID',
        source: 'VOICE'
      },
      previewTitle: 'Khareed Ki Pushti (Confirm Purchase)',
      message: `${supplier} se ${quantity} ${unit} ${prodName} ₹${totalCost}. Kya stock badhayein?`,
      speechResponse: `${quantity} ${unit} ${prodName} khareed darj karein?`
    };
  }

  parseExpense(raw, clean, language) {
    const numbers = this.extractNumbers(clean);
    let amount = numbers.length > 0 ? numbers[0] : 0;

    // Determine category
    let category = 'Refreshments & Misc';
    for (const [cat, keywords] of Object.entries(this.expenseKeywords)) {
      if (keywords.some(kw => clean.includes(kw))) {
        category = cat;
        break;
      }
    }

    if (amount <= 0) {
      amount = category === 'Electricity' ? 1500 : (category === 'Shop Rent' ? 8000 : 150);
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

    const speech = `${periodLabel} aapki kul bikri ${summary.revenue} rupaye hui, aur shuddh munafa ${summary.netProfit} rupaye hua hai.`;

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
      speechResponse: `${periodLabel} ki vyapar report open kar di gayi hai.`
    };
  }

  parseAddProduct(raw, clean, language) {
    const numbers = this.extractNumbers(clean);
    const unit = this.extractUnit(clean);
    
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
      message: 'Vyapari AI me aap aawaz se Bikri, Khareed, Kharcha, Stock aur Munafa manage kar sakte hain.',
      speechResponse: 'Help section open kar diya gaya hai. Aap kisi bhi feature ki jankari yahan dekh sakte hain.'
    };
  }
}

window.vyapariNLP = new VyapariNLPEngine();
