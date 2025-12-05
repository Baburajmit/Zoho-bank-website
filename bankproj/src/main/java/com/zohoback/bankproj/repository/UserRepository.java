package com.zohoback.bankproj.repository;

import com.zohoback.bankproj.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    User findByAccountNumber(String accountNumber);
}
