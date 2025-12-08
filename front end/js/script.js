const flipper = document.getElementById("flipper");

function flipTo(view) {
  const leftImg = document.getElementById("leftImage");
  const leftTitle = document.getElementById("leftTitle");
  const leftText = document.getElementById("leftText");
  const infoSection = document.getElementById("leftInfo");

  infoSection.classList.add("switching");

  setTimeout(() => {
    if (view === "login") {
      flipper.classList.add("flipped");
      leftImg.src = "assets/images/login_image.png";
      leftTitle.textContent = "Access Your Account";
      leftText.textContent =
        "Login securely to manage your Zoho Bank account, track your transactions, and make easy transfers.";
    } else {
      flipper.classList.remove("flipped");
      leftImg.src = "assets/images/createAccount_image.jpg";
      leftTitle.textContent = "Your Future, Your Bank";
      leftText.textContent =
        "Open your Zoho Bank account instantly and take the first step toward a secure digital future.";
    }
    setTimeout(() => infoSection.classList.remove("switching"), 300);
  }, 250);
}

function togglePin(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input || !btn) return;
  btn.classList.remove("animate");
  void btn.offsetWidth;
  btn.classList.add("animate");

  if (input.type === "password") {
    input.type = "text";
    btn.classList.add("show");
    btn.querySelector('.eye-icon').classList.replace('fa-eye', 'fa-eye-slash');
  } else {
    input.type = "password";
    btn.classList.remove("show");
    btn.querySelector('.eye-icon').classList.replace('fa-eye-slash', 'fa-eye');
  }
}

function showToast(msg, type = "success") {
  const toastContainer = document.getElementById("toastContainer");
  const t = document.createElement("div");
  t.className = "toast " + (type === "success" ? "success" : type === "error" ? "error" : "warning");
  
  const icon = type === "success" ? "✅" : type === "error" ? "❌" : "⚠️";
  t.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span>${msg}</span>
  `;
  
  toastContainer.appendChild(t);
  
  setTimeout(() => t.classList.add("show"), 20);
  
  setTimeout(() => {
    t.classList.remove("show");
    setTimeout(() => t.remove(), 400);
  }, 4000);
}

function showLoading(show) {
  const overlay = document.getElementById("loadingOverlay");
  if (show) {
    overlay.classList.add("show");
  } else {
    overlay.classList.remove("show");
  }
}

function validateName(name) {
  if (!name || name.trim().length < 2) {
    return "Name must be at least 2 characters long";
  }
  
  if (!/^[a-zA-Z\s]+$/.test(name)) {
    return "Name can only contain letters and spaces";
  }
  
  return null;
}

function validatePin(pin) {
  if (!pin || pin.length !== 4) {
    return "PIN must be exactly 4 digits";
  }
  
  if (!/^\d{4}$/.test(pin)) {
    return "PIN must contain only numbers";
  }
  
  return null;
}

function validateAccountNumber(accNo) {
  if (!accNo || accNo.length < 10) {
    return "Please enter a valid account number";
  }
  
  if (!/^\d+$/.test(accNo)) {
    return "Account number must contain only numbers";
  }
  
  return null;
}

function confirmAccount(choice) {
  const msg = document.getElementById("createMsg");

  if (choice === 2) {
    msg.textContent = "Account creation cancelled.";
    msg.style.color = "var(--error)";
    return;
  }

  const name = document.getElementById("newName").value.trim();
  const pin = document.getElementById("newPin").value.trim();

  const nameError = validateName(name);
  if (nameError) {
    msg.textContent = nameError;
    msg.style.color = "var(--error)";
    return;
  }

  const pinError = validatePin(pin);
  if (pinError) {
    msg.textContent = pinError;
    msg.style.color = "var(--error)";
    return;
  }

  showLoading(true);

  fetch("http://localhost:8080/api/create", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ name, pin })
  })
  .then(res => res.json())
  .then(data => {
    showLoading(false);
    showToast("Account created! Your Account No: " + data.accountNumber, "success");

    msg.innerHTML = `Account created!<br>Account Number: <b>${data.accountNumber}</b>`;
    msg.style.color = "var(--accent)";
    
    // Clear form fields
    document.getElementById("newName").value = "";
    document.getElementById("newPin").value = "";
  })
  .catch((error) => {
    showLoading(false);
    showToast("Server Error: " + error.message, "error");
    msg.textContent = "Failed to create account. Please try again.";
    msg.style.color = "var(--error)";
  });
}

function login() {
  const accNumber = document.getElementById("accNumber").value.trim();
  const pin = document.getElementById("accPin").value.trim();
  const rememberMe = document.getElementById("rememberMe").checked;
  const msg = document.getElementById("loginMsg");

  const accErr = validateAccountNumber(accNumber);
  if (accErr) {
    msg.textContent = accErr;
    msg.style.color = "var(--error)";
    return;
  }

  const pinErr = validatePin(pin);
  if (pinErr) {
    msg.textContent = pinErr;
    msg.style.color = "var(--error)";
    return;
  }

  showLoading(true);

  fetch("http://localhost:8080/api/login" , {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ accountNumber: accNumber, pin })
  })
  .then(res => {
    if (!res.ok) {
      return res.text().then(text => { throw new Error(text); });
    }
    return res.text();
  })
  .then(result => {
    showLoading(false);
    
    if (result === "SUCCESS") {
      showToast("Login Successful!", "success");
      msg.textContent = "Login successful! Redirecting...";
      msg.style.color = "var(--accent)";
      
      // Store account number in localStorage
      localStorage.setItem("currentAccount", accNumber);
      
      // Remember me feature
      if (rememberMe) {
        localStorage.setItem("rememberedAccount", accNumber);
      } else {
        localStorage.removeItem("rememberedAccount");
      }
      
      // Redirect to dashboard
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 1000);
    } else {
      msg.textContent = result;
      msg.style.color = "var(--error)";
      showToast(result, "error");
    }
  })
  .catch((error) => {
    showLoading(false);
    msg.textContent = error.message || "Login failed. Please try again.";
    msg.style.color = "var(--error)";
    showToast("Login failed: " + error.message, "error");
  });
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
  // Check if user is already logged in
  if (localStorage.getItem("currentAccount") && window.location.pathname.endsWith("index.html")) {
    window.location.href = "dashboard.html";
  }
  
  // Load remembered account
  const rememberedAccount = localStorage.getItem("rememberedAccount");
  if (rememberedAccount) {
    document.getElementById("accNumber").value = rememberedAccount;
    document.getElementById("rememberMe").checked = true;
  }
  
  // Clear error messages on input
  const inputs = document.querySelectorAll('input');
  inputs.forEach(input => {
    input.addEventListener('input', function() {
      const msg = this.id.includes('new') ? 
        document.getElementById('createMsg') : 
        document.getElementById('loginMsg');
      msg.textContent = '';
    });
  });
  
  // Allow form submission with Enter key
  document.getElementById('newPin').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      confirmAccount(1);
    }
  });
  
  document.getElementById('accPin').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      login();
    }
  });
});


// Terms & Conditions Modal Functions
function openTermsModal() {
  document.getElementById('termsModal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
  document.body.style.overflow = 'auto';
}

function acceptTerms() {
  const readTerms = document.getElementById('readTerms').checked;
  if (!readTerms) {
    showToast("Please read and accept the Terms & Conditions", "warning");
    return;
  }
  
  document.getElementById('termsCheck').checked = true;
  closeModal('termsModal');
  showToast("Terms & Conditions accepted", "success");
}

// Update the terms link in HTML to call openTermsModal()
// Change: <a href="#" class="terms-link" onclick="openTermsModal(); return false;">Terms & Conditions</a>

// Forgot PIN Functions
// Forgot PIN Functions - UPDATED
let forgotPinData = {
  accountNumber: '',
  name: '',
  otp: '',
  generatedOTP: '' // Store the generated OTP
};

let otpTimerInterval;

function openForgotPinModal() {
  resetForgotPinSteps();
  document.getElementById('forgotPinModal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function resetForgotPinSteps() {
  // Reset all steps
  document.querySelectorAll('.step').forEach(step => step.classList.remove('active'));
  document.getElementById('step1').classList.add('active');
  
  // Clear inputs
  document.getElementById('resetAccNumber').value = '';
  document.getElementById('resetName').value = '';
  document.querySelectorAll('.otp-container input').forEach(input => input.value = '');
  document.getElementById('newResetPin').value = '';
  document.getElementById('confirmResetPin').value = '';
  
  // Clear messages
  ['step1Msg', 'step2Msg', 'step3Msg'].forEach(id => {
    document.getElementById(id).textContent = '';
  });
  
  // Clear timer
  if (otpTimerInterval) {
    clearInterval(otpTimerInterval);
  }
  
  // Reset OTP display
  const otpDisplay = document.getElementById('otpDisplay');
  if (otpDisplay) otpDisplay.remove();
  
  // Reset data
  forgotPinData = { accountNumber: '', name: '', otp: '', generatedOTP: '' };
}

function verifyAccount() {
  const accountNumber = document.getElementById('resetAccNumber').value.trim();
  const name = document.getElementById('resetName').value.trim();
  const msg = document.getElementById('step1Msg');
  const btn = document.getElementById('verifyBtn');
  
  if (!accountNumber || accountNumber.length < 10) {
    msg.textContent = "Please enter a valid account number";
    msg.style.color = "var(--error)";
    return;
  }
  
  if (!name || name.length < 2) {
    msg.textContent = "Please enter your full name";
    msg.style.color = "var(--error)";
    return;
  }
  
  // Show loading
  btn.classList.add('loading');
  msg.textContent = '';
  
  fetch("http://localhost:8080/api/generate-otp", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ accountNumber, name })
  })
  .then(res => res.json())
  .then(data => {
    btn.classList.remove('loading');
    
    if (data.otp) {
      forgotPinData.accountNumber = accountNumber;
      forgotPinData.name = name;
      forgotPinData.generatedOTP = data.otp; // Store the OTP
      
      showToast("OTP generated successfully", "success");
      msg.textContent = "Account verified! OTP generated.";
      msg.style.color = "var(--accent)";
      
      // Move to step 2
      document.getElementById('step1').classList.remove('active');
      document.getElementById('step2').classList.add('active');
      
      // Display OTP on screen (for demo/testing)
      displayOTPOnScreen(data.otp);
      
      // Start OTP timer
      startOTPTimer();
      
    } else {
      msg.textContent = data.message || "Failed to generate OTP";
      msg.style.color = "var(--error)";
    }
  })
  .catch(error => {
    btn.classList.remove('loading');
    msg.textContent = "Failed to verify account. Please try again.";
    msg.style.color = "var(--error)";
    showToast("Verification failed: " + error.message, "error");
  });
}

function displayOTPOnScreen(otp) {
  // Remove existing OTP display if any
  const existingDisplay = document.getElementById('otpDisplay');
  if (existingDisplay) existingDisplay.remove();
  
  // Create OTP display element
  const otpDisplay = document.createElement('div');
  otpDisplay.id = 'otpDisplay';
  otpDisplay.className = 'otp-display';
  otpDisplay.innerHTML = `
    <div class="otp-display-box">
      <span class="otp-label">Your OTP:</span>
      <span class="otp-value">${otp}</span>
      <small class="otp-note-demo">(For demo purposes only. In production, OTP would be sent via SMS/Email)</small>
    </div>
  `;
  
  // Insert after OTP note
  const otpNote = document.querySelector('.otp-note');
  otpNote.parentNode.insertBefore(otpDisplay, otpNote.nextSibling);
}

function verifyOTP() {
  const inputs = document.querySelectorAll('.otp-container input');
  const userEnteredOTP = Array.from(inputs).map(input => input.value).join('');
  const msg = document.getElementById('step2Msg');
  const btn = document.getElementById('verifyOtpBtn');
  
  if (userEnteredOTP.length !== 4) {
    msg.textContent = "Please enter the complete 4-digit OTP";
    msg.style.color = "var(--error)";
    return;
  }
  
  btn.classList.add('loading');
  msg.textContent = '';
  
  // Verify OTP with backend
  fetch("http://localhost:8080/api/verify-otp", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ 
      accountNumber: forgotPinData.accountNumber,
      otp: userEnteredOTP
    })
  })
  .then(res => {
    if (!res.ok) {
      return res.text().then(text => { throw new Error(text); });
    }
    return res.text();
  })
  .then(result => {
    btn.classList.remove('loading');
    
    if (result.includes("successfully")) {
      // Store verified OTP
      forgotPinData.otp = userEnteredOTP;
      
      // Move to step 3
      document.getElementById('step2').classList.remove('active');
      document.getElementById('step3').classList.add('active');
      
      clearInterval(otpTimerInterval);
      showToast("OTP verified successfully", "success");
      
      // Remove OTP display
      const otpDisplay = document.getElementById('otpDisplay');
      if (otpDisplay) otpDisplay.remove();
      
    } else {
      msg.textContent = result;
      msg.style.color = "var(--error)";
    }
  })
  .catch(error => {
    btn.classList.remove('loading');
    msg.textContent = error.message || "Invalid OTP";
    msg.style.color = "var(--error)";
    showToast("OTP verification failed", "error");
  });
}

function startOTPTimer() {
  let timeLeft = 120; // 2 minutes in seconds
  const timerElement = document.getElementById('otpTimer');
  
  otpTimerInterval = setInterval(() => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    
    timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    if (timeLeft <= 30) {
      timerElement.style.color = "var(--error)";
    }
    
    if (timeLeft <= 0) {
      clearInterval(otpTimerInterval);
      timerElement.textContent = "00:00";
      showToast("OTP expired. Please request a new one.", "warning");
    }
    
    timeLeft--;
  }, 1000);
}

function resendOTP() {
  if (!forgotPinData.accountNumber || !forgotPinData.name) {
    showToast("Please verify account first", "warning");
    return;
  }
  
  // Clear timer
  if (otpTimerInterval) {
    clearInterval(otpTimerInterval);
  }
  
  // Clear OTP inputs
  document.querySelectorAll('.otp-container input').forEach(input => input.value = '');
  
  // Clear message
  document.getElementById('step2Msg').textContent = '';
  
  // Show loading
  document.getElementById('verifyOtpBtn').classList.add('loading');
  
  // Request new OTP
  fetch("http://localhost:8080/api/generate-otp", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ 
      accountNumber: forgotPinData.accountNumber, 
      name: forgotPinData.name 
    })
  })
  .then(res => res.json())
  .then(data => {
    document.getElementById('verifyOtpBtn').classList.remove('loading');
    
    if (data.otp) {
      forgotPinData.generatedOTP = data.otp; // Update stored OTP
      
      // Update OTP display
      const otpDisplay = document.getElementById('otpDisplay');
      if (otpDisplay) {
        const otpValue = otpDisplay.querySelector('.otp-value');
        if (otpValue) otpValue.textContent = data.otp;
      } else {
        displayOTPOnScreen(data.otp);
      }
      
      showToast("New OTP generated", "success");
      document.getElementById('step2Msg').textContent = "New OTP generated!";
      document.getElementById('step2Msg').style.color = "var(--accent)";
      
      // Reset timer
      startOTPTimer();
    }
  })
  .catch(error => {
    document.getElementById('verifyOtpBtn').classList.remove('loading');
    showToast("Failed to resend OTP", "error");
  });
}

function setNewPIN() {
  const newPin = document.getElementById('newResetPin').value.trim();
  const confirmPin = document.getElementById('confirmResetPin').value.trim();
  const msg = document.getElementById('step3Msg');
  const btn = document.getElementById('setPinBtn');
  
  // Validate PIN
  if (!newPin || newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
    msg.textContent = "Please enter a valid 4-digit PIN";
    msg.style.color = "var(--error)";
    return;
  }
  
  if (newPin !== confirmPin) {
    msg.textContent = "PINs do not match";
    msg.style.color = "var(--error)";
    return;
  }
  
  // Check if OTP was verified
  if (!forgotPinData.otp) {
    msg.textContent = "Please complete OTP verification first";
    msg.style.color = "var(--error)";
    return;
  }
  
  btn.classList.add('loading');
  msg.textContent = '';
  
  // Call reset PIN API with verified OTP
  fetch("http://localhost:8080/api/reset-pin", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ 
      accountNumber: forgotPinData.accountNumber,
      otp: forgotPinData.otp, // Use the verified OTP
      newPin: newPin
    })
  })
  .then(res => {
    if (!res.ok) {
      return res.text().then(text => { throw new Error(text); });
    }
    return res.json(); // Changed to .json() since backend returns JSON
  })
  .then(data => {
    btn.classList.remove('loading');
    
    if (data.message && data.message.includes("successful")) {
      // Move to success step
      document.getElementById('step3').classList.remove('active');
      document.getElementById('step4').classList.add('active');
      showToast("PIN reset successfully!", "success");
    } else {
      msg.textContent = data.message || "Failed to reset PIN";
      msg.style.color = "var(--error)";
    }
  })
  .catch(error => {
    btn.classList.remove('loading');
    msg.textContent = error.message || "Failed to reset PIN. Please try again.";
    msg.style.color = "var(--error)";
    showToast("PIN reset failed: " + error.message, "error");
  });
}

// Update moveToNext function for OTP inputs
function moveToNext(current) {
  const inputs = document.querySelectorAll('.otp-container input');
  const currentInput = inputs[current - 1];
  const nextInput = inputs[current];
  
  // Allow only numbers
  currentInput.value = currentInput.value.replace(/\D/g, '');
  
  if (currentInput.value.length === 1 && nextInput) {
    nextInput.focus();
  }
  
  // Auto-submit if all OTP digits entered
  if (current === 4) {
    const allFilled = Array.from(inputs).every(input => input.value.length === 1);
    if (allFilled) {
      // Small delay to allow last digit to be processed
      setTimeout(verifyOTP, 100);
    }
  }
}