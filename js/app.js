import { DB } from './storage.js';
import { renderDashboard } from './dashboard.js';
import { renderStock, openProductModal, closeProductModal, saveProduct } from './stock.js';
import { renderPosProducts, updateCartTotals, checkout } from './sell.js';
import { printBill } from './bill.js';

// Global Functions 
window.renderDashboard = renderDashboard;
window.renderSalesHistory = renderSalesHistory;

document.addEventListener('DOMContentLoaded', async () => {

  // Navigation (Desktop + Mobile)
  const navButtons = document.querySelectorAll('.nav-btn, .mobile-nav-btn');
  
  navButtons.forEach(btn => {
    btn.addEventListener('click', async () => {
     
      navButtons.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      
      btn.classList.add('active');
      const tabId = btn.dataset.tab;
      document.getElementById(tabId).classList.add('active');

      if (tabId === 'dashboard') await renderDashboard();
      if (tabId === 'stock') await renderStock();
      if (tabId === 'sell') await renderPosProducts();
      if (tabId === 'sales') await renderSalesHistory();
      if (tabId === 'settings') await loadSettings();
    });
  });

  // Clock
  setInterval(() => {
    document.getElementById('clock').textContent = new Date().toLocaleTimeString('en-GB');
  }, 1000);

  // Stock listeners
  document.getElementById('openAddProduct').addEventListener('click', () => openProductModal());
  document.getElementById('closeModal').addEventListener('click', closeProductModal);
  document.getElementById('saveProduct').addEventListener('click', saveProduct);
  document.getElementById('stockSearch').addEventListener('input', e => renderStock(e.target.value));

  // Sell listeners
  document.getElementById('posSearch').addEventListener('input', e => renderPosProducts(e.target.value));
  document.getElementById('cartDiscount').addEventListener('input', updateCartTotals);
  document.getElementById('checkoutBtn').addEventListener('click', checkout);

  // Settings
  document.getElementById('saveSettings').addEventListener('click', async () => {
    await DB.saveSettings({
      shopName: document.getElementById('setShopName').value,
      phone: document.getElementById('setPhone').value,
      address: document.getElementById('setAddress').value,
      footer: document.getElementById('setFooter').value
    });
    alert('Settings saved ✓');
  });

  // Init
  await renderDashboard();
  await renderStock();
  await renderPosProducts();
  await renderSalesHistory();
  await loadSettings();
});

async function renderSalesHistory() {
  const sales = await DB.getSales();
  const tbody = document.getElementById('salesTableBody');
  if (sales.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#5c6382;padding:40px">No sales yet</td></tr>`;
    return;
  }
  tbody.innerHTML = sales.map(s => `
    <tr>
      <td><b>${s.invoiceNo}</b></td>
      <td>${new Date(s.date).toLocaleString()}</td>
      <td>${s.customer}</td>
      <td>${s.items.length}</td>
      <td style="color:#00e0c6;font-weight:700">Rs. ${s.total.toLocaleString()}</td>
      <td>${s.payment}</td>
      <td><button class="btn small ghost" onclick='reprintBill("${s.id}")'>🖨️ Print</button></td>
    </tr>
  `).join('');
}

async function reprintBill(id) {
  const sales = await DB.getSales();
  const sale = sales.find(s => s.id === id);
  if (sale) printBill(sale);
}
window.reprintBill = reprintBill;

async function loadSettings() {
  const s = await DB.getSettings();
  document.getElementById('setShopName').value = s.shopName || '';
  document.getElementById('setPhone').value = s.phone || '';
  document.getElementById('setAddress').value = s.address || '';
  document.getElementById('setFooter').value = s.footer || '';
}