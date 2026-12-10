import { DB, money } from './storage.js';

export async function renderStock(filter = '') {
  const allProducts = await DB.getProducts();
  const products = allProducts.filter(p =>
    p.name.toLowerCase().includes(filter.toLowerCase()) ||
    (p.brand || '').toLowerCase().includes(filter.toLowerCase()) ||
    (p.imei || '').toLowerCase().includes(filter.toLowerCase())
  );

  const tbody = document.getElementById('stockTableBody');
  if (products.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#5c6382;padding:40px">No products found</td></tr>`;
    return;
  }

  tbody.innerHTML = products.map(p => {
    const badgeClass = p.qty === 0 ? 'out' : p.qty <= 3 ? 'low' : 'ok';
    const badgeText = p.qty === 0 ? 'Out' : p.qty <= 3 ? 'Low' : 'OK';
    return `
      <tr>
        <td><strong>${p.name}</strong></td>
        <td>${p.brand || '—'}</td>
        <td style="color:#8b93b0;font-size:11px">${p.imei || '—'}</td>
        <td>${money(p.cost)}</td>
        <td style="color:#00e0c6;font-weight:600">${money(p.price)}</td>
        <td><span class="badge ${badgeClass}">${p.qty} • ${badgeText}</span></td>
        <td>
          <button class="btn small ghost" onclick="editProduct('${p.id}')">✏️</button>
          <button class="btn small danger" onclick="deleteProduct('${p.id}')">🗑️</button>
        </td>
      </tr>`;
  }).join('');
}

export function openProductModal(edit = false, product = null) {
  const modal = document.getElementById('productModal');
  modal.classList.add('show');
  document.getElementById('modalTitle').textContent = edit ? 'Edit Product' : 'Add Product';
  document.getElementById('editId').value = product ? product.id : '';
  document.getElementById('pName').value = product ? product.name : '';
  document.getElementById('pBrand').value = product ? product.brand : '';
  document.getElementById('pImei').value = product ? product.imei : '';
  document.getElementById('pCost').value = product ? product.cost : '';
  document.getElementById('pPrice').value = product ? product.price : '';
  document.getElementById('pQty').value = product ? product.qty : '';
}

export function closeProductModal() {
  document.getElementById('productModal').classList.remove('show');
}

export async function saveProduct() {
  const id = document.getElementById('editId').value;
  const product = {
    name: document.getElementById('pName').value.trim(),
    brand: document.getElementById('pBrand').value.trim(),
    imei: document.getElementById('pImei').value.trim(),
    cost: Number(document.getElementById('pCost').value) || 0,
    price: Number(document.getElementById('pPrice').value) || 0,
    qty: Number(document.getElementById('pQty').value) || 0
  };
  if (!product.name) { alert('Product name is required'); return; }

  if (id) {
    product.id = id;
    await DB.updateProduct(product);
  } else {
    await DB.addProduct(product);
  }
  closeProductModal();
  await renderStock(document.getElementById('stockSearch').value);
}

export async function editProduct(id) {
  const products = await DB.getProducts();
  const p = products.find(x => x.id === id);
  if (p) openProductModal(true, p);
}

export async function deleteProduct(id) {
  if (confirm('Delete this product?')) {
    await DB.deleteProduct(id);
    await renderStock();
  }
}

window.editProduct = editProduct;
window.deleteProduct = deleteProduct;