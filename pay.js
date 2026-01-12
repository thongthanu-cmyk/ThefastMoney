const user = JSON.parse(localStorage.getItem("currentUser"));
if (!user) {
  alert("กรุณาเข้าสู่ระบบ");
  location.href = "index.html";
}

const installments = JSON.parse(localStorage.getItem("installments")) || [];

// 🔥 ดึงสัญญาของ user ทั้งหมดที่ยัง active
const userInstallments = installments.filter(
  i => i.username === user.username && i.status === "active"
);

if (userInstallments.length === 0) {
  alert("ไม่พบสัญญาผ่อน");
  location.href = "index.html";
}

// 🔥 แสดงหลายสัญญา
const list = document.getElementById("installment-list");

userInstallments.forEach((ins, index) => {
  list.innerHTML += `
    <div class="pay-box" style="margin-bottom:30px">
      <h3>📄 สัญญาที่ ${index + 1}</h3>

      <div class="pay-row">
        <span>ยอดรวม</span>
        <b>${ins.total} บาท</b>
      </div>

      <div class="pay-row">
        <span>งวดทั้งหมด</span>
        <b>${ins.months} งวด</b>
      </div>

      <div class="pay-row">
        <span>คงเหลือ</span>
        <b>${ins.remaining} บาท</b>
      </div>

      <input type="number" placeholder="ยอดที่โอน (บาท)" class="pay-amount">

      <input type="file" accept="image/*" class="slip-file">

      <button onclick="submitSlipById('${ins.id}', this)">
        📤 ส่งสลิป
      </button>
    </div>
  `;
});


function submitSlipById(installmentId, btn) {
    const box = btn.closest(".pay-box");
    const fileInput = box.querySelector(".slip-file");
    const amountInput = box.querySelector(".pay-amount");

    const file = fileInput.files[0];
    const amount = Number(amountInput.value);

    if (!file) {
        alert("กรุณาแนบสลิป");
        return;
    }

    if (!amount || amount <= 0) {
        alert("กรุณากรอกยอดที่โอน");
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        let installments = JSON.parse(localStorage.getItem("installments")) || [];
        const ins = installments.find(i => i.id === installmentId);
        if (!ins) return;

        ins.slipImage = reader.result;
        ins.transferAmount = amount;
        ins.status = "pending";

        localStorage.setItem("installments", JSON.stringify(installments));

        btn.disabled = true;
        btn.innerText = "⏳ รอตรวจสอบ";

        alert("ส่งสลิปเรียบร้อย");
    };

    reader.readAsDataURL(file);
}
