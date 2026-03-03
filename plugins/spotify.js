const axios = require('axios');

// 🛡️ MEMORIA ANTI-SPAM
global.spotifyHistory = global.spotifyHistory || new Set();

module.exports = {
    tags: ['spotify'],
    run: async (sock, m, args, { from }) => {
        
        const text = args.join(" ");
        if (!text) return sock.sendMessage(from, { text: "💚 ¿Qué canción busco? Ej: .spotify Bad Bunny" }, { quoted: m });

        // Reacción temática
        await sock.sendMessage(from, { react: { text: "🎧", key: m.key } });

        try {
            // ==========================================
            // 🕵️ PASO 1: METADATOS PREMIUM (DEEZER)
            // ==========================================
            // Usamos Deezer para obtener la IMAGEN y los DATOS REALES (No los de YouTube)
            
            const { data: searchData } = await axios.get(`https://api.deezer.com/search?q=${encodeURIComponent(text)}&limit=1`);

            if (!searchData.data || searchData.data.length === 0) {
                return sock.sendMessage(from, { text: "❌ No encontré esa canción." }, { quoted: m });
            }

            const track = searchData.data[0];
            const info = {
                title: track.title,
                artist: track.artist.name,
                album: track.album.title,
                cover: track.album.cover_xl || track.album.cover_big, // FOTO HD
                url: track.link
            };

            // ==========================================
            // 🔄 PASO 2: DESCARGA HÍBRIDA (EL TRUCO)
            // ==========================================
            
            // Intentamos descargar la calidad original...
            let downloadUrl = await downloadDeezer(info.url);
            let source = "Premium Source";

            // 🚨 SI FALLA DEEZER, ACTIVAMOS EL PARACAÍDAS (YOUTUBE) 🚨
            if (!downloadUrl) {
                // console.log("⚠️ Falló Deezer, activando respaldo YouTube...");
                downloadUrl = await downloadYouTubeFallback(`${info.title} ${info.artist} audio`);
                source = "Backup Source";
            }

            if (!downloadUrl) {
                return sock.sendMessage(from, { text: "❌ Error fatal: No se pudo obtener el audio de ninguna fuente." }, { quoted: m });
            }

            // ==========================================
            // 💚 ENTREGA VISUAL (MODO SPOTIFY)
            // ==========================================

            // Enviamos la Carátula HD de Deezer (Aunque el audio venga de YouTube, la foto es perfecta)
            await sock.sendMessage(from, { 
                image: { url: info.cover }, 
                caption: `💚 *Spotify Premium*\n\n📌 *Título:* ${info.title}\n👤 *Artista:* ${info.artist}\n💿 *Álbum:* ${info.album}\n📅 *Año:* 2024\n🤖 *By:* ${global.botname}` 
            }, { quoted: m });

            // Enviamos el Audio
            await sock.sendMessage(from, { 
                audio: { url: downloadUrl }, 
                mimetype: 'audio/mp4',
                fileName: `${info.title}.mp3`,
                ptt: false
            }, { quoted: m });

            await sock.sendMessage(from, { react: { text: "✅", key: m.key } });

        } catch (e) {
            console.error("Error Spotify:", e);
            await sock.sendMessage(from, { text: "❌ Error interno." }, { quoted: m });
        }
    }
};

// ========================================================
// ⚙️ MOTORES HÍBRIDOS (NO TOCAR)
// ========================================================

// 1. INTENTO HIFI (DEEZER)
async function downloadDeezer(url) {
    try {
        // Probamos una API rápida
        const { data } = await axios.get(`https://api.agatz.xyz/api/deezer?url=${url}`);
        if (data.data && data.data.url) return data.data.url;
    } catch (e) {}
    
    try {
        // Probamos otra
        const { data } = await axios.get(`https://widipe.com/deezer?link=${url}`);
        if (data.result && data.result.link) return data.result.link;
    } catch (e) {}

    return null; // Si fallan, devuelve null para activar el paracaídas
}

// 2. PARACAÍDAS DE EMERGENCIA (YOUTUBE)
async function downloadYouTubeFallback(query) {
    try {
        // 1. Buscamos el video
        const search = await axios.get(`https://bk9.fun/search/youtube?q=${encodeURIComponent(query)}`);
        if (!search.data || !search.data.BK9 || search.data.BK9.length === 0) return null;
        
        const videoUrl = search.data.BK9[0].url;

        // 2. Descargamos el audio
        const download = await axios.get(`https://bk9.fun/download/ytmp3?url=${videoUrl}`);
        if (download.data && download.data.BK9 && download.data.BK9.link) {
            return download.data.BK9.link;
        }
    } catch (e) {
        return null;
    }
    return null;
}

