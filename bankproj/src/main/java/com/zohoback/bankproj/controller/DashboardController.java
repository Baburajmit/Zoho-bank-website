package com.zohoback.bankproj.controller;

import com.zohoback.bankproj.entity.Transaction;
import com.zohoback.bankproj.entity.User;
import com.zohoback.bankproj.repository.TransactionRepository;
import com.zohoback.bankproj.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("/api")
@CrossOrigin("*")
public class DashboardController {

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private TransactionRepository tranRepo;

    private final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    @GetMapping("/user/{accNo}")
    public ResponseEntity<?> getUserDetails(@PathVariable String accNo) {
        User user = userRepo.findByAccountNumber(accNo);
        if (user == null) return ResponseEntity.badRequest().body("Account Not Found");
        return ResponseEntity.ok(user);
    }

    @GetMapping("/transactions/{accNo}")
    public ResponseEntity<?> getHistory(@PathVariable String accNo){
        User user = userRepo.findByAccountNumber(accNo);
        if (user == null) return ResponseEntity.badRequest().body("Account Not Found");
        return ResponseEntity.ok(tranRepo.findByAccountNumberOrderByIdDesc(accNo));
    }

    @PostMapping("/deposit")
    public ResponseEntity<?> deposit(@RequestBody Transaction tx){
        User user = userRepo.findByAccountNumber(tx.getAccountNumber());
        if (user == null) return ResponseEntity.badRequest().body("Account Not Found");
        if (tx.getAmount() <= 0) return ResponseEntity.badRequest().body("Amount must be positive");
        if (tx.getTime() == null || tx.getTime().isEmpty()) tx.setTime(LocalDateTime.now().format(formatter));
        if (tx.getType() == null || tx.getType().isEmpty()) tx.setType("Deposit");

        user.setBalance(user.getBalance() + tx.getAmount());
        userRepo.save(user);

        tranRepo.save(tx);

        return ResponseEntity.ok("Deposit Successful");
    }

    @PostMapping("/withdraw")
    public ResponseEntity<?> withdraw(@RequestBody Transaction tx){
        User user = userRepo.findByAccountNumber(tx.getAccountNumber());
        if (user == null) return ResponseEntity.badRequest().body("Account Not Found");
        if (tx.getAmount() <= 0) return ResponseEntity.badRequest().body("Amount must be Positive");
        if (tx.getAmount() > user.getBalance()) return ResponseEntity.badRequest().body("Insufficient Balance");
        if (tx.getTime() == null || tx.getTime().isEmpty()) tx.setTime(LocalDateTime.now().format(formatter));
        if (tx.getType() == null || tx.getType().isEmpty()) tx.setType("Withdraw");

        user.setBalance(user.getBalance() - tx.getAmount());
        userRepo.save(user);

        tranRepo.save(tx);

        return ResponseEntity.ok("Withdraw Successful");
    }
}
