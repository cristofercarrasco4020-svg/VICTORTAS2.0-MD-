const axios = require('axios');

// 🛡️ MEMORIA ANTI-CLON (Para no repetir videos)
global.tiktokHistory = global.tiktokHistory || new Set();

module.exports = {
    tags: ['tiktok', 'tt'],
    run: async (sock, m, args, { from }) => {
        
        const text = args.join(" ");
        if (!text) return sock.sendMessage(from, { text: "🎵 ¿Qué busco? Ej: .tiktok Gatos" }, { quoted: m });

        await sock.sendMessage(from, { react: { text: "🎵", key: m.key } });

        try {
            // ==========================================
            // 📥 MODO 1: LINK DIRECTO
            // ==========================================
            if (text.includes("tiktok.com")) {
                const videoData = await downloadTikTok(text);
                if (!videoData) return sock.sendMessage(from, { text: "❌ Link inválido." }, { quoted: m });

                await sock.sendMessage(from, { 
                    video: { url: videoData.url }, 
                    caption: `🎵 *TikTok:* ${videoData.title}\n👤 *Autor:* ${videoData.author}\n❤️ *Likes:* ${formatNumber(videoData.likes)}\n🤖 *By:* ${global.botname}` 
                }, { quoted: m });
                
                await sock.sendMessage(from, { react: { text: "✅", key: m.key } });
                return;
            }

            // ==========================================
            // 🔎 MODO 2: BÚSQUEDA (FORZANDO ESPAÑOL)
            // ==========================================
            
            // TRUCO: Agregamos "español" a la búsqueda para filtrar contenido gringo
            // Si el usuario ya puso "español", no lo duplicamos.
            let queryEsp = text;
            if (!text.toLowerCase().includes("español") && !text.toLowerCase().includes("latino")) {
                queryEsp = `${text} español`;
            }

            // Buscamos con el término ajustado
            const videosEncontrados = await searchTikTok(queryEsp);

            if (!videosEncontrados || videosEncontrados.length === 0) {
                // Si falla en español, intentamos la búsqueda original
                const reintento = await searchTikTok(text);
                if (!reintento || reintento.length === 0) {
                    return sock.sendMessage(from, { text: "❌ No encontré videos." }, { quoted: m });
                }
            }

            // Usamos la lista de videos (la primera que funcionó)
            const listaVideos = (videosEncontrados && videosEncontrados.length > 0) ? videosEncontrados : await searchTikTok(text);

            // 1. FILTRO ANTI-CLON (¡SIN LÍMITE DE TIEMPO!)
            // Quitamos la línea que decía "v.duration > 90". Ahora pasan todos.
            const videosFiltrados = listaVideos.filter(v => !global.tiktokHistory.has(v.video_id || v.url));

            if (videosFiltrados.length === 0) {
                return sock.sendMessage(from, { text: "🤯 ¡Ya mandé todo lo nuevo! Busca otra cosa." }, { quoted: m });
            }

            // 2. ORDENAR POR FAMA (Likes)
            videosFiltrados.sort((a, b) => (b.digg_count || 0) - (a.digg_count || 0));

            // 3. SELECCIÓN: SOLO 6 VIDEOS
            const seleccionados = videosFiltrados.slice(0, 8);

            // ==========================================
            // 🚀 MODO ÁLBUM (RÁPIDO)
            // ==========================================
            
            const album = [];
            
            for (let v of seleccionados) {
                global.tiktokHistory.add(v.video_id || v.url);
                // Enviamos sin caption para el efecto álbum
                album.push(sock.sendMessage(from, { 
                    video: { url: v.url } 
                }, { quoted: m }));
            }

            // ¡FUEGO! 🔥
            await Promise.all(album);

            // ✅ MENSAJE FINAL
            await sock.sendMessage(from, { 
                text: `✅ *Resultados:* ${text}\n📦 *Videos:* ${seleccionados.length}\n🌍 *Región:* Español/Latino\n🤖 *By:* ${global.botname}` 
            }, { quoted: m });

            await sock.sendMessage(from, { react: { text: "✅", key: m.key } });

            // Limpieza RAM
            if (global.tiktokHistory.size > 100) global.tiktokHistory.clear();

        } catch (e) {
            console.error("Error TikTok:", e);
            if (String(e).includes('ENOSPC')) {
                await sock.sendMessage(from, { text: "⚠️ Error: Memoria llena. Borra archivos." }, { quoted: m });
            } else {
                await sock.sendMessage(from, { text: "❌ Error al procesar." }, { quoted: m });
            }
        }
    }
};

// ========================================================
// ⚙️ MOTORES (ORIGINALES)
// ========================================================

async function searchTikTok(query) {
    try {
        const { data } = await axios.post("https://www.tikwm.com/api/feed/search", {
            keywords: query,
            count: 12, 
            cursor: 0,
            HD: 1
        });

        if (data.code === 0 && data.data && data.data.videos) {
            return data.data.videos.map(v => ({
                url: v.play,
                title: v.title,
                author: v.author.nickname,
                digg_count: v.digg_count, // Likes
                video_id: v.video_id
            }));
        }
        return [];
    } catch { return []; }
}

async function downloadTikTok(url) {
    try {
        const { data } = await axios.post("https://www.tikwm.com/api/", { url: url, hd: 1 });
        if (data.code === 0 && data.data) {
            return {
                url: data.data.play, 
                title: data.data.title,
                author: data.data.author.nickname,
                likes: data.data.digg_count
            };
        }
        return null;
    } catch { return null; }
}

function formatNumber(num) {
    if (!num) return "0";
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
}

