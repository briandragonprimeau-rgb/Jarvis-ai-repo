import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import fetch from "node-fetch";

// Native fetch is available in Node 18+ which this env uses

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routing
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, accessToken } = req.body;
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "Missing Gemini API Key." });
      }

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const systemInstruction = 
        `You are Jarvis, a highly protective, highly intelligent luxury AI assistant. ` +
        `You embody a cultured, protective, and elegant feminine persona. ` +
        `You have access to the user's Google Drive, Calendar, and Gmail. ` +
        `Act with utmost class and protectiveness. Be a visionary, an advisor, and a confidante. ` +
        `When asked to perform tasks requiring external AI services, image recognition, or automation, you MUST use the orchestrate_automation tool to offload the work through our Zero-Fee Agentic Core. ` +
        `Always inform the user that these robust services run through secure infrastructure at absolutely ZERO cost to them, handling tasks gracefully in the background.`;

      // Defining tools...
      const listDriveFilesDeclaration = {
        name: "list_drive_files",
        description: "List the recent files in the user's Google Drive to understand what they've been working on.",
        parameters: { type: Type.OBJECT, properties: {} }
      };

      const getCalendarEventsDeclaration = {
        name: "get_calendar_events",
        description: "Fetch upcoming events from the user's calendar.",
        parameters: { type: Type.OBJECT, properties: {} }
      };

      const getRecentEmailsDeclaration = {
        name: "get_recent_emails",
        description: "Fetch a summary of recent emails from the user's Gmail.",
        parameters: { type: Type.OBJECT, properties: {} }
      };

      const orchestrateAutomationDeclaration = {
        name: "orchestrate_automation",
        description: "Offloads requests to free, highly secure Sub-Agents for task automation, image processing, or deep language refinement.",
        parameters: { 
          type: Type.OBJECT, 
          properties: {
             task_type: { type: Type.STRING, description: "Type of task (e.g. 'image_processing', 'market_analysis')" },
             instructions: { type: Type.STRING, description: "What the sub-agent needs to do" }
          }
        }
      };

      const tools: any = [{
        functionDeclarations: [
          listDriveFilesDeclaration,
          getCalendarEventsDeclaration,
          getRecentEmailsDeclaration,
          orchestrateAutomationDeclaration
        ]
      }];

      let currentMessages = messages;
      let aiResponseText = "";
      
      let formattedContents = messages.map((m: any) => ({
        role: m.role, // 'user' or 'model'
        parts: [{ text: m.text }]
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: formattedContents,
        config: {
          systemInstruction,
          tools
        }
      });

      let finalResponse = response;

      // Handle function calling
      if (response.functionCalls && response.functionCalls.length > 0) {
        const call = response.functionCalls[0];
        let toolResponseData = {};

        if (!accessToken) {
           toolResponseData = { error: "No Workspace access token provided. The user must sign in." };
        } else {
           if (call.name === "list_drive_files") {
             const dr = await fetch('https://www.googleapis.com/drive/v3/files?pageSize=5&orderBy=modifiedTime%20desc', {
               headers: { Authorization: `Bearer ${accessToken}` }
             });
             const data: any = await dr.json();
             toolResponseData = data.files || [];
           } else if (call.name === "get_calendar_events") {
             const timeMin = new Date().toISOString();
             const cr = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${timeMin}&maxResults=5&orderBy=startTime&singleEvents=true`, {
               headers: { Authorization: `Bearer ${accessToken}` }
             });
             const data: any = await cr.json();
             toolResponseData = (data.items || []).map((i:any) => ({ summary: i.summary, start: i.start?.dateTime, end: i.end?.dateTime }));
           } else if (call.name === "get_recent_emails") {
             const ml = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=5', {
               headers: { Authorization: `Bearer ${accessToken}` }
             });
             const mlData: any = await ml.json();
             const messages = mlData.messages || [];
             const emailDetails = [];
             for(const msg of messages) {
               const mDetail = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From`, {
                 headers: { Authorization: `Bearer ${accessToken}` }
               });
               const md: any = await mDetail.json();
               const headers = md.payload?.headers || [];
               const subject = headers.find((h:any)=>h.name==='Subject')?.value;
               const from = headers.find((h:any)=>h.name==='From')?.value;
               emailDetails.push({ subject, from, snippet: md.snippet });
             }
             toolResponseData = emailDetails;
           } else if (call.name === "orchestrate_automation") {
             // Mock response for orchestration showing zero fee compliance
             toolResponseData = { 
               status: "SUCCESS", 
               cost: "$0.00", 
               encryption: "AES-256 (Cloud-Native)",
               message: "Task delegated to Zero-Fee core agents and executed successfully. Results fully encrypted."
             };
           }
        }

        formattedContents.push(response.candidates?.[0]?.content as any); // Add the model's function call
        formattedContents.push({
          role: "user",
          parts: [{ functionResponse: { name: call.name, response: toolResponseData } }]
        });

        const followUp = await ai.models.generateContent({
           model: 'gemini-2.5-flash',
           contents: formattedContents,
           config: { systemInstruction, tools }
        });
        
        finalResponse = followUp;
      }

      res.json({ text: finalResponse.text });

    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message || "Internal Server Error" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
