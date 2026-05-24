package com.smartfacility.monitoring.service;

import org.springframework.stereotype.Service;
import com.smartfacility.monitoring.entity.Alert;
import com.smartfacility.monitoring.repository.AlertRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ChatService {

    private final AlertRepository alertRepository;

    public ChatService(AlertRepository alertRepository) {
        this.alertRepository = alertRepository;
    }

   
    private int editDistance(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];

        for (int i = 0; i <= a.length(); i++) dp[i][0] = i;
        for (int j = 0; j <= b.length(); j++) dp[0][j] = j;

        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) {
                    dp[i][j] = dp[i - 1][j - 1];
                } else {
                    dp[i][j] = 1 + Math.min(
                            dp[i - 1][j - 1],
                            Math.min(dp[i - 1][j], dp[i][j - 1])
                    );
                }
            }
        }
        return dp[a.length()][b.length()];
    }

    
    private boolean fuzzyMatch(String question, String keyword) {
        String[] words = question.split(" ");

        for (String word : words) {
            if (word.equals(keyword)) return true;
            if (editDistance(word, keyword) <= 2) return true;
        }
        return false;
    }

   
    private Intent detectIntent(String question) {

        if ((fuzzyMatch(question, "why") ||
             fuzzyMatch(question, "reason") ||
             fuzzyMatch(question, "cause") ||
             fuzzyMatch(question, "solve")) // ✅ added
                && fuzzyMatch(question, "alert")) {

            return Intent.WHY_ALERT;
        }

        if (fuzzyMatch(question, "show") || fuzzyMatch(question, "list")) {
            return Intent.SHOW_ALL_ALERTS;
        }

        if (fuzzyMatch(question, "critical")) {
            return Intent.CRITICAL_DEVICES;
        }

        if (fuzzyMatch(question, "pending")) {
            return Intent.PENDING_ALERTS;
        }

        if (fuzzyMatch(question, "summary")) {
            return Intent.SUMMARY;
        }

        return Intent.UNKNOWN;
    }

    //  MAIN METHOD
    public String askAI(String question, String role) {

        try {
            question = question.toLowerCase();

            List<Alert> allAlerts = alertRepository.findAll();

            List<Alert> activeAlerts = allAlerts.stream()
                    .filter(a -> a.getAlertStatus().name().equals("ACTIVE"))
                    .collect(Collectors.toList());

            List<Alert> pendingAlerts = allAlerts.stream()
                    .filter(a -> a.getAlertStatus().name().equals("ACKNOWLEDGED"))
                    .collect(Collectors.toList());

            if (activeAlerts.isEmpty()) {
                return "✅ There are currently no active alerts in the system.";
            }

            Intent intent = detectIntent(question);

            switch (intent) {

                
                case WHY_ALERT:

                    if (activeAlerts.size() == 1) {
                        return formatAlertByRole(activeAlerts.get(0), role);
                    }

                    String response = "⚠ There are " + activeAlerts.size() + " active alerts.\n\n";

                   
                    response += "📋 Alerts Overview:\n";

                    for (Alert alert : activeAlerts) {
                        response += "• " + alert.getDevice().getDeviceName()
                                + " | " + alert.getSensorType()
                                + " | " + alert.getSeverity() + "\n";
                    }

                   
                    response += "\n👉 Ask for specific alert:\n";

                    for (Alert alert : activeAlerts) {
                        response += "• Explain "
                                + alert.getDevice().getDeviceName()
                                + " " + alert.getSensorType() + "\n";
                    }

                    return response;

                case SHOW_ALL_ALERTS:

                    String result = "📋 Active Alerts:\n\n";

                    for (Alert alert : activeAlerts) {
                        result += "• " + alert.getDevice().getDeviceName()
                                + " | " + alert.getSensorType()
                                + " | " + alert.getSeverity() + "\n";
                    }

                    return result;

                case CRITICAL_DEVICES:

                    List<Alert> criticalAlerts = activeAlerts.stream()
                            .filter(a -> a.getSeverity().equals("CRITICAL"))
                            .collect(Collectors.toList());

                    if (criticalAlerts.isEmpty()) {
                        return "✅ No devices are critical.";
                    }

                    String criticalResult = "🚨 Critical Devices:\n\n";

                    for (Alert alert : criticalAlerts) {
                        criticalResult += "• " + alert.getDevice().getDeviceName() + "\n";
                    }

                    return criticalResult;

                case PENDING_ALERTS:

                    if (pendingAlerts.isEmpty()) {
                        return "✅ No pending alerts.";
                    }

                    return "⏳ " + pendingAlerts.size()
                            + " alerts are waiting for technician resolution.";

                case SUMMARY:

                    long critical = activeAlerts.stream()
                            .filter(a -> a.getSeverity().equals("CRITICAL"))
                            .count();

                    long warning = activeAlerts.stream()
                            .filter(a -> a.getSeverity().equals("WARNING"))
                            .count();

                    return "📊 Alert Summary:\n\n"
                            + "🔴 Critical: " + critical + "\n"
                            + "🟡 Warning: " + warning + "\n"
                            + "📋 Total: " + activeAlerts.size();

                case UNKNOWN:

                    
                    for (Alert alert : activeAlerts) {

                        String deviceName = alert.getDevice().getDeviceName().toLowerCase();
                        String sensorType = alert.getSensorType().toLowerCase();

                        if (question.contains(deviceName) && question.contains(sensorType)) {
                            return formatAlertByRole(alert, role);
                        }
                    }

                   
                    for (Alert alert : activeAlerts) {

                        String deviceName = alert.getDevice().getDeviceName().toLowerCase();

                        if (question.contains(deviceName)) {

                            String clarify = "⚠ Multiple alerts found for "
                                    + alert.getDevice().getDeviceName() + "\n\n";

                            clarify += "Please choose one:\n";

                            for (Alert a : activeAlerts) {
                                if (a.getDevice().getDeviceName()
                                        .equals(alert.getDevice().getDeviceName())) {

                                    clarify += "• Explain "
                                            + a.getDevice().getDeviceName()
                                            + " " + a.getSensorType() + "\n";
                                }
                            }

                            return clarify;
                        }
                    }

                    return "💡 Try asking:\n"
                            + "• Why did alert occur?\n"
                            + "• How to solve alert\n"
                            + "• Show all alerts\n"
                            + "• Which device is critical\n"
                            + "• Explain Room-101 Temperature";
            }

            return "I couldn't understand your request.";

        } catch (Exception e) {
            e.printStackTrace();
            return "Error processing your request.";
        }
    }

    
    private String formatAlertByRole(Alert alert, String role) {

        if ("ADMIN".equalsIgnoreCase(role)) {
            return "📍 Device: " + alert.getDevice().getDeviceName()
                    + "\n⚠ Severity: " + alert.getSeverity()
                    + "\n\n🧠 Explanation:\n" + alert.getMessage()
                    + "\n\n📊 Impact:\nDevice requires monitoring and action.";
        }

        return "📍 Device: " + alert.getDevice().getDeviceName()
                + "\n📡 Sensor: " + alert.getSensorType()
                + "\n📊 Value: " + alert.getActualValue()
                + "\n\n⚠ Issue:\n" + alert.getMessage()
                + "\n\n🔧 Actions:\n"
                + "• Check cooling system\n"
                + "• Inspect hardware\n"
                + "• Validate sensors";
    }
}