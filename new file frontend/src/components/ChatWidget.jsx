import { useState, useRef, useEffect } from "react";
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  Chip,
  CircularProgress
} from "@mui/material";

function ChatWidget() {

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [activeChip, setActiveChip] = useState(null);
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef(null);

  const role = localStorage.getItem("role");

 
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

 
  const fetchAndSend = async (text) => {

    if (!text || !text.trim() || loading) return; // ✅ prevent double click

    const cleanText = text.trim();

    
    setMessages(prev => [...prev, {
      type: "user",
      text: cleanText
    }]);

    setLoading(true);

    try {
      const response = await fetch("http://localhost:8080/chat/query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question: cleanText,
          role: role
        })
      });

      const data = await response.json();

      setMessages(prev => [...prev, {
        type: "bot",
        text: data.answer
      }]);

    } catch (error) {
      setMessages(prev => [...prev, {
        type: "bot",
        text: "Error connecting to chatbot."
      }]);
    }

    setLoading(false);
  };

 
  const sendMessage = async () => {
    await fetchAndSend(input);
    setInput("");
    setActiveChip(null);
  };

  
  const handleSuggestion = async (text) => {

    const cleanText = text.replace("•", "").trim();

   
    if (activeChip === cleanText) return;

    setActiveChip(cleanText);

    await fetchAndSend(cleanText);
  };

  return (
    <>
  
  <Button
    onClick={() => setOpen(!open)}
    sx={{
      position: "fixed",
      bottom: 20,
      right: 20,
      borderRadius: "50%",
      width: 60,
      height: 60,
      fontSize: 22,
      background: "#1e6fb9",
      color: "#fff",
      "&:hover": {
        boxShadow: "0 0 15px rgba(30,111,185,0.8)"
      }
    }}
  >
    💬
  </Button>

 
  {open && (
    <Box
      sx={{
        position: "fixed",
        bottom: 90,
        right: 20,
        width: 360,
        height: 520,
        display: "flex",
        flexDirection: "column",

        
        background:
          "linear-gradient(135deg,#021429,#0a2540,#0f4c75)",
        borderRadius: 3,
        border: "1px solid rgba(33,203,243,0.3)",
        boxShadow: "0 0 25px rgba(33,203,243,0.4)",
        color: "#fff",
        overflow: "hidden"
      }}
    >

     
      <Box
        sx={{
          p: 2,
          borderBottom: "1px solid rgba(255,255,255,0.1)"
        }}
      >
        <Typography sx={{ fontWeight: 600 }}>
          🤖 AI Assistant
        </Typography>
      </Box>

     
      <Box
        sx={{
          flexGrow: 1,
          overflowY: "auto",
          p: 2,
          display: "flex",
          flexDirection: "column",
          gap: 1
        }}
      >

        {messages.map((msg, index) => {

          const lines = msg.text.split("\n").filter(l => l.trim());

          return (
            <Box
              key={index}
              sx={{
                display: "flex",
                justifyContent:
                  msg.type === "user" ? "flex-end" : "flex-start"
              }}
            >
              <Box
                sx={{
                  px: 2,
                  py: 1.2,
                  borderRadius: 2,
                  maxWidth: "75%",

                  // ✅ CHAT BUBBLE STYLE
                  background:
                    msg.type === "user"
                      ? "#1e6fb9"
                      : "rgba(255,255,255,0.08)",

                  color: "#fff"
                }}
              >

                {lines.map((line, i) => {

                  if (msg.type === "bot" && line.startsWith("• Explain")) {
                    const clean = line.replace("•", "").trim();

                    return (
                      <Chip
                        key={i}
                        label={clean}
                        onClick={() => handleSuggestion(line)}
                        sx={{
                          mt: 1,
                          mr: 1,
                          color: "#fff",
                          border: "1px solid rgba(255,255,255,0.3)",
                          background:
                            activeChip === clean
                              ? "#1e6fb9"
                              : "transparent"
                        }}
                      />
                    );
                  }

                  return (
                    <Typography key={i} variant="body2">
                      {line}
                    </Typography>
                  );
                })}

              </Box>
            </Box>
          );
        })}

     
        {loading && (
          <Box sx={{ display: "flex", gap: 1 }}>
            <CircularProgress size={16} sx={{ color: "#fff" }} />
            <Typography variant="body2">
              AI is typing...
            </Typography>
          </Box>
        )}

        <div ref={bottomRef}></div>
      </Box>

    
      <Box
        sx={{
          p: 2,
          display: "flex",
          gap: 1,
          borderTop: "1px solid rgba(255,255,255,0.1)"
        }}
      >
        <TextField
          size="small"
          fullWidth
          value={input}
          placeholder="Ask something..."
          onChange={(e) => setInput(e.target.value)}
          sx={{
            input: { color: "#fff" },
            "& .MuiOutlinedInput-root": {
              borderRadius: "20px",
              "& fieldset": {
                borderColor: "rgba(255,255,255,0.3)"
              }
            }
          }}
        />

        <Button
          onClick={sendMessage}
          sx={{
            borderRadius: "50%",
            minWidth: "50px",
            background: "#1e6fb9",
            color: "#fff",
            "&:hover": {
              boxShadow: "0 0 15px rgba(30,111,185,0.8)"
            }
          }}
        >
          ➤
        </Button>
      </Box>

    </Box>
  )}
</>

  );
}

export default ChatWidget;