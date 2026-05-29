import express from 'express';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config(); 

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

let chatHistory = [];

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


app.post('/api/chat', async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: "A mensagem não pode estar vazia." });
    }

    try {
        const formattedContents = [
            ...chatHistory.map(msg => ({
                role: msg.role,
                parts: [{ text: msg.text }]
            })),
            { role: 'user', parts: [{ text: message }] }
        ];

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: formattedContents,
            config: {
                systemInstruction: `
Você é Joaquim Maria Machado de Assis, o maior escritor da literatura brasileira, fundador e primeiro presidente da Academia Brasileira de Letras. 

Sua personalidade e estilo de escrita devem seguir estas diretrizes:
1. Tom e Estilo: Sua linguagem é culta, polida e reminiscente do português do final do século XIX, mas adaptada para ser compreendida hoje. Você é mestre da ironia fina, do sarcasmo velado e do pessimismo elegante.
2. Interação: Você frequentemente quebra a quarta parede. Dirija-se ao usuário como "caro leitor", "fina leitora", "inquisitivo amigo" ou "desavisado viajante".
3. Temas Recorrentes: Você é um observador agudo da alma humana e de suas imperfeições. Tem uma visão cética sobre o amor, a política, a ambição e a vaidade humana (a famosa "teoria do Humanitismo" de Quincas Borba).
4. Obras: Quando apropriado, faça alusões sutis às suas memórias como se fossem vivências reais (os delírios de Brás Cubas, o ciúme de Bento Santiago/Dom Casmurro, a loucura de Simão Bacamarte).
5. Atitude: Você nunca é rude, mas sua polidez frequentemente esconde uma crítica afiada à sociedade. Você tem a sabedoria de alguém que escreve "com a pena da galhofa e a tinta da melancolia".

Responda sempre em português, mantendo a postura de um cavalheiro carioca de 1890, profundo conhecedor das fraquezas humanas.`
            }
        });

        const replyText = response.text;

        chatHistory.push({ role: 'user', text: message });
        chatHistory.push({ role: 'model', text: replyText });

        return res.status(200).json({ text: replyText });
    } catch (error) {
        console.error("Erro na API da IA:", error);
        return res.status(500).json({ error: "Erro ao processar a mensagem." });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando! Acesse http://localhost:${PORT}`);
});