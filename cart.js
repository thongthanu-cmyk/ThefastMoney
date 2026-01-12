// 🔐 ตรวจสอบผู้ใช้
const user = JSON.parse(localStorage.getItem("currentUser"));
if (!user) {
    alert("กรุณาเข้าสู่ระบบก่อนดูตะกร้า");
    location.href = "index.html";
}

// =====================
// Utils
// =====================
function getUser() {
    return JSON.parse(localStorage.getItem("currentUser"));
}

function getCart() {
    const user = getUser();
    if (!user) return [];
    return JSON.parse(localStorage.getItem("cart_" + user.username)) || [];
}

function saveCart(cart) {
    const user = getUser();
    localStorage.setItem("cart_" + user.username, JSON.stringify(cart));
}

// =====================
// Render Cart
// =====================
function renderCart() {
    const cartList = document.getElementById("cart-list");
    const totalEl = document.getElementById("total-price");
    const cart = getCart();

    if (!cartList || !totalEl) return; // ป้องกัน Error ถ้าเปิดผิดหน้า

    cartList.innerHTML = "";

    if (cart.length === 0) {
        cartList.innerHTML = "<p>ไม่มีสินค้าในตะกร้า</p>";
        totalEl.innerText = "รวมทั้งหมด: 0 บาท";
        return;
    }

    let total = 0;

    cart.forEach((item, i) => {
        total += item.price * item.qty;

        cartList.innerHTML += `
        <div class="product-card" style="display:flex; justify-content:space-between; align-items:center;">
            <div>
                <p><b>${item.name}</b></p>
                <p>${item.price.toLocaleString()} บาท x ${item.qty}</p>
            </div>
            <div>
                <button onclick="changeQty(${i},1)">+</button>
                <button onclick="changeQty(${i},-1)">-</button>
                <button onclick="removeItem(${i})" style="background:red; color:white;">ลบ</button>
            </div>
        </div>
        `;
    });

    totalEl.innerText = `รวมทั้งหมด: ${total.toLocaleString()} บาท`;
}

// =====================
// Cart Actions
// =====================
function changeQty(index, diff) {
    const cart = getCart();
    cart[index].qty += diff;
    if (cart[index].qty <= 0) cart.splice(index, 1);
    saveCart(cart);
    renderCart();
}

function removeItem(index) {
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCart();
}

// =====================
// Checkout
// =====================
function checkout() {
    const user = getUser();
    const cart = getCart();

    if (cart.length === 0) {
        alert("ตะกร้าว่างเปล่า! กรุณาเลือกสินค้าก่อน");
        return;
    }

    // ตรวจสอบว่ามีช่องเลือกเดือนหรือไม่
    const monthInput = document.getElementById("installmentMonths");
    if (!monthInput) {
        alert("Error: ไม่พบช่องเลือกจำนวนเดือน (id='installmentMonths') ใน HTML");
        return;
    }

    const months = Number(monthInput.value);
    if (!months || months <= 0) {
        alert("กรุณาเลือกจำนวนเดือนที่ต้องการผ่อน");
        return;
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const perMonth = Math.ceil(total / months);

    if(!confirm(`ยืนยันการทำสัญญา?\nยอดรวม: ${total} บาท\nผ่อน ${months} เดือน (เดือนละ ~${perMonth} บาท)`)){
        return;
    }

    let installments = JSON.parse(localStorage.getItem("installments")) || [];

    // ✅ สร้างสัญญาผ่อน
    installments.push({
        id: "INS-" + Date.now(),
        username: user.username,
        total,
        months,
        perMonth: perMonth,
        paid: 0,
        remaining: total,
        status: "active",
        date: new Date().toLocaleDateString(),
        items: cart, // บันทึกรายการสินค้าลงในสัญญาด้วย
        payments: []
    });
    
    // บันทึกคำสั่งซื้อ (Order History) ด้วย (ถ้ามีระบบนี้)
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    orders.push({
        username: user.username,
        date: new Date().toLocaleDateString(),
        items: cart,
        totalPrice: total
    });
    localStorage.setItem("orders", JSON.stringify(orders));

    // บันทึกสัญญาลง LocalStorage
    localStorage.setItem("installments", JSON.stringify(installments));
    
    // ล้างตะกร้า
    localStorage.removeItem("cart_" + user.username);

    alert("🎉 สร้างสัญญาผ่อนเรียบร้อย!\nกำลังพาท่านไปหน้าชำระเงิน...");
    location.href = "pay.html"; 
}

// เรียกทำงานเมื่อโหลดหน้า
document.addEventListener("DOMContentLoaded", renderCart);