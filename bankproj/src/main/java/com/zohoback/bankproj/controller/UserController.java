package com.zohoback.bankproj.controller;

import com.zohoback.bankproj.entity.User;
import com.zohoback.bankproj.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.lang.classfile.instruction.StackInstruction;
import java.time.LocalDateTime;
import java.time.temporal.ChronoField;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin("*")
public class UserController {

    @Autowired
    private UserRepository repo;

    private final Map<String, OTPData> otpStore = new HashMap<>();

    private static class OTPData {
        String otp;
        LocalDateTime generateAt;

        OTPData(String otp, LocalDateTime generateAt) {
            this.otp = otp;
            this.generateAt = generateAt;
        }

        boolean isExpired() {
            return ChronoUnit.MINUTES.between(generateAt, LocalDateTime.now()) > 2;
        }
    }

    private String generateAccNumber() {
        return String.valueOf((long)(Math.random() * 9000000000L) + 1000000000L);
    }

    private String generateOTP() { return String.valueOf((int) (Math.random() * 9000) + 1000); }

    @PostMapping("/create")
    public ResponseEntity<?> create(@RequestBody User u) {

        if (!u.getPin().matches("\\d{4}")) {
            return ResponseEntity.badRequest().body("PIN must be 4 digits");
        }

        u.setBalance(1000.0);

        String acc = generateAccNumber();
        u.setAccountNumber(acc);
        repo.save(u);

        return ResponseEntity.ok("{\"accountNumber\": \"" + acc + "\"}");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User u){

        User dbUser = repo.findByAccountNumber(u.getAccountNumber());

        if (dbUser == null) return ResponseEntity.badRequest().body("Account Not Found");
        if (!dbUser.getPin().equals(u.getPin())) return ResponseEntity.badRequest().body("Invalid PIN");

        return ResponseEntity.ok("SUCCESS");
    }

    @PostMapping("/generate-otp")
    public ResponseEntity<?> generateOTP(@RequestBody Map<String,String> request) {
        String accountNumber = request.get("accountNumber");
        String name = request.get("name");

        User user = repo.findByAccountNumber(accountNumber);
        if (user == null) return ResponseEntity.badRequest().body("Account Not Found");
        if (!user.getName().equals(name)) return ResponseEntity.badRequest().body("Name does not matching");

        String otp = generateOTP();
        otpStore.put(accountNumber, new OTPData(otp, LocalDateTime.now()));

        Map<String, String> response = new HashMap<>();
        response.put("otp",otp);
        response.put("message", "OTP generated successfully");

        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOTP(@RequestBody Map<String, String > request) {
        String accountNumber = request.get("accountNumber");
        String otp = request.get("otp");

        OTPData otpData = otpStore.get(accountNumber);
        if (otpData == null) return ResponseEntity.badRequest().body("No OTP Found This Account");

        if (otpData.isExpired()) {
            otpStore.remove(accountNumber);
            return ResponseEntity.badRequest().body("OTP has Expired");
        }

        if (!otpData.otp.equals(otp)) return ResponseEntity.badRequest().body("Invalid OTP");

        return ResponseEntity.ok("OTP verified successfully");
    }

    @PostMapping("reset-pin")
    public ResponseEntity<?> resetOTP(@RequestBody Map<String, String> request) {
        String accountNumber = request.get("accountNumber");
        String otp = request.get("otp");
        String newPin = request.get("newPin");

        OTPData otpData = otpStore.get(accountNumber);

        if (otpData == null) return ResponseEntity.badRequest().body("No OTP found this account");

        if (otpData.isExpired()) {
            otpStore.remove(accountNumber);
            return ResponseEntity.badRequest().body("OTP has Expired");
        }

        if (!otpData.otp.equals(otp)) return ResponseEntity.badRequest().body("Invalid OTP");

        User user = repo.findByAccountNumber(accountNumber);

        if (user == null) return ResponseEntity.badRequest().body("Account Not Found");
        if (!newPin.matches("\\d{4}")) return ResponseEntity.badRequest().body("Pin must be 4 digits");

        user.setPin(newPin);
        repo.save(user);

        otpStore.remove(accountNumber);

        Map<String, String> response = new HashMap<>();
        response.put("message", "PIN reset successful");

        return ResponseEntity.ok(response);
    }
}
