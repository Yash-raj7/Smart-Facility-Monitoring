package com.smartfacility.monitoring.controller;

import org.springframework.web.bind.annotation.*;

import com.smartfacility.monitoring.dto.ChatRequest;
import com.smartfacility.monitoring.dto.ChatResponse;
import com.smartfacility.monitoring.service.ChatService;

@RestController
@RequestMapping("/chat")
@CrossOrigin(origins = "http://localhost:5173")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping("/query")
    public ChatResponse handleQuery(@RequestBody ChatRequest request) {

        String answer = chatService.askAI(
            request.getQuestion(),
            request.getRole()  
        );

        return new ChatResponse(answer);
    }

}