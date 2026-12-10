/* ===== Firebase Data Layer ===== */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getFirestore, collection, getDocs, addDoc, updateDoc, deleteDoc, doc, getDoc, setDoc, query, orderBy 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCkT7IujQ52ZAUAPPXIOdVLKSNHGSukHgs",
  authDomain: "nethsara-cellular.firebaseapp.com",
  projectId: "nethsara-cellular",
  storageBucket: "nethsara-cellular.firebasestorage.app",
  messagingSenderId: "1000199798097",
  appId: "1:1000199798097:web:c3425966ee89a865b22770",
  measurementId: "G-E9XST97WG4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Collections
const productsRef = collection(db, "products");
const salesRef = collection(db, "sales");
const settingsRef = doc(db, "settings", "shopConfig");

export const DB = {
  // --- Products ---
  async getProducts() {
    const snapshot = await getDocs(productsRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },
  
  async addProduct(p) {
    await addDoc(productsRef, p);
  },
  
  async updateProduct(p) {
    const docRef = doc(db, "products", p.id);
    const data = { name: p.name, brand: p.brand, imei: p.imei, cost: p.cost, price: p.price, qty: p.qty };
    await updateDoc(docRef, data);
  },
  
  async deleteProduct(id) {
    const docRef = doc(db, "products", id);
    await deleteDoc(docRef);
  },

  async reduceStock(productId, qtySold) {
    const docRef = doc(db, "products", productId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const newQty = snap.data().qty - qtySold;
      await updateDoc(docRef, { qty: newQty });
    }
  },

  // --- Sales ---
  async getSales() {
    const snapshot = await getDocs(salesRef);
    const sales = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return sales.sort((a, b) => new Date(b.date) - new Date(a.date)); // අලුත්ම ඒවා උඩට
  },
  
  async addSale(sale) {
    // Make Invoice Number 
    const salesList = await this.getSales();
    const invNo = 'NC-' + String(salesList.length + 1).padStart(5, '0');
    sale.invoiceNo = invNo;
    
    // Sale save
    await addDoc(salesRef, sale);
    
    // Stock low
    for (const item of sale.items) {
      await this.reduceStock(item.id, item.qty);
    }
    return sale;
  },

  // --- Settings ---
  async getSettings() {
    const snap = await getDoc(settingsRef);
    if (snap.exists()) {
      return snap.data();
    } else {
      // Default settings
      const defaultSettings = {
        shopName: 'Nethsara Cellular',
        phone: '07X XXX XXXX',
        address: 'Main Street, Sri Lanka',
        footer: 'Thank you! Come again 🙏'
      };
      await setDoc(settingsRef, defaultSettings);
      return defaultSettings;
    }
  },
  
  async saveSettings(settings) {
    await setDoc(settingsRef, settings);
  }
};

export const money = n => 'Rs. ' + Number(n || 0).toLocaleString('en-LK', { maximumFractionDigits: 0 });