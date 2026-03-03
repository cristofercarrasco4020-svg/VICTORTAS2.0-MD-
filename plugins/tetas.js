const axios = require('axios');

// 🛡️ MEMORIA HEURÍSTICA (SISTEMA ANTI-CLON)
// Usamos un 'Set' global porque buscar en él es instantáneo (O(1)).
// Esto evita que el bot repita fotos recientes.
global.tetasHistory = global.tetasHistory || new Set();
global.tetasCache = global.tetasCache || [];

module.exports = {
    tags: ['tetas', 'boobs', 'pechos', 'tetitas'],
    run: async (sock, m, args, { from, pushName }) => {
        
        // 1. Reacción Táctica
        await sock.sendMessage(from, { react: { text: "🔞", key: m.key } });

        try {
            // 2. SISTEMA DE RECARGA INTELIGENTE
            // Solo molestamos a la API si nuestro caché local está vacío
            if (global.tetasCache.length === 0) {
                
                // Lista Élite de Fuentes (Alta Calidad y Variedad)
                const sources = [
                    'boobs', 'boobies', 'HugeBoobs', 'bigtits', 'stacked', 
                    'TittyDrop', 'TheHangingBoobs', 'naturaltitties', 'homegrown', 
                    'PerfectTits', 'pokies', 'BiggerThanYouThought', 'braless', 
                    'cleavage', 'sweatermeat', 'smallboobs', 'Tinytits', 
                    'PuffyNipples', 'torpedotits', 'RealGirls', 'milf', 
                    'nicehooters', 'bustyasians', 'voluptuous'
                ];

                // "Mixer": Elegimos 6 fuentes al azar cada vez para que el contenido siempre varíe
                const mix = sources.sort(() => 0.5 - Math.random()).slice(0, 6).join('+');
                
                // Pedimos 50 imágenes de golpe para llenar el cargador
                const { data } = await axios.get(`https://meme-api.com/gimme/${mix}/50`);

                // 3. FILTRO "ANTI-CLON" (El cerebro del sistema) 🧠
                const filtradas = data.memes.filter(img => {
                    // A. Validar extensión (Solo fotos, nada de gifs pesados que rompen WhatsApp)
                    const ext = img.url.split('.').pop().toLowerCase();
                    const esFoto = ['jpg', 'jpeg', 'png'].includes(ext);

                    // B. Validar Duplicados (¿Ya envié esta foto antes?)
                    const esNueva = !global.tetasHistory.has(img.url);

                    return esFoto && esNueva;
                });

                // 4. ALMACENAMIENTO
                global.tetasCache = filtradas;
                
                // Si el filtro eliminó TODO (muy raro), lanzamos error para usar el respaldo
                if (global.tetasCache.length === 0) throw new Error("Filtro Anti-Clon descartó todas las fotos (Repetidas).");
            }

            // 5. EXTRACCIÓN QUIRÚRGICA
            // Sacamos un índice al azar del caché actual
            const index = Math.floor(Math.random() * global.tetasCache.length);
            const imagenGanadora = global.tetasCache[index];
            
            // Eliminamos esa foto del caché local para no repetirla en esta ráfaga
            global.tetasCache.splice(index, 1);

            // 6. REGISTRO EN EL LIBRO NEGRO (Historial)
            // Agregamos la URL al historial global anti-repetidos
            global.tetasHistory.add(imagenGanadora.url);

            // 🧹 LIMPIEZA AUTOMÁTICA DE RAM
            // Si el historial supera 300 fotos, borramos las antiguas para cuidar tu Termux
            if (global.tetasHistory.size > 300) {
                // Truco pro para borrar el primer elemento de un Set
                const iterador = global.tetasHistory.values();
                global.tetasHistory.delete(iterador.next().value);
            }

            // 7. ENVÍO FINAL
            await sock.sendMessage(from, { 
                image: { url: imagenGanadora.url }, 
                caption: `🔥 *TETAS*\n👤 *Reddit:* ${imagenGanadora.subreddit}\n🤖 By: ${global.botname}` 
            }, { quoted: m });

        } catch (e) {
            console.error("Error Tetas:", e.message);
            
            // 8. RESPALDO DE EMERGENCIA (Nekobot)
            // Si falla la API principal, usamos Nekobot como plan B
            try {
                const backup = await axios.get(`https://nekobot.xyz/api/image?type=boobs`);
                await sock.sendMessage(from, { 
                    image: { url: backup.data.message }, 
                    caption: `🔥 *TETAS (Respaldo)*\n🤖 By: ${global.botname}` 
                }, { quoted: m });
            } catch (e2) {
                await sock.sendMessage(from, { text: "❌ Error: No hay contenido disponible por el momento." }, { quoted: m });
            }
        }
    }
};

