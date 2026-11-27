/**
 * Vyapari AI - Main Application Controller
 * Connects UI, DB, Voice Engine, NLP, Charts, and Confirmation Workflows.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- UI References ---
  const navTabs = document.querySelectorAll('.nav-tab');
  const tabContents = document.querySelectorAll('.tab-content');
  const languageSelect = document.getElementById('languageSelect');
  const toggleAudioBtn = document.getElementById('toggleAudioBtn');
  const audioIcon = document.getElementById('audioIcon');
  const resetDemoBtn = document.getElementById('resetDemoBtn');

  // Voice Hub elements
  const mainMicBtn = document.getElementById('mainMicBtn');
  const mainMicIcon = document.getElementById('mainMicIcon');
  const voiceWaveCanvas = document.getElementById('voiceWaveCanvas');
  const voiceStatusBadge = document.getElementById('voiceStatusBadge');
  const micStateText = document.getElementById('micStateText');
  const liveTranscriptText = document.getElementById('liveTranscriptText');
  const aiResponseBox = document.getElementById('aiResponseBox');
  const aiResponseText = document.getElementById('aiResponseText');
  const speechConfidence = document.getElementById('speechConfidence');
  const textFallbackInput = document.getElementById('textFallbackInput');
  const sendTextInputBtn = document.getElementById('sendTextInputBtn');
  const voiceChips = document.querySelectorAll('.voice-chip');

  // Confirmation Modal elements
  const confirmationModal = document.getElementById('confirmationModal');
  const closeConfirmModalBtn = document.getElementById('closeConfirmModalBtn');
  const cancelConfirmModalBtn = document.getElementById('cancelConfirmModalBtn');
  const executeConfirmModalBtn = document.getElementById('executeConfirmModalBtn');
  const modalTitle = document.getElementById('modalTitle');
  const modalSubtitle = document.getElementById('modalSubtitle');
  const modalUtterance = document.getElementById('modalUtterance');
  const confirmProductName = document.getElementById('confirmProductName');
  const confirmQuantity = document.getElementById('confirmQuantity');
  const confirmUnit = document.getElementById('confirmUnit');
  const confirmUnitPrice = document.getElementById('confirmUnitPrice');
  const confirmTotalAmount = document.getElementById('confirmTotalAmount');
  const modalProfitEstimate = document.getElementById('modalProfitEstimate');

  // Chart instances
  let trendChartInstance = null;
  let expenseChartInstance = null;

  // Active Pending Transaction for Confirmation
  let pendingTransaction = null;

  // --- Initialize Engines ---
  if (window.vyapariVoice) {
    window.vyapariVoice.attachCanvas(voiceWaveCanvas);
    
    // Voice State Changes
    window.vyapariVoice.onStateChange = (state) => {
      if (state === 'LISTENING') {
        mainMicBtn.classList.add('mic-active-pulse');
        mainMicBtn.classList.remove('from-brand-800', 'via-brand-600', 'to-emerald-400');
        mainMicBtn.classList.add('from-rose-600', 'to-rose-500');
        voiceStatusBadge.textContent = 'Listening... Bolte Rahiye';
        micStateText.textContent = '🎙️ Vyapari AI sun raha hai... Bolna band karne par automatically process hoga';
        speechConfidence.textContent = 'Recording...';
        speechConfidence.className = 'text-[10px] text-rose-600 font-semibold bg-rose-50 px-2 py-0.5 rounded animate-pulse';
      } else {
        mainMicBtn.classList.remove('mic-active-pulse');
        mainMicBtn.classList.remove('from-rose-600', 'to-rose-500');
        mainMicBtn.classList.add('from-brand-800', 'via-brand-600', 'to-emerald-400');
        voiceStatusBadge.textContent = 'Awaaz Taiyaar Hai • Tap Mic To Speak';
        micStateText.textContent = 'Mic icon par dabayein aur bolna shuru karein';
        speechConfidence.textContent = 'AI Ready';
        speechConfidence.className = 'text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded';
      }
    };

    // Live Transcript updates UI in real-time
    window.vyapariVoice.onTranscriptUpdate = ({ interim, final, isFinal }) => {
      if (final || interim) {
        liveTranscriptText.textContent = `"${final || interim}..."`;
      }
    };

    // Process speech only when user finishes speaking (silence or stopped mic)
    window.vyapariVoice.onSpeechComplete = (finalUtterance) => {
      console.log('Voice Utterance Complete:', finalUtterance);
      liveTranscriptText.textContent = `"${finalUtterance}"`;
      handleProcessSpeech(finalUtterance);
    };

    window.vyapariVoice.onError = (err) => {
      console.warn('Voice Engine Error:', err);
      showToast(`Mic Notice: ${err}. Please allow microphone or use text input.`, 'warn');
    };
  }

  // --- Tab Navigation ---
  navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      switchTab(target);
    });
  });

  function switchTab(tabName) {
    navTabs.forEach(t => {
      if (t.getAttribute('data-tab') === tabName) {
        t.className = 'nav-tab active-tab flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-brand-700 bg-brand-50 border border-brand-200';
      } else {
        t.className = 'nav-tab flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors';
      }
    });

    tabContents.forEach(c => {
      if (c.id === `tab-${tabName}`) {
        c.classList.remove('hidden');
      } else {
        c.classList.add('hidden');
      }
    });

    // Refresh charts if dashboard, expenses, or profit tab
    if (tabName === 'dashboard') {
      setTimeout(renderTrendChart, 50);
    } else if (tabName === 'expenses') {
      setTimeout(renderExpenseChart, 50);
    }
  }

  // --- Voice Controls ---
  mainMicBtn.addEventListener('click', () => {
    if (window.vyapariVoice) {
      window.vyapariVoice.toggleListening();
    }
  });

  // Language Dropdown
  languageSelect.addEventListener('change', (e) => {
    const lang = e.target.value;
    if (window.vyapariVoice) {
      window.vyapariVoice.setLanguage(lang);
    }
    showToast(`Language switched to ${e.target.options[e.target.selectedIndex].text}`, 'info');
  });

  // Audio Mute Toggle
  toggleAudioBtn.addEventListener('click', () => {
    if (window.vyapariVoice) {
      const isMuted = window.vyapariVoice.toggleMute();
      if (isMuted) {
        audioIcon.setAttribute('data-lucide', 'volume-x');
        toggleAudioBtn.classList.add('text-rose-600', 'bg-rose-50');
        showToast('Spoken voice responses muted', 'info');
      } else {
        audioIcon.setAttribute('data-lucide', 'volume-2');
        toggleAudioBtn.classList.remove('text-rose-600', 'bg-rose-50');
        showToast('Spoken voice responses enabled', 'info');
      }
      lucide.createIcons();
    }
  });

  // Reset Demo
  resetDemoBtn.addEventListener('click', () => {
    if (confirm('Reset all transactions and inventory to clean demo state?')) {
      window.vyapariDB.resetToDefaults();
      refreshAllViews();
      showToast('Demo store data reset to clean initial state', 'success');
    }
  });

  // 1-Click Test Chips
  voiceChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const text = chip.getAttribute('data-utterance');
      if (text) {
        liveTranscriptText.textContent = `"${text}"`;
        handleProcessSpeech(text);
      }
    });
  });

  // Text Input Fallback
  sendTextInputBtn.addEventListener('click', () => {
    const text = textFallbackInput.value.trim();
    if (text) {
      liveTranscriptText.textContent = `"${text}"`;
      textFallbackInput.value = '';
      handleProcessSpeech(text);
    }
  });

  textFallbackInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      sendTextInputBtn.click();
    }
  });

  // --- Core Speech / Intent Processing Pipeline ---
  function handleProcessSpeech(utterance) {
    if (!window.vyapariNLP) return;

    aiResponseBox.classList.remove('hidden');
    aiResponseText.textContent = 'Processing instruction with Vyapari AI...';

    // 1. Process utterance through NLP Engine
    const result = window.vyapariNLP.processUtterance(utterance, languageSelect.value);

    // 2. Speak response if available
    if (result.speechResponse && window.vyapariVoice) {
      window.vyapariVoice.speak(result.speechResponse, languageSelect.value);
    }

    aiResponseText.textContent = result.message || 'Operation processed.';

    // 3. Check if confirmation is required (Financial updates require confirmation)
    if (result.requiresConfirmation && result.data) {
      openConfirmationModal(result);
    } else if (result.action === 'NAVIGATE_REPORTS') {
      switchTab('reports');
    } else if (result.action === 'NAVIGATE_HELP') {
      switchTab('help');
    }

    refreshAllViews();
  }

  // --- Confirmation Modal Logic ---
  function openConfirmationModal(result) {
    pendingTransaction = result;
    const data = result.data;

    modalTitle.textContent = result.previewTitle || 'Transaction Ki Pushti';
    modalSubtitle.textContent = 'Kripya check karein aur confirm karein';
    modalUtterance.textContent = `"${result.rawText}"`;

    confirmProductName.value = data.productName || data.name || data.description || '';
    confirmQuantity.value = data.quantity || 1;
    confirmUnit.value = data.unit || 'kg';
    confirmUnitPrice.value = data.unitPrice || data.unitCost || data.amount || 0;
    confirmTotalAmount.value = data.totalAmount || data.totalCost || data.amount || 0;

    // Recalculate profit estimate preview
    updateModalProfitPreview();

    confirmationModal.classList.remove('hidden');
  }

  function updateModalProfitPreview() {
    if (!pendingTransaction) return;
    const qty = Number(confirmQuantity.value) || 1;
    const price = Number(confirmUnitPrice.value) || 0;
    const total = qty * price;
    confirmTotalAmount.value = total;

    if (pendingTransaction.intent === 'SALE') {
      const costPrice = pendingTransaction.data.costPrice || (price * 0.8);
      const estProfit = Math.round(total - (qty * costPrice));
      modalProfitEstimate.textContent = `₹${estProfit} (${Math.round((estProfit / (total || 1)) * 100)}% margin)`;
    } else {
      modalProfitEstimate.textContent = 'N/A';
    }
  }

  confirmQuantity.addEventListener('input', updateModalProfitPreview);
  confirmUnitPrice.addEventListener('input', updateModalProfitPreview);

  closeConfirmModalBtn.addEventListener('click', closeConfirmationModal);
  cancelConfirmModalBtn.addEventListener('click', () => {
    closeConfirmationModal();
    showToast('Transaction cancelled by user', 'info');
    if (window.vyapariVoice) {
      window.vyapariVoice.speak('Transaction radd kar diya gaya hai.');
    }
  });

  function closeConfirmationModal() {
    confirmationModal.classList.add('hidden');
    pendingTransaction = null;
  }

  executeConfirmModalBtn.addEventListener('click', () => {
    if (!pendingTransaction) return;

    try {
      const intent = pendingTransaction.intent;
      const pName = confirmProductName.value.trim() || 'Kirana Item';
      const qty = Number(confirmQuantity.value) || 1;
      const unit = confirmUnit.value || 'kg';
      const unitPrice = Number(confirmUnitPrice.value) || 0;
      const total = Number(confirmTotalAmount.value) || (qty * unitPrice);
      const paymentModeElem = document.querySelector('input[name="confirmPaymentMode"]:checked');
      const paymentMode = paymentModeElem ? paymentModeElem.value : 'CASH';

      let confirmedMsg = '';

      if (intent === 'SALE') {
        const sale = window.vyapariDB.recordSale({
          productId: pendingTransaction.data.productId,
          productName: pName,
          quantity: qty,
          unit: unit,
          unitPrice: unitPrice,
          totalAmount: total,
          paymentMethod: paymentMode,
          customer: pendingTransaction.data.customer || 'Customer',
          source: pendingTransaction.data.source || 'VOICE'
        });
        confirmedMsg = `Bikri darj: ${qty} ${unit} ${pName} ₹${total} me becha gaya. Munafa: ₹${sale.profit}.`;
      } else if (intent === 'PURCHASE') {
        const pur = window.vyapariDB.recordPurchase({
          productId: pendingTransaction.data.productId,
          productName: pName,
          supplierName: pendingTransaction.data.supplierName || 'Mandi Supplier',
          quantity: qty,
          unit: unit,
          unitCost: unitPrice,
          totalCost: total,
          paymentStatus: 'PAID',
          source: pendingTransaction.data.source || 'VOICE'
        });
        confirmedMsg = `Khareed darj: ${qty} ${unit} ${pName} stock me joda gaya.`;
      } else if (intent === 'EXPENSE') {
        window.vyapariDB.recordExpense({
          category: pendingTransaction.data.category || 'Miscellaneous',
          amount: total,
          description: pName,
          paymentMethod: paymentMode,
          paidTo: pName,
          source: pendingTransaction.data.source || 'VOICE'
        });
        confirmedMsg = `Kharcha darj: ₹${total} ${pendingTransaction.data.category} ke liye record kiya gaya.`;
      } else if (intent === 'ADD_PRODUCT') {
        window.vyapariDB.addProduct({
          name: pName,
          category: 'General Kirana',
          unit: unit,
          costPrice: unitPrice,
          sellingPrice: Math.round(unitPrice * 1.25),
          stock: qty
        });
        confirmedMsg = `Naya item ${pName} catalog me joda gaya.`;
      }

      closeConfirmationModal();
      showToast(confirmedMsg, 'success');
      if (window.vyapariVoice) {
        window.vyapariVoice.speak(confirmedMsg);
      }
      refreshAllViews();
    } catch (err) {
      console.error('Error saving transaction:', err);
      showToast('Error saving: ' + err.message, 'warn');
    }
  });

  // Allow pressing Enter in any input inside confirmation modal to confirm
  confirmationModal.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      executeConfirmModalBtn.click();
    }
  });
      window.vyapariVoice.speak(confirmedMsg);
    }
    refreshAllViews();
  });

  // --- View Rendering & Updates ---
  function refreshAllViews() {
    renderDashboard();
    renderSalesTable();
    renderPurchasesTable();
    renderInventoryTable();
    renderExpensesTable();
    renderProfitAndLoss();
    renderReports();
  }

  // 1. Dashboard View
  function renderDashboard() {
    const summary = window.vyapariDB.getFinancialSummary(0); // today
    const lowStock = window.vyapariDB.getLowStockProducts();
    const inventoryVal = window.vyapariDB.getTotalInventoryValue();

    // Voice Hero metrics
    document.getElementById('voiceHeroSales').textContent = `₹${summary.revenue.toLocaleString('en-IN')}`;
    document.getElementById('voiceHeroSalesCount').textContent = `${summary.salesCount} transactions today`;
    document.getElementById('voiceHeroProfit').textContent = `₹${summary.netProfit.toLocaleString('en-IN')}`;
    document.getElementById('voiceHeroMargin').textContent = `${summary.netMarginPercent}%`;

    document.getElementById('voiceHeroLowStockCount').textContent = `${lowStock.length} Items Low`;
    document.getElementById('voiceHeroLowStockName').textContent = lowStock.length > 0 ? `${lowStock[0].name} (${lowStock[0].stock} ${lowStock[0].unit})` : 'Stock is optimal';

    // Dashboard 6-KPIs
    document.getElementById('dashTodaySales').textContent = `₹${summary.revenue.toLocaleString('en-IN')}`;
    document.getElementById('dashSalesCount').textContent = `${summary.salesCount} bills`;
    document.getElementById('dashTodayCogs').textContent = `₹${summary.cogs.toLocaleString('en-IN')}`;
    document.getElementById('dashGrossProfit').textContent = `₹${summary.grossProfit.toLocaleString('en-IN')}`;
    document.getElementById('dashGrossMargin').textContent = `${summary.grossMarginPercent}% margin`;
    document.getElementById('dashTodayExpenses').textContent = `₹${summary.totalExpenses.toLocaleString('en-IN')}`;
    document.getElementById('dashExpenseCount').textContent = `${summary.expensesCount} bills paid`;
    document.getElementById('dashNetProfit').textContent = `₹${summary.netProfit.toLocaleString('en-IN')}`;
    document.getElementById('dashNetMargin').textContent = `${summary.netMarginPercent}% net`;
    document.getElementById('dashStockValuation').textContent = `₹${inventoryVal.toLocaleString('en-IN')}`;
    document.getElementById('dashTotalCatalogItems').textContent = `${window.vyapariDB.getProducts().length} items`;

    // Formula strip
    document.getElementById('formulaRevenue').textContent = `₹${summary.revenue}`;
    document.getElementById('formulaCogs').textContent = `₹${summary.cogs}`;
    document.getElementById('formulaGross').textContent = `₹${summary.grossProfit}`;
    document.getElementById('formulaExpenses').textContent = `₹${summary.totalExpenses}`;
    document.getElementById('formulaNet').textContent = `₹${summary.netProfit}`;

    // Low stock warning banner
    const banner = document.getElementById('dashLowStockBanner');
    if (lowStock.length > 0) {
      banner.classList.remove('hidden');
      document.getElementById('dashLowStockText').textContent = `${lowStock.map(p => `${p.name}: ${p.stock} ${p.unit} bacha`).join(', ')}`;
    } else {
      banner.classList.add('hidden');
    }

    // Recent activity feed
    renderRecentActivity();
    renderTrendChart();
  }

  function renderRecentActivity() {
    const list = document.getElementById('recentActivityList');
    list.innerHTML = '';
    const recent = [...window.vyapariDB.data.sales.map(s => ({ ...s, actType: 'SALE' })),
                    ...window.vyapariDB.data.purchases.map(p => ({ ...p, actType: 'PURCHASE' })),
                    ...window.vyapariDB.data.expenses.map(e => ({ ...e, actType: 'EXPENSE' }))]
                    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                    .slice(0, 7);

    recent.forEach(item => {
      const el = document.createElement('div');
      el.className = 'flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs';
      
      let badge = '';
      let title = '';
      let amountStr = '';

      if (item.actType === 'SALE') {
        badge = `<span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">SALE</span>`;
        title = `${item.quantity} ${item.unit} ${item.productName}`;
        amountStr = `<span class="font-bold text-emerald-700">+₹${item.totalAmount}</span>`;
      } else if (item.actType === 'PURCHASE') {
        badge = `<span class="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">PURCHASE</span>`;
        title = `${item.quantity} ${item.unit} ${item.productName}`;
        amountStr = `<span class="font-bold text-slate-700">-₹${item.totalCost}</span>`;
      } else {
        badge = `<span class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">EXPENSE</span>`;
        title = `${item.category}: ${item.description}`;
        amountStr = `<span class="font-bold text-rose-600">-₹${item.amount}</span>`;
      }

      const timeStr = new Date(item.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

      el.innerHTML = `
        <div class="flex items-center space-x-2">
          ${badge}
          <div>
            <p class="font-semibold text-slate-800 truncate max-w-[140px]">${title}</p>
            <span class="text-[10px] text-slate-400">${timeStr} • ${item.source === 'VOICE' ? '🎙️ Voice' : '✍️ Manual'}</span>
          </div>
        </div>
        <div>${amountStr}</div>
      `;
      list.appendChild(el);
    });
  }

  // 2. Trend Chart
  function renderTrendChart() {
    const canvas = document.getElementById('trendChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const trend = window.vyapariDB.getDailyTrend(7);

    const labels = trend.map(t => t.date);
    const revenueData = trend.map(t => t.revenue);
    const netProfitData = trend.map(t => t.netProfit);

    if (trendChartInstance) {
      trendChartInstance.destroy();
    }

    trendChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Sales Revenue (₹)',
            data: revenueData,
            borderColor: '#047857',
            backgroundColor: 'rgba(4, 120, 87, 0.08)',
            borderWidth: 2.5,
            fill: true,
            tension: 0.35,
            pointBackgroundColor: '#047857'
          },
          {
            label: 'Net Profit (₹)',
            data: netProfitData,
            borderColor: '#10b981',
            backgroundColor: 'transparent',
            borderWidth: 2,
            borderDash: [4, 4],
            tension: 0.35,
            pointBackgroundColor: '#10b981'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11 } } },
          tooltip: {
            callbacks: {
              label: (item) => `${item.dataset.label}: ₹${item.raw.toLocaleString('en-IN')}`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#f1f5f9' },
            ticks: {
              callback: (val) => '₹' + val,
              font: { size: 10 }
            }
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 10 } }
          }
        }
      }
    });
  }

  // 3. Sales Table
  function renderSalesTable() {
    const tbody = document.getElementById('salesTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const sales = window.vyapariDB.data.sales;
    document.getElementById('salesTableCount').textContent = `Total ${sales.length} sales recorded`;

    sales.forEach(s => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50 transition-colors';
      const d = new Date(s.timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      tr.innerHTML = `
        <td class="px-4 py-3 font-medium text-slate-500 whitespace-nowrap">${d}</td>
        <td class="px-4 py-3 font-bold text-slate-900">${s.productName}</td>
        <td class="px-4 py-3">${s.quantity} ${s.unit}</td>
        <td class="px-4 py-3">₹${s.unitPrice}</td>
        <td class="px-4 py-3 font-extrabold text-slate-900">₹${s.totalAmount}</td>
        <td class="px-4 py-3 font-bold text-emerald-700">+₹${s.profit}</td>
        <td class="px-4 py-3"><span class="px-2 py-0.5 rounded text-[10px] font-semibold ${s.paymentMethod === 'UPI' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}">${s.paymentMethod}</span></td>
        <td class="px-4 py-3"><span class="text-[10px] font-semibold text-slate-500">${s.source === 'VOICE' ? '🎙️ Voice' : '✍️ Manual'}</span></td>
      `;
      tbody.appendChild(tr);
    });
  }

  // 4. Purchases Table & Suppliers
  function renderPurchasesTable() {
    const tbody = document.getElementById('purchasesTableBody');
    const supContainer = document.getElementById('supplierCardsContainer');
    if (!tbody || !supContainer) return;

    tbody.innerHTML = '';
    window.vyapariDB.data.purchases.forEach(p => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50 transition-colors';
      const d = new Date(p.timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      tr.innerHTML = `
        <td class="px-4 py-3 font-mono text-[11px] text-slate-500">${p.invoiceNo}</td>
        <td class="px-4 py-3 font-bold text-slate-900">${p.supplierName}</td>
        <td class="px-4 py-3 font-medium">${p.productName}</td>
        <td class="px-4 py-3">${p.quantity} ${p.unit}</td>
        <td class="px-4 py-3">₹${p.unitCost}</td>
        <td class="px-4 py-3 font-black text-slate-900">₹${p.totalCost}</td>
        <td class="px-4 py-3"><span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">PAID</span></td>
        <td class="px-4 py-3 text-slate-500">${d}</td>
      `;
      tbody.appendChild(tr);
    });

    supContainer.innerHTML = '';
    window.vyapariDB.data.suppliers.forEach(sup => {
      const card = document.createElement('div');
      card.className = 'bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2';
      card.innerHTML = `
        <div class="flex items-center justify-between">
          <h4 class="font-bold text-slate-900 text-xs">${sup.name}</h4>
          <span class="p-1 bg-slate-100 rounded text-slate-500"><i data-lucide="phone" class="w-3.5 h-3.5"></i></span>
        </div>
        <p class="text-[11px] text-slate-500">${sup.contact}</p>
        <div class="flex flex-wrap gap-1">
          ${sup.categories.map(c => `<span class="px-1.5 py-0.5 bg-brand-50 text-brand-700 text-[10px] font-semibold rounded">${c}</span>`).join('')}
        </div>
      `;
      supContainer.appendChild(card);
    });
    lucide.createIcons();
  }

  // 5. Inventory Table
  function renderInventoryTable() {
    const tbody = document.getElementById('inventoryTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    window.vyapariDB.data.products.forEach(p => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50 transition-colors';
      const margin = Math.round(((p.sellingPrice - p.costPrice) / p.sellingPrice) * 100);
      const isLow = p.stock <= p.minStock;

      tr.innerHTML = `
        <td class="px-4 py-3">
          <p class="font-bold text-slate-900">${p.name}</p>
          <span class="text-[10px] text-slate-400">${p.hindiName || ''}</span>
        </td>
        <td class="px-4 py-3"><span class="px-2 py-0.5 rounded text-[10px] bg-slate-100 font-medium text-slate-700">${p.category}</span></td>
        <td class="px-4 py-3 font-extrabold ${isLow ? 'text-amber-700 font-black' : 'text-slate-800'}">${p.stock} ${p.unit}</td>
        <td class="px-4 py-3 text-slate-600">₹${p.costPrice}</td>
        <td class="px-4 py-3 font-bold text-slate-900">₹${p.sellingPrice}</td>
        <td class="px-4 py-3 font-bold text-emerald-700">${margin}%</td>
        <td class="px-4 py-3">
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${isLow ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-800'}">
            ${isLow ? 'Low Stock' : 'In Stock'}
          </span>
        </td>
        <td class="px-4 py-3 text-right">
          <div class="inline-flex items-center space-x-1">
            <button class="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs" onclick="adjustStock('${p.id}', -1)">-</button>
            <button class="w-6 h-6 rounded bg-brand-50 hover:bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xs" onclick="adjustStock('${p.id}', 1)">+</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  window.adjustStock = (id, delta) => {
    window.vyapariDB.updateStock(id, delta);
    renderInventoryTable();
    renderDashboard();
    showToast(`Stock updated`, 'info');
  };

  // 6. Expense Table & Donut Chart
  function renderExpensesTable() {
    const tbody = document.getElementById('expensesTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    window.vyapariDB.data.expenses.forEach(e => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50 transition-colors';
      const d = new Date(e.timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      tr.innerHTML = `
        <td class="px-4 py-3 font-bold text-slate-900">${e.category}</td>
        <td class="px-4 py-3 text-slate-700">${e.description}</td>
        <td class="px-4 py-3 font-black text-rose-600">₹${e.amount}</td>
        <td class="px-4 py-3 text-slate-500">${e.paidTo}</td>
        <td class="px-4 py-3"><span class="px-2 py-0.5 rounded text-[10px] bg-slate-100 font-semibold">${e.paymentMethod}</span></td>
        <td class="px-4 py-3 text-slate-400">${d}</td>
      `;
      tbody.appendChild(tr);
    });

    renderExpenseChart();
  }

  function renderExpenseChart() {
    const canvas = document.getElementById('expenseChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const breakdown = window.vyapariDB.getExpenseCategoryBreakdown();

    const labels = Object.keys(breakdown);
    const data = Object.values(breakdown);

    if (expenseChartInstance) {
      expenseChartInstance.destroy();
    }

    expenseChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: ['#f43f5e', '#f59e0b', '#3b82f6', '#10b981', '#8b5cf6'],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } }
        },
        cutout: '65%'
      }
    });
  }

  // 7. Profit & Loss View
  function renderProfitAndLoss() {
    const summary = window.vyapariDB.getFinancialSummary(0);
    document.getElementById('plRevenue').textContent = `₹${summary.revenue.toLocaleString('en-IN')}`;
    document.getElementById('plCogs').textContent = `(₹${summary.cogs.toLocaleString('en-IN')})`;
    document.getElementById('plGrossProfit').textContent = `₹${summary.grossProfit.toLocaleString('en-IN')} (${summary.grossMarginPercent}%)`;
    document.getElementById('plExpenses').textContent = `(₹${summary.totalExpenses.toLocaleString('en-IN')})`;
    document.getElementById('plNetProfit').textContent = `₹${summary.netProfit.toLocaleString('en-IN')} (${summary.netMarginPercent}%)`;

    // Top selling
    const topContainer = document.getElementById('topSellingContainer');
    if (topContainer) {
      topContainer.innerHTML = '';
      const top = window.vyapariDB.getTopSellingProducts(5);
      top.forEach((item, idx) => {
        const div = document.createElement('div');
        div.className = 'flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs';
        div.innerHTML = `
          <div class="flex items-center space-x-2.5">
            <span class="w-6 h-6 rounded-full bg-brand-100 text-brand-800 flex items-center justify-center font-bold text-xs">${idx + 1}</span>
            <div>
              <p class="font-bold text-slate-900">${item.name}</p>
              <span class="text-[10px] text-slate-400">Sold: ${item.quantity} ${item.unit}</span>
            </div>
          </div>
          <div class="text-right">
            <span class="font-bold text-slate-900">₹${item.revenue}</span>
            <p class="text-[10px] font-bold text-emerald-700">+₹${item.profit} margin</p>
          </div>
        `;
        topContainer.appendChild(div);
      });
    }
  }

  // 8. Reports View & Export
  function renderReports() {
    const summary = window.vyapariDB.getFinancialSummary(0);
    document.getElementById('reportDateStamp').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    document.getElementById('repRevenue').textContent = `₹${summary.revenue}`;
    document.getElementById('repCogs').textContent = `₹${summary.cogs}`;
    document.getElementById('repExpenses').textContent = `₹${summary.totalExpenses}`;
    document.getElementById('repNetProfit').textContent = `₹${summary.netProfit}`;

    const tbody = document.getElementById('reportSalesTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    window.vyapariDB.data.sales.slice(0, 10).forEach(s => {
      const tr = document.createElement('tr');
      tr.className = 'border-b';
      tr.innerHTML = `
        <td class="p-2 border">${s.productName}</td>
        <td class="p-2 border">${s.quantity} ${s.unit}</td>
        <td class="p-2 border">₹${s.unitPrice}</td>
        <td class="p-2 border font-bold">₹${s.totalAmount}</td>
        <td class="p-2 border text-emerald-700 font-semibold">+₹${s.profit}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  // Export CSV
  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    let csv = 'Type,Date,Item_or_Category,Quantity_or_Desc,Amount_INR,Margin_INR,Payment_Mode,Source\n';
    
    window.vyapariDB.data.sales.forEach(s => {
      csv += `SALE,"${s.timestamp}","${s.productName}","${s.quantity} ${s.unit}",${s.totalAmount},${s.profit},"${s.paymentMethod}","${s.source}"\n`;
    });
    window.vyapariDB.data.purchases.forEach(p => {
      csv += `PURCHASE,"${p.timestamp}","${p.productName}","${p.quantity} ${p.unit}",${p.totalCost},0,"PAID","${p.source}"\n`;
    });
    window.vyapariDB.data.expenses.forEach(e => {
      csv += `EXPENSE,"${e.timestamp}","${e.category}","${e.description}",${e.amount},0,"${e.paymentMethod}","${e.source}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Vyapari_AI_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Report CSV successfully downloaded', 'success');
  });

  // Print Report
  document.getElementById('printReportBtn').addEventListener('click', () => {
    window.print();
  });

  // 9. AI Advisor Chat
  const aiChatInput = document.getElementById('aiChatInput');
  const aiChatSendBtn = document.getElementById('aiChatSendBtn');
  const aiChatFeed = document.getElementById('aiChatFeed');

  function handleAdvisorChat() {
    const q = aiChatInput.value.trim();
    if (!q) return;

    // Add user bubble
    const userDiv = document.createElement('div');
    userDiv.className = 'p-2.5 bg-slate-100 text-slate-800 rounded-xl ml-6 text-right font-medium';
    userDiv.textContent = q;
    aiChatFeed.appendChild(userDiv);
    aiChatInput.value = '';

    // Smart advisor answer
    setTimeout(() => {
      const summary = window.vyapariDB.getFinancialSummary(0);
      const top = window.vyapariDB.getTopSellingProducts(1);
      const low = window.vyapariDB.getLowStockProducts();
      
      let reply = 'Aapka vyapar accha chal raha hai! Regular recording karte rahein.';
      const qLower = q.toLowerCase();

      if (qLower.includes('profit') || qLower.includes('munafa') || qLower.includes('kamai')) {
        reply = `Aaj ka sakal munafa ₹${summary.grossProfit} aur shuddh munafa ₹${summary.netProfit} hai (Net Margin: ${summary.netMarginPercent}%). Munafa badhane ke liye high margin items (e.g. Spices, Toor Dal, Atta) par focus karein.`;
      } else if (qLower.includes('bestseller') || qLower.includes('zyada') || qLower.includes('bik')) {
        reply = top.length > 0 ? `Sabse zyada bikne wala item ${top[0].name} hai, jiski bikri se ₹${top[0].profit} ka munafa hua hai.` : 'Aaj abhi tak koi bikri darj nahi hui.';
      } else if (qLower.includes('stock') || qLower.includes('order')) {
        reply = low.length > 0 ? `Alert: ${low.map(p => p.name).join(', ')} ka stock kam hai. Naye stock ka order de dein taaki grahak khali haath na jayein.` : 'Sabhi items ka stock santoshjanak hai.';
      }

      const botDiv = document.createElement('div');
      botDiv.className = 'p-3 bg-brand-50/80 text-slate-800 rounded-xl border border-brand-100 mr-6 font-normal';
      botDiv.innerHTML = `<strong>Vyapari AI:</strong> ${reply}`;
      aiChatFeed.appendChild(botDiv);
      aiChatFeed.scrollTop = aiChatFeed.scrollHeight;
    }, 400);
  }

  aiChatSendBtn.addEventListener('click', handleAdvisorChat);
  aiChatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAdvisorChat();
  });

  // --- Manual Sale Modal Fallback ---
  const openNewSaleModalBtn = document.getElementById('openNewSaleModalBtn');
  const manualSaleModal = document.getElementById('manualSaleModal');
  const manualSaleProductSelect = document.getElementById('manualSaleProductSelect');
  const saveManualSaleBtn = document.getElementById('saveManualSaleBtn');

  openNewSaleModalBtn.addEventListener('click', () => {
    manualSaleProductSelect.innerHTML = '';
    window.vyapariDB.getProducts().forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (MRP: ₹${p.sellingPrice})`;
      manualSaleProductSelect.appendChild(opt);
    });
    manualSaleModal.classList.remove('hidden');
  });

  saveManualSaleBtn.addEventListener('click', () => {
    const prodId = manualSaleProductSelect.value;
    const prod = window.vyapariDB.getProductById(prodId);
    const qty = Number(document.getElementById('manualSaleQty').value) || 1;
    const rate = Number(document.getElementById('manualSaleRate').value) || (prod ? prod.sellingPrice : 50);

    window.vyapariDB.recordSale({
      productId: prodId,
      productName: prod ? prod.name : 'Item',
      quantity: qty,
      unit: prod ? prod.unit : 'unit',
      unitPrice: rate,
      totalAmount: qty * rate,
      paymentMethod: 'CASH',
      source: 'MANUAL'
    });

    manualSaleModal.classList.add('hidden');
    refreshAllViews();
    showToast('Manual sale recorded successfully', 'success');
  });

  // Toast Notification helper
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold flex items-center space-x-2 transition-all transform translate-y-2 opacity-0 duration-200 ${
      type === 'success' ? 'bg-brand-900 text-white' : (type === 'warn' ? 'bg-amber-800 text-white' : 'bg-slate-900 text-white')
    }`;
    toast.innerHTML = `<span>${type === 'success' ? '✅' : (type === 'warn' ? '⚠️' : 'ℹ️')}</span><span>${message}</span>`;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-2', 'opacity-0');
    });

    setTimeout(() => {
      toast.classList.add('translate-y-2', 'opacity-0');
      setTimeout(() => toast.remove(), 250);
    }, 3200);
  }

  // Initial load
  refreshAllViews();
});
