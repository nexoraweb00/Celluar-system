import { DB, money } from './storage.js';
import { printBill } from './bill.js';
import { renderStock } from './stock.js';
import { renderDashboard } from './dashboard.js';


let cart = [];

export async function renderPosProducts(filter = '') {
  const allProducts = await DB.getProducts();
  const products = allProducts.filter(p =>
    p.qty > 0 &&
    (p.name.toLowerCase().includes(filter.toLowerCase()) ||
     (p.brand || '').toLowerCase().includes(filter.toLowerCase()))
  );

  const list = document.getElementById('posProductList');
  if (products.length === 0) {
    list.innerHTML = `<p class="empty-msg" style="grid-column:1/-1">No available products</p>`;
    return;
  }

  list.innerHTML = products.map(p => `
    <div class="pos-item" onclick="addToCart('${p.id}')">
      <div class="pname">${p.name}</div>
      <div class="pbrand">${p.brand || '—'}</div>
      <div class="pprice">${money(p.price)}</div>
      <div class="pqty">${p.qty} in stock</div>
    </div>
  `).join('');
}

export async function addToCart(id) {
  const allProducts = await DB.getProducts();
  const product = allProducts.find(p => p.id === id);
  if (!product) return;
  
  const existing = cart.find(c => c.id === id);
  if (existing) {
    if (existing.qty >= product.qty) { alert('Not enough stock'); return; }
    existing.qty++;
  } else {
    cart.push({ id, name: product.name, price: product.price, qty: 1 });
  }
  renderCart();
}

export async function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  const allProducts = await DB.getProducts();
  const product = allProducts.find(p => p.id === id);
  
  if (!item || !product) return;
  item.qty += delta;
  if (item.qty > product.qty) item.qty = product.qty;
  if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
  renderCart();
}

export function renderCart() {
  const list = document.getElementById('cartList');
  if (cart.length === 0) {
    list.innerHTML = '<p class="empty-msg">Cart is empty</p>';
  } else {
    list.innerHTML = cart.map(c => `
      <div class="cart-item">
        <div>
          <div style="font-weight:600">${c.name}</div>
          <div style="color:#8b93b0;font-size:11px">${money(c.price)} each</div>
        </div>
        <div class="qty-ctrl">
          <button onclick="changeQty('${c.id}',-1)">−</button>
          <span>${c.qty}</span>
          <button onclick="changeQty('${c.id}',1)">+</button>
        </div>
      </div>
    `).join('');
  }
  updateCartTotals();
}

export function updateCartTotals() {
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const discount = Number(document.getElementById('cartDiscount').value) || 0;
  const total = Math.max(0, subtotal - discount);
  document.getElementById('cartSubtotal').textContent = money(subtotal);
  document.getElementById('cartTotal').textContent = money(total);
}

export async function checkout() {
  if (cart.length === 0) { alert('Cart is empty'); return; }

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const discount = Number(document.getElementById('cartDiscount').value) || 0;
  const total = subtotal - discount;
  const customer = document.getElementById('custName').value.trim() || 'Walk-in Customer';
  const payment = document.getElementById('paymentMethod').value;

  const sale = {
    date: new Date().toISOString(),
    customer,
    items: [...cart],
    subtotal,
    discount,
    total,
    payment
  };

  // Firebase  Save 
  const savedSale = await DB.addSale(sale);
  
  // Bill  Print 
  await printBill(savedSale);

  // Reset
  cart = [];
  document.getElementById('cartDiscount').value = 0;
  document.getElementById('custName').value = '';
  document.getElementById('custPhone').value = '';

  renderCart();
  await renderPosProducts();
  await renderStock();
  await window.renderSalesHistory(); 
  await window.renderDashboard(); 
}

window.addToCart = addToCart;
window.changeQty = changeQty;