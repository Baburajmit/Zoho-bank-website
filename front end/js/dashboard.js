let user = null;
let transactions = [];

// DOM Elements
const leftSection = document.getElementById("leftSection");
const menuCard = document.getElementById("menuCard");
const actionPanel = document.getElementById("actionPanel");
const actionTitle = document.getElementById("actionTitle");
const actionBody = document.getElementById("actionBody");
const userGreeting = document.getElementById("userGreeting");
const accountName = document.getElementById("accountName");
const accountNumber = document.getElementById("accountNumber");
const balanceValue = document.getElementById("balanceValue");
const transactionCount = document.getElementById("transactionCount");

// Initialize Dashboard
function initDashboard() {
  if (user && user.name) {
    userGreeting.textContent = `Hello, ${user.name.split(' ')[0]}`;
    accountName.textContent = user.name;
    accountNumber.textContent = formatAccountNumber(user.accountNumber);
    updateQuickStats();
  }
}

function updateQuickStats() {
  if (user) {
    balanceValue.textContent = `₹${user.balance.toFixed(2)}`;
    transactionCount.textContent = transactions.length;
  }
}

function formatAccountNumber(accNumber) {
  const numStr = String(accNumber);
  return `${numStr.substring(0, 4)} ${numStr.substring(4, 8)} ${numStr.substring(8, 12)}`;
}

function showToast(msg, type = "success") {
  const toastContainer = document.getElementById("toastContainer");
  const t = document.createElement("div");
  t.className = "toast " + (type === "success" ? "success" : "error");
  
  const icon = type === "success" ? "✅" : "❌";
  t.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span>${msg}</span>
  `;
  
  toastContainer.appendChild(t);
  
  setTimeout(() => t.classList.add("show"), 20);
  
  setTimeout(() => {
    t.classList.remove("show");
    setTimeout(() => t.remove(), 400);
  }, 3000);
}

// Fetch user data from backend
function fetchUserData() {
  const accNumber = localStorage.getItem("currentAccount");
  if (!accNumber) return;
  
  fetch(`http://localhost:8080/api/user/${accNumber}`)
    .then(res => {
      if (!res.ok) {
        throw new Error("Failed to fetch user data");
      }
      return res.json();
    })
    .then(userData => {
      user = userData;
      initDashboard();
    })
    .catch(error => {
      console.error("Error fetching user data:", error);
      showToast("Failed to load account data", "error");
    });
}

// Fetch transactions from backend
function fetchTransactions() {
  const accNumber = localStorage.getItem("currentAccount");
  if (!accNumber) return;
  
  fetch(`http://localhost:8080/api/transactions/${accNumber}`)
    .then(res => {
      if (!res.ok) {
        throw new Error("Failed to fetch transactions");
      }
      return res.json();
    })
    .then(transactionsData => {
      transactions = Array.isArray(transactionsData) ? transactionsData : [];
      updateQuickStats();
    })
    .catch(error => {
      console.error("Error fetching transactions:", error);
      transactions = [];
    });
}

function computeMenuMoveAndApply() {
  if (window.innerWidth < 768) return;
  
  if (menuCard.classList.contains("moved")) return;
  
  const leftRect = leftSection.getBoundingClientRect();
  const menuRect = menuCard.getBoundingClientRect();
  const moveX = leftRect.left - menuRect.left;
  document.documentElement.style.setProperty('--move-distance', `${moveX}px`);
  
  menuCard.classList.add("moved");
}

function resetMenuMove() {
  if (!menuCard.classList.contains("moved")) return;
  menuCard.classList.remove("moved");
}

function buildActionUI(type) {
  actionTitle.innerText =
    {
      deposit: "Deposit Money",
      withdraw: "Withdraw Money",
      balance: "Account Balance",
      details: "Account Details",
      history: "Transaction History",
    }[type] || "Action";

  switch (type) {
    case "deposit":
      actionBody.innerHTML = `
        <p style="color:#444;margin:0 0 6px">Enter amount to deposit</p>
        <div class="amount-input-container">
          <input id="depositAmt" type="number" placeholder="0.00" min="1" step="0.01" />
        </div>
        <button class="btn" onclick="doDeposit()">Confirm Deposit</button>
      `;
      break;

    case "withdraw":
      actionBody.innerHTML = `
        <p style="color:#444;margin:0 0 6px">Enter amount to withdraw</p>
        <div class="amount-input-container">
          <input id="withdrawAmt" type="number" placeholder="0.00" min="1" step="0.01" />
        </div>
        <button class="btn" onclick="doWithdraw()">Confirm Withdraw</button>
      `;
      break;

    case "balance":
      actionBody.innerHTML = `
        <div class="balance-display">
          <p style="color:#444;margin:0 0 6px">Available balance</p>
          <div class="balance-amount">₹ ${user ? user.balance.toFixed(2) : "0.00"}</div>
          <div class="balance-label">as of ${new Date().toLocaleDateString()}</div>
        </div>
      `;
      break;

    case "details":
      if (!user) {
        actionBody.innerHTML = `<p>Loading account details...</p>`;
        return;
      }
      actionBody.innerHTML = `
        <div class="debit-card">
          <img src="assets/images/Zoho_logo.png" alt="Zoho Logo" class="logo" />
          <div class="chip"></div>
          <div class="holder-name">${(user.name || "USER").toUpperCase()}</div>
          <div class="acc-number">
            ${String(user.accountNumber).replace(/(\d{4})(?=\d)/g, "$1 ")}
          </div>
          <div class="card-footer">
            <div>VALID THRU<br><strong>12/30</strong></div>
            <div><strong>ZOHO BANK</strong></div>
          </div>
        </div>
        <div style="margin-top: 20px; background: #f8f9fa; padding: 15px; border-radius: 10px;">
          <h3 style="margin-bottom: 10px;">Account Information</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div><strong>Account Holder:</strong></div>
            <div>${user.name}</div>
            <div><strong>Account Number:</strong></div>
            <div>${user.accountNumber}</div>
            <div><strong>Current Balance:</strong></div>
            <div>₹${user.balance.toFixed(2)}</div>
            <div><strong>Account Created:</strong></div>
            <div>Active</div>
          </div>
        </div>
      `;
      break;

    case "history":
      if (transactions.length === 0) {
        actionBody.innerHTML = `
          <div style="text-align:center;padding:40px 20px;color:#666;">
            <div style="font-size:3rem;margin-bottom:15px;">📋</div>
            <p>No transactions yet.</p>
            <p style="font-size:0.9rem;margin-top:10px;">Your transactions will appear here once you make a deposit or withdrawal.</p>
          </div>
        `;
      } else {
        actionBody.innerHTML = `
          <div class="history-container">
            ${transactions
              .map(
                (t) => `
                <div class="history-item ${t.type.toLowerCase()}">
                  <div>
                    <strong>${t.type}</strong><br/>
                    <small class="time">${t.time || new Date().toLocaleString()}</small>
                  </div>
                  <div class="amount">₹${t.amount.toFixed(2)}</div>
                </div>`
              )
              .join("")}
          </div>
        `;
      }
      break;
  }
}

function startAction(actionType) {
  if (window.innerWidth >= 768) {
    leftSection.classList.add("fade-out");
    computeMenuMoveAndApply();
  }
  
  buildActionUI(actionType);
  actionPanel.classList.remove("show");
  void actionPanel.offsetWidth;
  actionPanel.classList.add("show");
  actionPanel.setAttribute("aria-hidden", "false");
  
  // Scroll to top of action panel on mobile
  if (window.innerWidth < 768) {
    window.scrollTo(0, 0);
  }
}

function goBack() {
  actionPanel.classList.remove("show");
  actionPanel.setAttribute("aria-hidden", "true");
  
  setTimeout(() => {
    if (window.innerWidth >= 768) {
      resetMenuMove();
      leftSection.classList.remove("fade-out");
    }
  }, 400);
}

function doDeposit() {
  const amount = parseFloat(document.getElementById("depositAmt").value);
  const accNumber = localStorage.getItem("currentAccount");
  
  if (!amount || amount <= 0) {
    showToast("Enter a valid amount", "error");
    return;
  }
  
  if (!accNumber) {
    showToast("Session expired. Please login again.", "error");
    logout();
    return;
  }
  
  const txData = {
    accountNumber: accNumber,
    type: "Deposit",
    amount: amount,
    time: new Date().toLocaleString()
  };
  
  fetch("http://localhost:8080/api/deposit", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(txData)
  })
  .then(res => {
    if (!res.ok) {
      return res.text().then(text => { throw new Error(text); });
    }
    return res.text();
  })
  .then(result => {
    showToast(`₹${amount.toFixed(2)} deposited successfully`, "success");
    
    // Refresh data from backend
    fetchUserData();
    fetchTransactions();
    
    goBack();
  })
  .catch(error => {
    showToast("Deposit failed: " + error.message, "error");
  });
}

function doWithdraw() {
  const amount = parseFloat(document.getElementById("withdrawAmt").value);
  const accNumber = localStorage.getItem("currentAccount");
  
  if (!amount || amount <= 0) {
    showToast("Enter a valid amount", "error");
    return;
  }
  
  if (!accNumber) {
    showToast("Session expired. Please login again.", "error");
    logout();
    return;
  }
  
  const txData = {
    accountNumber: accNumber,
    type: "Withdraw",
    amount: amount,
    time: new Date().toLocaleString()
  };
  
  fetch("http://localhost:8080/api/withdraw", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(txData)
  })
  .then(res => {
    if (!res.ok) {
      return res.text().then(text => { throw new Error(text); });
    }
    return res.text();
  })
  .then(result => {
    showToast(`₹${amount.toFixed(2)} withdrawn successfully`, "success");
    
    // Refresh data from backend
    fetchUserData();
    fetchTransactions();
    
    goBack();
  })
  .catch(error => {
    showToast("Withdrawal failed: " + error.message, "error");
  });
}

function logout() {
  showToast("Logged out successfully", "success");
  setTimeout(() => {
    // Clear all session data
    localStorage.removeItem("currentAccount");
    localStorage.removeItem("rememberedAccount");
    window.location.href = "index.html";
  }, 800);
}

// Event Listeners
window.addEventListener("resize", () => {
  if (window.innerWidth >= 768 && menuCard.classList.contains("moved")) {
    menuCard.classList.remove("moved");
    setTimeout(() => {
      if (actionPanel.classList.contains("show")) {
        computeMenuMoveAndApply();
      }
    }, 10);
  }
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
  // Check if user is logged in
  const accNumber = localStorage.getItem("currentAccount");
  if (!accNumber) {
    showToast("Please login first", "error");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 1500);
    return;
  }
  
  // Fetch initial data
  fetchUserData();
  fetchTransactions();
  
  // Add keyboard shortcuts
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && actionPanel.classList.contains('show')) {
      goBack();
    }
  });
});