const axios = require('axios');

// 🛡️ MEMORIA HEURÍSTICA (SISTEMA ANTI-CLON)
// Usamos un 'Set' global para recordar URLs y evitar repetidas
global.vaginaHistory = global.vaginaHistory || new Set();
global.vaginaCache = global.vaginaCache || [];

module.exports = {
    tags: ['vagina', 'pussy', 'concha', 'panocha', 'vag'],
    run: async (sock, m, args, { from }) => {
        
        // 1. Reacción Táctica
        await sock.sendMessage(from, { react: { text: "🥵", key: m.key } });

        try {
            // 2. SISTEMA DE RECARGA INTELIGENTE
            // Solo molestamos a la API si nuestro caché local está vacío
            if (global.vaginaCache.length === 0) {
                
                // Lista Élite de Fuentes (30 Subreddits variados)
                const sources = [
                    'godpussy', 'perfectpussies', 'Innies', 'LipsThatGrip', 'SpreadEm',
                    'cleanpussy', 'shavedpussy', 'HairyPussy', 'bush', 'PussyMound',
                    'grool', 'wet', 'squirt', 'PussyJuice', 'Msdrool',
                    'rearpussy', 'PussyGap', 'upskirt', 'PresentingPussy', 'Simps',
                    'AsianPussy', 'blackpussy', 'latinas', 'milf', 'Amateur',
                    'pussy', 'vagina', 'nsfw', 'gonewild', 'RealGirls'
                ];

                // "Mixer": Elegimos 8 fuentes al azar para mezclar contenido fresco
                const mix = sources.sort(() => 0.5 - Math.random()).slice(0, 8).join('+');
                
                // Pedimos 50 imágenes de golpe
                const { data } = await axios.get(`https://meme-api.com/gimme/${mix}/50`);

                // 3. FILTRO "ANTI-CLON" 🧠
                const filtradas = data.memes.filter(img => {
                    // A. Validar extensión (Solo fotos)
                    const ext = img.url.split('.').pop().toLowerCase();
                    const esFoto = ['jpg', 'jpeg', 'png'].includes(ext);

                    // B. Validar Duplicados (¿Ya envié esta foto antes?)
                    const esNueva = !global.vaginaHistory.has(img.url);

                    return esFoto && esNueva;
                });

                // 4. ALMACENAMIENTO
                global.vaginaCache = filtradas;
                
                // Si el filtro eliminó TODO (muy raro), forzamos error para usar respaldo
                if (global.vaginaCache.length === 0) throw new Error("Filtro Anti-Clon descartó todas las fotos.");
            }

            // 5. EXTRACCIÓN QUIRÚRGICA
            // Sacamos un índice al azar del caché actual
            const index = Math.floor(Math.random() * global.vaginaCache.length);
            const imagenGanadora = global.vaginaCache[index];
            
            // Eliminamos esa foto del caché local
            global.vaginaCache.splice(index, 1);

            // 6. REGISTRO EN EL HISTORIAL
            global.vaginaHistory.add(imagenGanadora.url);

            // 🧹 LIMPIEZA AUTOMÁTICA DE RAM
            // Si el historial supera 300 fotos, borramos las antiguas
            if (global.vaginaHistory.size > 300) {
                const iterador = global.vaginaHistory.values();
                global.vaginaHistory.delete(iterador.next().value);
            }

            // 7. ENVÍO FINAL
            await sock.sendMessage(from, { 
                image: { url: imagenGanadora.url }, 
                caption: `🔥 *VAGINA*\n👤 *Reddit:* ${imagenGanadora.subreddit}\n🤖 By: ${global.botname}` 
            }, { quoted: m });

        } catch (e) {
            console.error("Error Vagina:", e.message);
            
            // 8. RESPALDO DE EMERGENCIA (Nekobot)
            try {
                const backup = await axios.get(`https://nekobot.xyz/api/image?type=pussy`);
                await sock.sendMessage(from, { 
                    image: { url: backup.data.message }, 
                    caption: `🔥 *VAGINA (Respaldo)*\n🤖 By: ${global.botname}` 
                }, { quoted: m });
            } catch (e2) {
                await sock.sendMessage(from, { text: "❌ Error: Servidores ocupados, intenta de nuevo." }, { quoted: m });
            }
        }
    }
};

