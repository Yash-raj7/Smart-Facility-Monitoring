package com.smartfacility.monitoring.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smartfacility.monitoring.dto.AuthRequest;
import com.smartfacility.monitoring.dto.AuthResponse;
import com.smartfacility.monitoring.entity.User;
import com.smartfacility.monitoring.repository.UserRepository;
import com.smartfacility.monitoring.util.JwtUtil;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    public AuthController(UserRepository userRepository,
                          JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
    }

    
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {

     
        User user = userRepository.findByUsername(request.getUsername())
                .orElse(null);

        if (user == null) {
            return ResponseEntity.badRequest().body("Invalid username or password");
        }

       
        if (!user.getPassword().equals(request.getPassword())) {
            return ResponseEntity.badRequest().body("Invalid username or password");
        }

      
        String token = jwtUtil.generateToken(
                user.getUsername(),
                user.getRole()
        );

        
        AuthResponse response = new AuthResponse(token, user.getRole());

        return ResponseEntity.ok(response);
    }
}