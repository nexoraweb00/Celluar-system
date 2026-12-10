import { DB } from './storage.js';

export async function printBill(sale) {
  const s = await DB.getSettings(); 
  
  const itemRows = sale.items.map(i => `
    <tr>
      <td>${i.name}</td>
      <td class="right">${i.qty}</td>
      <td class="right">${(i.price * i.qty).toFixed(2)}</td>
    </tr>
  `).join('');

  const receipt = document.getElementById('receipt');
  receipt.innerHTML = `
    <div class="center">
      <div class="shop-name">${s.shopName}</div>
      <div class="shop-sub">${s.address}</div>
      <div class="shop-sub">Tel: ${s.phone}</div>
    </div>
    <div class="divider"></div>
    <div>Invoice: <b>${sale.invoiceNo}</b></div>
    <div>Date: ${new Date(sale.date).toLocaleString()}</div>
    <div>Customer: ${sale.customer}</div>
    <div class="divider"></div>
    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th class="right">Qty</th>
          <th class="right">Amount</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>
    <div class="divider"></div>
    <table>
      <tr><td>Subtotal</td><td class="right">${sale.subtotal.toFixed(2)}</td></tr>
      <tr><td>Discount</td><td class="right">-${sale.discount.toFixed(2)}</td></tr>
      <tr class="total-row"><td>TOTAL</td><td class="right">Rs. ${sale.total.toFixed(2)}</td></tr>
      <tr><td>Payment</td><td class="right">${sale.payment}</td></tr>
    </table>
    <div class="divider-solid"></div>
    <div class="barcode">*${sale.invoiceNo}*</div>
    <div class="footer">${s.footer}</div>
    <div class="footer">Warranty valid with this bill</div>
  `;

  setTimeout(() => window.print(), 100);
}