// ================== SECURITY CHECK ==================
// ตรวจสอบทันทีที่ไฟล์โหลด
const currentAdmin = JSON.parse(localStorage.getItem("currentUser"));
let users = JSON.parse(localStorage.getItem("users")) || [];

users = users.map(u => ({
    ...u,
    role: u.role || "user"
}));

localStorage.setItem("users", JSON.stringify(users));


if (!currentAdmin || currentAdmin.role !== "admin") {
    alert("คุณไม่มีสิทธิ์เข้าถึงหน้านี้");
    window.location.href = "index.html";
} else {
    // ถ้าเป็นแอดมิน ให้แสดงเนื้อหา
    document.addEventListener("DOMContentLoaded", () => {
        const tools = document.getElementById("admin-tools");
        if (tools) tools.style.display = "block";
        
        // โหลดข้อมูลทั้งหมด
        loadUsers();
        loadCarts();
        loadOrders();
        loadInstallments();
        loadPendingInstallments();
        loadInstallmentHistory();
    });
}

// ================== LOAD USERS ==================
function loadUsers() {
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const el = document.getElementById("user-list");
    
    if (users.length === 0) {
        el.innerHTML = "<p>ไม่มีผู้ใช้งานในระบบ</p>";
        return;
    }

    el.innerHTML = users.map(u => `
        <div class="admin-card">
            <p><b>Username:</b> ${u.username}</p>
            <p><b>Role:</b> ${u.role}</p>
            <hr style="margin:5px 0; border:0; border-top:1px solid #eee;">
            <p>ชื่อ: ${u.firstName || '-'} ${u.lastName || '-'}</p>
            <p>Email: ${u.email || '-'}</p>
            <p>Tel: ${u.phone || '-'}</p>
            
            ${u.role !== 'admin' ? `
            <button class="delete-btn" onclick="deleteUser('${u.username}')">
                🗑️ ลบผู้ใช้
            </button>` : ''} 
        </div>
    `).join("");
}

function deleteUser(username) {
    if (!confirm(`ยืนยันลบผู้ใช้ ${username}?\nข้อมูลตะกร้าและประวัติจะถูกลบทั้งหมด`)) return;

    // 1. ลบจาก Users List
    let users = JSON.parse(localStorage.getItem("users")) || [];
    users = users.filter(u => u.username !== username);
    localStorage.setItem("users", JSON.stringify(users));

    // 2. ลบตะกร้า
    localStorage.removeItem("cart_" + username);

    // 3. ลบออเดอร์
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    orders = orders.filter(o => o.username !== username);
    localStorage.setItem("orders", JSON.stringify(orders));

    // 4. ลบสัญญาผ่อน (ถ้ามี)
    let installments = JSON.parse(localStorage.getItem("installments")) || [];
    installments = installments.filter(i => i.username !== username);
    localStorage.setItem("installments", JSON.stringify(installments));

    alert("ลบข้อมูลเรียบร้อย");
    loadUsers();
    loadCarts();
    loadOrders();
    loadInstallments();
}

// ================== LOAD CARTS ==================
function loadCarts() {
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const el = document.getElementById("cart-list");
    el.innerHTML = "";

    let hasCart = false;

    users.forEach(u => {
        const cart = JSON.parse(localStorage.getItem("cart_" + u.username)) || [];
        if (cart.length === 0) return;
        
        hasCart = true;
        el.innerHTML += `
            <div class="admin-card">
                <h4>🛒 ตะกร้าของ: ${u.username}</h4>
                <ul style="padding-left:20px; margin-bottom:10px;">
                ${cart.map((i, idx) => `
                    <li>
                        ${i.name} (x${i.qty}) 
                        <span style="cursor:pointer; color:red;" onclick="deleteCartItem('${u.username}', ${idx})">[x]</span>
                    </li>
                `).join("")}
                </ul>
            </div>
        `;
    });

    if (!hasCart) el.innerHTML = "<p>ไม่มีตะกร้าสินค้าค้างอยู่</p>";
}

function deleteCartItem(username, index) {
    const key = "cart_" + username;
    let cart = JSON.parse(localStorage.getItem(key)) || [];
    cart.splice(index, 1);
    
    if (cart.length > 0) {
        localStorage.setItem(key, JSON.stringify(cart));
    } else {
        localStorage.removeItem(key);
    }
    loadCarts();
}

// ================== LOAD ORDERS ==================
function loadOrders() {
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    const el = document.getElementById("order-list");

    if (orders.length === 0) {
        el.innerHTML = "<p>ยังไม่มีคำสั่งซื้อ</p>";
        return;
    }

    // เรียงออเดอร์ใหม่ไปเก่า
    const reversedOrders = [...orders].reverse();

    el.innerHTML = reversedOrders.map(o => `
        <div class="admin-card">
            <h4>#คำสั่งซื้อ (${o.username})</h4>
            <p style="font-size:0.9rem; color:#666;">วันที่: ${o.date || '-'}</p>
            <hr>
            ${o.items.map(i => `<p>- ${i.name} x ${i.qty}</p>`).join("")}
            <p><strong>ยอดรวม: ${o.totalPrice ? o.totalPrice.toLocaleString() : '-'} บาท</strong></p>
        </div>
    `).join("");
}

// ================== INSTALLMENTS (สัญญาผ่อน) ==================
function loadInstallments() {
    const installments = JSON.parse(localStorage.getItem("installments")) || [];
    const el = document.getElementById("installment-list");

    if (installments.length === 0) {
        el.innerHTML = "<p>ยังไม่มีสัญญาเงินผ่อน</p>";
        return;
    }

    el.innerHTML = installments.map(ins => `
        <div class="admin-card">
            <h4>👤 ${ins.username}</h4>
            <p style="font-size:0.8rem">ID: ${ins.id}</p>
            
            <div style="margin: 10px 0;">
                <label>ยอดกู้ (บาท):</label><br>
                <input type="number" value="${ins.total}" 
                    style="width:100px"
                    onchange="updateInstallment('${ins.id}', 'total', this.value)">
            </div>

            <div style="margin: 10px 0;">
                <label>จำนวนงวด:</label><br>
                <input type="number" value="${ins.months}" 
                    style="width:60px"
                    onchange="updateInstallment('${ins.id}', 'months', this.value)">
            </div>

            <p>จ่ายแล้ว: <b>${ins.paid.toLocaleString()}</b> บาท</p>
            <p>คงเหลือ: <b style="color:red">${ins.remaining.toLocaleString()}</b> บาท</p>
            <p>สถานะ: <span class="badge">${ins.status}</span></p>

            <button class="delete-btn" onclick="deleteInstallment('${ins.id}')">
                🗑️ ลบสัญญา
            </button>
        </div>
    `).join("");
}

function updateInstallment(id, field, value) {
    let installments = JSON.parse(localStorage.getItem("installments")) || [];
    const index = installments.findIndex(i => i.id === id);
    if (index === -1) return;

    value = Number(value);
    if (value < 0) {
        alert("ค่าต้องไม่ติดลบ");
        loadInstallments(); // รีโหลดค่าเดิมกลับมา
        return;
    }

    installments[index][field] = value;
    
    // คำนวณยอดคงเหลือใหม่
    installments[index].remaining = Math.max(installments[index].total - installments[index].paid, 0);

    localStorage.setItem("installments", JSON.stringify(installments));
    
    // อัปเดตหน้าจอทันที
    loadInstallments();
}

function deleteInstallment(id) {
    if (!confirm("ยืนยันลบสัญญานี้?")) return;

    let installments = JSON.parse(localStorage.getItem("installments")) || [];
    installments = installments.filter(i => i.id !== id);

    localStorage.setItem("installments", JSON.stringify(installments));
    loadInstallments();
}

// ================== DATA MANAGEMENT ==================
function exportData() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        data[key] = localStorage.getItem(key);
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `thefastmoney_backup_${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!confirm("⚠️ คำเตือน: ข้อมูลปัจจุบันทั้งหมดจะถูกลบและแทนที่ด้วยไฟล์ Backup\nคุณแน่ใจหรือไม่?")) {
        event.target.value = ''; // เคลียร์ช่อง input
        return;
    }

    const reader = new FileReader();
    reader.onload = e => {
        try {
            const data = JSON.parse(e.target.result);
            localStorage.clear();
            for (const key in data) {
                localStorage.setItem(key, data[key]);
            }
            alert("นำเข้าข้อมูลสำเร็จแล้ว! 🎉");
            location.reload();
        } catch (err) {
            alert("ไฟล์ไม่ถูกต้อง หรือรูปแบบผิดพลาด");
        }
    };
    reader.readAsText(file);
}
function loadInstallments() {
    const installments = JSON.parse(localStorage.getItem("installments")) || [];
    const el = document.getElementById("installment-list");

    if (installments.length === 0) {
        el.innerHTML = "<p>ยังไม่มีสัญญาเงินผ่อน</p>";
        return;
    }

    el.innerHTML = installments.map(ins => `
        <div class="admin-card">
            <h4>👤 ${ins.username}</h4>
            <p style="font-size:0.8rem">ID: ${ins.id}</p>

            <p>ยอดกู้: <b>${ins.total.toLocaleString()}</b> บาท</p>
            <p>จ่ายแล้ว: <b>${ins.paid.toLocaleString()}</b> บาท</p>
            <p>คงเหลือ: <b style="color:red">${ins.remaining.toLocaleString()}</b> บาท</p>
            <p>งวดที่เหลือ: <b>${ins.months}</b></p>
            <p>สถานะ: <span class="badge">${ins.status}</span></p>

            <button class="btn-action btn-export"
                onclick="confirmPayment('${ins.id}')"
                ${ins.status === 'paid' ? 'disabled' : ''}>
                ✅ ยืนยันชำระ 1 งวด
            </button>

            <button class="delete-btn"
                onclick="deleteInstallment('${ins.id}')">
                🗑️ ลบสัญญา
            </button>
        </div>
    `).join("");
}
function confirmPayment(id) {
    let installments = JSON.parse(localStorage.getItem("installments")) || [];
    const ins = installments.find(i => i.id === id);
    if (!ins) return;

    const perMonth = Math.ceil(ins.remaining / ins.months);

    ins.paid += perMonth;
    ins.remaining -= perMonth;
    ins.months -= 1;
    ins.lastPaidDate = new Date().toLocaleString();

    if (ins.remaining <= 0 || ins.months <= 0) {
        ins.remaining = 0;
        ins.months = 0;
        ins.status = "paid";
    } else {
        ins.status = "active";
    }

    ins.slipImage = null; // เคลียร์รูปหลังยืนยัน

    localStorage.setItem("installments", JSON.stringify(installments));
    loadInstallments();

    alert("ยืนยันการชำระเรียบร้อย ✅");
}
function loadPendingInstallments() {
    const installments = JSON.parse(localStorage.getItem("installments")) || [];
    const list = document.getElementById("pending-list");

    const pending = installments.filter(i => i.status === "pending");

    if (pending.length === 0) {
        list.innerHTML = "<p>ไม่มีรายการรอตรวจสอบ</p>";
        return;
    }

    list.innerHTML = pending.map(ins => `
        <div class="admin-card">
            <h4>👤 ${ins.username}</h4>
            <p>สัญญา: ${ins.id}</p>
            <p>ยอดที่โอน: <b>${ins.transferAmount.toLocaleString()} บาท</b></p>

            <img src="${ins.slipImage}"
                 style="width:100%; border-radius:8px; margin:10px 0;">

            <button class="btn-action btn-export"
                onclick="confirmPaymentByAdmin('${ins.id}')">
                ✅ ยืนยันการชำระ
            </button>
        </div>
    `).join("");
}
function loadInstallmentHistory() {
    const installments = JSON.parse(localStorage.getItem("installments")) || [];
    const list = document.getElementById("history-list");

    const paid = installments.filter(i => i.status === "paid");

    if (paid.length === 0) {
        list.innerHTML = "<p>ยังไม่มีประวัติ</p>";
        return;
    }

    list.innerHTML = paid.map(ins => `
        <div class="admin-card">
            <h4>👤 ${ins.username}</h4>
            <p>สัญญา: ${ins.id}</p>
            <p>ยอดรวม: ${ins.total.toLocaleString()} บาท</p>
            <p style="color:green;">✅ ชำระครบแล้ว</p>
        </div>
    `).join("");
}
function confirmPaymentByAdmin(id) {
    let installments = JSON.parse(localStorage.getItem("installments")) || [];
    const ins = installments.find(i => i.id === id);
    if (!ins) return;

    // บันทึกประวัติ
    ins.history.push({
        amount: ins.transferAmount,
        date: new Date().toLocaleString(),
        slip: ins.slipImage
    });

    ins.paid += ins.transferAmount;
    ins.remaining -= ins.transferAmount;

    // ล้างข้อมูลสลิป
    ins.slipImage = null;
    ins.transferAmount = null;

    if (ins.remaining <= 0 || ins.months <= 1) {
        ins.remaining = 0;
        ins.months = 0;
        ins.status = "paid"; // 🔥 ย้ายไปประวัติ
    } else {
        ins.months -= 1;
        ins.status = "active"; // กลับไปให้ลูกค้าจ่ายงวดถัดไป
    }

    localStorage.setItem("installments", JSON.stringify(installments));

    loadPendingInstallments();
    loadInstallmentHistory();

    alert("ยืนยันการชำระเรียบร้อย ✅");
}
