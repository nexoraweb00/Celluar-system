import { DB, money } from './storage.js';

export async function renderDashboard() {
  const products = await DB.getProducts();
  const allSales = await DB.getSales(); 
  const today = new Date().toDateString();
  const todaySales = allSales.filter(s => new Date(s.date).toDateString() === today);
  
  const todayTotal = todaySales.reduce((sum, s) => sum + s.total, 0);
  const lowStock = products.filter(p => p.qty <= 3);

  document.getElementById('statTodaySales').textContent = money(todayTotal);
  document.getElementById('statStockItems').textContent = products.reduce((s, p) => s + p.qty, 0);
  
  document.getElementById('statTotalOrders').textContent = todaySales.length; 
  document.getElementById('statLowStock').textContent = lowStock.length;

  document.getElementById('todayDate').textContent =
    new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  // ==========================================
  // Recent Sales 
  // ==========================================
  const recentList = document.getElementById('recentSalesList');
  if (todaySales.length === 0) {
    recentList.innerHTML = '<p class="empty-msg">No sales yet today</p>';
  } else {
   
    recentList.innerHTML = todaySales.slice(0, 6).map(s => `
      <div class="recent-item">
        <div>
          <div class="name">${s.invoiceNo}</div>
          <div class="sub">${s.customer || 'Walk-in'} • ${new Date(s.date).toLocaleTimeString('en-GB', {hour: '2-digit', minute:'2-digit'})}</div>
        </div>
        <div class="amt">${money(s.total)}</div>
      </div>
    `).join('');
  }

  // ==========================================
  // Low Stock Alert 
  // ==========================================
  const lowList = document.getElementById('lowStockList');
  if (lowStock.length === 0) {
    lowList.innerHTML = '<p class="empty-msg">All products well stocked ✓</p>';
  } else {
    lowList.innerHTML = lowStock.map(p => `
      <div class="recent-item">
        <div>
          <div class="name">${p.name}</div>
          <div class="sub">${p.brand || '—'}</div>
        </div>
        <div class="amt" style="color:${p.qty === 0 ? '#ff8fa3' : '#ffcb7c'}">${p.qty} left</div>
      </div>
    `).join('');
  }
}