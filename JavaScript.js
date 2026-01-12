// ================== ADMIN CONFIG ==================
const ADMIN_ACCOUNT = {
    username: "admin",
    password: "admin123",
    role: "admin"
};

// ================== STATE ==================
let isRegister = false;
let users = JSON.parse(localStorage.getItem("users")) || [];

// ================== USER UTILS ==================
function getCurrentUser() {
    const userStr = localStorage.getItem("currentUser");
    return userStr ? JSON.parse(userStr) : null;
}

// ================== CART SYSTEM ==================
function addToCart(name, price) {
    const user = getCurrentUser();
    
    // ถ้ายังไม่ล็อกอิน ให้เด้งไปหน้าล็อกอิน
    if (!user) {
        openLogin();
        return;
    }

    const cartKey = "cart_" + user.username;
    const cart = JSON.parse(localStorage.getItem(cartKey)) || [];

    // เช็คว่ามีสินค้านี้ในตะกร้าหรือยัง
    const item = cart.find(i => i.name === name);
    if (item) {
        item.qty++;
    } else {
        cart.push({ name, price, qty: 1 });
    }

    localStorage.setItem(cartKey, JSON.stringify(cart));
    updateCartCount();
    
    // (Optional) แจ้งเตือนเล็กน้อยว่าใส่ตะกร้าแล้ว
    // alert(`เพิ่ม ${name} ลงตะกร้าแล้ว`); 
}

function openCart() {
    const user = getCurrentUser();
    if (!user) {
        openLogin();
        return;
    }
    location.href = "cart.html";
}

function updateCartCount() {
    const el = document.getElementById("cart-count");
    if (!el) return;

    const user = getCurrentUser();
    if (!user) {
        el.innerText = 0;
        return;
    }

    const cart = JSON.parse(localStorage.getItem("cart_" + user.username)) || [];
    // รวมจำนวนสินค้าทั้งหมด
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    el.innerText = totalQty;
}

// ================== MODAL (LOGIN/REGISTER) ==================
function openLogin() {
    const modal = document.getElementById("login-modal");
    modal.style.display = "flex";
    switchToLogin(); // เริ่มต้นด้วยหน้า Login เสมอ
}

function closeLogin() {
    document.getElementById("login-modal").style.display = "none";
}

// ================== SWITCH MODE ==================
function switchToRegister() {
    isRegister = true;
    document.getElementById("modal-title").innerText = "สมัครสมาชิก";
    document.getElementById("register-fields").style.display = "block";
    document.getElementById("auth-btn").innerText = "สมัครสมาชิก";
    document.querySelector(".toggle-link").innerHTML = 
        `มีบัญชีอยู่แล้ว? <span onclick="switchToLogin()">เข้าสู่ระบบ</span>`;
}

function switchToLogin() {
    isRegister = false;
    document.getElementById("modal-title").innerText = "เข้าสู่ระบบ";
    document.getElementById("register-fields").style.display = "none";
    document.getElementById("auth-btn").innerText = "เข้าสู่ระบบ";
    document.querySelector(".toggle-link").innerHTML = 
        `ยังไม่มีบัญชี? <span onclick="switchToRegister()">สมัครสมาชิก</span>`;
}

// ================== AUTH SYSTEM ==================
function auth() {
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (!username || !password) {
        return alert("กรุณากรอกชื่อผู้ใช้และรหัสผ่าน");
    }

    // 👑 ADMIN LOGIN
    if (username === ADMIN_ACCOUNT.username) {
        if (password !== ADMIN_ACCOUNT.password) {
            return alert("รหัสแอดมินไม่ถูกต้อง");
        }
        
        localStorage.setItem("currentUser", JSON.stringify({
            username,
            role: "admin"
        }));

        closeLogin();
        updateNavbar();
        location.reload(); // รีโหลดหน้าเพื่ออัปเดต UI ทั้งหมด
        return;
    }

    // ===== REGISTER MODE =====
    if (isRegister) {
        // เช็คการยอมรับเงื่อนไข
        const agreeCheckbox = document.getElementById("agree");
        if (!agreeCheckbox.checked) {
            return alert("กรุณายอมรับข้อตกลงและเงื่อนไข");
        }

        if (username === ADMIN_ACCOUNT.username) {
            return alert("ไม่สามารถใช้ชื่อนี้ได้");
        }

        if (users.some(u => u.username === username)) {
            return alert("มีชื่อผู้ใช้นี้อยู่ในระบบแล้ว");
        }

        // เพิ่ม User ใหม่
        users.push({ username, password, role: "user" });
        localStorage.setItem("users", JSON.stringify(users));

        alert("สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ");
        switchToLogin();
        return;
    }

    // ===== LOGIN MODE =====
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
        return alert("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
    }

    localStorage.setItem("currentUser", JSON.stringify(user));
    closeLogin();
    updateNavbar();
    updateCartCount();
    
    // เคลียร์ช่องกรอกข้อมูล
    usernameInput.value = "";
    passwordInput.value = "";
}

// ================== NAVBAR ==================
function updateNavbar() {
    const user = getCurrentUser();
    const btn = document.querySelector(".login-btn");
    const drop = document.getElementById("userDropdown");

    if (!btn) return;

    if (user) {
        btn.innerText = user.username;
        btn.onclick = () => {
            // Toggle Dropdown
            drop.style.display = (drop.style.display === "block") ? "none" : "block";
        };

        // เพิ่มลิงก์ Admin ถ้าเป็นแอดมิน
        if (user.role === "admin" && !document.getElementById("admin-link")) {
            const a = document.createElement("a");
            a.id = "admin-link";
            a.href = "admin.html"; // ต้องสร้างไฟล์ admin.html แยก
            a.innerText = "Admin Console";
            drop.prepend(a);
        }
    } else {
        btn.innerText = "เข้าสู่ระบบ";
        btn.onclick = openLogin;
        if (drop) drop.style.display = "none";
    }
}

function logout() {
    localStorage.removeItem("currentUser");
    location.href = "index.html";
}

// ปิด Dropdown เมื่อคลิกที่อื่น
window.onclick = function(event) {
    if (!event.target.matches('.login-btn')) {
        const dropdowns = document.getElementsByClassName("dropdown");
        for (let i = 0; i < dropdowns.length; i++) {
            const openDropdown = dropdowns[i];
            if (openDropdown.style.display === "block") {
                openDropdown.style.display = "none";
            }
        }
    }
    // ปิด Modal เมื่อคลิกพื้นหลัง (Login/Product/Policy)
    if (event.target.classList.contains('modal')) {
        event.target.style.display = "none";
    }
}

// ================== POLICY ==================
function openPolicy() {
    document.getElementById("policy-modal").style.display = "flex";
}

function closePolicy() {
    document.getElementById("policy-modal").style.display = "none";
}

function acceptPolicy() {
    document.getElementById("agree").checked = true;
    closePolicy();
}

// ================== PRODUCT DETAIL ==================
let currentProduct = null;

function openProduct(name, price, img, desc) {
    currentProduct = { name, price };

    document.getElementById("pd-name").innerText = name;
    document.getElementById("pd-price").innerText = price.toLocaleString() + " บาท"; // ใส่ลูกน้ำให้ราคา
    document.getElementById("pd-img").src = img;
    document.getElementById("pd-desc").innerText = desc; // แสดงรายละเอียด

    document.getElementById("product-modal").style.display = "flex";
}

function closeProduct() {
    document.getElementById("product-modal").style.display = "none";
    currentProduct = null;
}

// ใส่ตะกร้าจากหน้า Modal
function addDetailToCart() {
    if (!currentProduct) return;
    addToCart(currentProduct.name, currentProduct.price);
    closeProduct();
}

// ซื้อทันทีจากหน้า Modal (ที่หายไปในโค้ดเก่า)
function quickBuyFromPopup() {
    if (!currentProduct) return;
    addToCart(currentProduct.name, currentProduct.price);
    location.href = "cart.html";
}

// ซื้อทันทีจากหน้าหลัก
function quickBuy(name, price) {
    addToCart(name, price);
    location.href = "cart.html";
}

// ================== AD POPUP ==================
window.addEventListener("load", () => {
    // เช็คว่าเคยปิดไปหรือยัง (sessionStorage หายเมื่อปิดบราวเซอร์)
    if (!sessionStorage.getItem("adShown")) {
        setTimeout(() => {
            const adPopup = document.getElementById("ad-popup");
            if(adPopup) adPopup.style.display = "flex";
            
            sessionStorage.setItem("adShown", "true");
        }, 1000); // รอ 1 วินาทีค่อยขึ้น
    }
    
    // เรียกฟังก์ชันเริ่มต้น
    updateNavbar();
    updateCartCount();
});

function closeAd() {
    document.getElementById("ad-popup").style.display = "none";
}
// ================== PROFILE EDIT ==================
function enableEdit() {
    document.querySelectorAll(".profile-row input")
        .forEach(i => i.disabled = false);

    const btn = document.getElementById("saveBtn");
    btn.disabled = false;
    btn.classList.remove("disabled");
}


function saveProfile() {
    const user = getCurrentUser();
    if (!user) return;

    user.firstName = document.getElementById("firstName").value;
    user.lastName = document.getElementById("lastName").value;
    user.email = document.getElementById("profileEmail").value;
    user.phone = document.getElementById("profilePhone").value;
    user.address = document.getElementById("profileAddress").value;

    // อัปเดต currentUser
    localStorage.setItem("currentUser", JSON.stringify(user));

    // อัปเดตใน users array ด้วย
    let users = JSON.parse(localStorage.getItem("users")) || [];
    users = users.map(u => u.username === user.username ? user : u);
    localStorage.setItem("users", JSON.stringify(users));

    // ล็อกช่องอีกครั้ง
    document.querySelectorAll(".profile-row input").forEach(input => {
        input.disabled = true;
    });

    document.getElementById("saveBtn").disabled = true;

    alert("บันทึกข้อมูลเรียบร้อย ✅");
}
function searchProduct() {
    // 1. ดึงค่าจากช่องค้นหา และแปลงเป็นตัวพิมพ์เล็กทั้งหมด (เพื่อให้ค้นหาเจอไม่ว่าจะพิมพ์เล็กหรือใหญ่)
    let input = document.getElementById('search-input').value.toLowerCase();
    
    // 2. ดึงรายการสินค้าทั้งหมดมาเก็บไว้ในตัวแปร
    let cards = document.querySelectorAll('.product-card');
    
    // 3. วนลูปเช็คสินค้าทีละชิ้น
    cards.forEach(card => {
        // หาชื่อสินค้าในแต่การ์ด (อ้างอิง class .product-title หรือส่วนที่เป็นชื่อ)
        let title = card.querySelector('.product-title').innerText.toLowerCase(); // ⚠️ เช็คชื่อ class ชื่อสินค้าด้วยนะครับ
        
        // 4. ถ้าชื่อสินค้า มีคำที่พิมพ์ค้นหาอยู่
        if (title.includes(input)) {
            card.style.display = ""; // แสดงปกติ
        } else {
            card.style.display = "none"; // ซ่อนไปเลย
        }
    });
}