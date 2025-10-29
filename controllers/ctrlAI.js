import axios from "axios";

export const askAI = async (req, res) => {
  try {//
    const { question } = req.body;
    const aiResponse = await axios.post("https://nonencyclopedical-unperilously-aleida.ngrok-free.dev/ask", { question });
    res.status(200).json(aiResponse.data);
  } catch (error) {
    res.status(500).json({ error: "AI connection failed" });
  }
};
