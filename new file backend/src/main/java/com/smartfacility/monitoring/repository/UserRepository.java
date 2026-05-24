package com.smartfacility.monitoring.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartfacility.monitoring.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

  
    Optional<User> findByUsername(String username);
}