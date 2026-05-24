package com.smartfacility.monitoring.dto;

public class ChatRequest {

    private String question;
    private String role;  

    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
