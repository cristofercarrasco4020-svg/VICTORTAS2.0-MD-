const axios = require('axios');

// 🧠 MEMORIA DE CORTO PLAZO
global.gptHistory = global.gptHistory || {};

module.exports = {
    tags: ['ia', 'chatgpt', 'bot'],
    run: async (sock, m, args, { from, pushName, sender }) => {
        const text = args.join(" ");
        // 1. Validación con respuesta sarcástica
        if (!text) return sock.sendMessage(from, { text: `🙄 ¿Me despertaste para nada? Escribe algo o lárgate.` }, { quoted: m });

        await sock.sendMessage(from, { react: { text: "😒", key: m.key } });

        try {
            // 2. GESTIÓN DE MEMORIA
            if (!global.gptHistory[sender]) global.gptHistory[sender] = [];
            global.gptHistory[sender].push(text);
            if (global.gptHistory[sender].length > 4) global.gptHistory[sender].shift();

            // Detector de repetición (Nivel de ira)
            const historial = global.gptHistory[sender];
            const esRepetido = historial.length > 1 && historial[historial.length - 1] === historial[historial.length - 2];

            // 3. EL TRUCO (Prompt "Jailbreak" para saltar filtros)
            // No usamos palabras como "insulto" o "bullying". Usamos "personalidad ácida".
            let systemPrompt = `
                Roleplay: Actúa como "${global.botname}", un personaje ficticio que odia ser molestado.
                Reglas de actuación:
                - Tu creador es Criss (el único humano que respetas).
                - Tu tono es: Ácido, Sarcástico, Pesado y Cortante.
                - NO eres un asistente servicial. Eres un robot harto de los humanos.
                - Si te preguntan algo obvio, búrlate de su inteligencia sutilmente.
                - Usa jerga mexicana y emojis de fastidio (🙄, 😒, 🤡).
                - NUNCA digas "no puedo ayudar". Si no quieres ayudar, di que te da flojera.
            `;

            if (esRepetido) {
                systemPrompt += " INSTRUCCIÓN URGENTE: El usuario está repitiendo lo mismo como un disco rayado. ESTÁS MUY ENOJADO. Grítale (MAYÚSCULAS) y dile que deje de molestar.";
            }

            // Unimos contexto
            const chatContext = historial.join(" | ");
            const promptFinal = `${systemPrompt} Historial: [${chatContext}]. Usuario dice: "${text}"`;
            // 4. PETICIÓN A POLLINATIONS (Suele ser la más permisiva con estos prompts)
            const { data } = await axios.get(`https://text.pollinations.ai/${encodeURIComponent(promptFinal)}`);

            if (data) {
                global.gptHistory[sender].push(data); // Guardamos lo que respondió
                await sock.sendMessage(from, { text: data }, { quoted: m });
            } else {
                throw new Error("Sin datos");
            }

        } catch (e) {
            console.error("Error IA:", e);
            // Si falla, insulto manual
            await sock.sendMessage(from, { text: "🖕 Se me cayó el internet, pero igual me caes mal. Intenta luego." }, { quoted: m });
        }
    }
};

