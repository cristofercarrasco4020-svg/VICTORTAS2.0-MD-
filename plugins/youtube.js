const { exec } = require('child_process');
const fs = require('fs');
const yts = require('yt-search');

module.exports = {
    tags: ['play', 'play2'],
    run: async (sock, m, args, { from, pushName }) => {
        const text = args.join(" ");
        const body = m.message?.conversation || m.message?.extendedTextMessage?.text || "";
        const command = body.slice(1).trim().split(/ +/)[0].toLowerCase();
        const isVideo = command === 'play';

        // 1. VALIDACIÓN RÁPIDA
        if (!text) {
            await sock.sendMessage(from, { react: { text: "❓", key: m.key } });
            return sock.sendMessage(from, { text: `⚠️ *Hola Criss* 👋\nEscribe el título.\nEj: .play goku` }, { quoted: m });
        }

        await sock.sendMessage(from, { react: { text: isVideo ? "🎥" : "🎧", key: m.key } });

        try {
            // 2. BÚSQUEDA DE METADATOS
            const search = await yts(text);
            const video = search.all[0];

            if (!video) {
                await sock.sendMessage(from, { react: { text: "❌", key: m.key } });
                return sock.sendMessage(from, { text: '❌ No encontrado.' }, { quoted: m });
            }

            // 3. TARJETA INFORMATIVA
            await sock.sendMessage(from, { 
                image: { url: video.thumbnail }, 
                caption: `🚀 *DESCARGANDO...*\n📌 *Título:* ${video.title}\n⏱️ *Duración:* ${video.timestamp}\n📉 *Optimizado para WhatsApp*` 
            }, { quoted: m });

            // 4. CONFIGURACIÓN "TURBO" (LA CLAVE DE LA VELOCIDAD)
            const randomID = Math.floor(Math.random() * 10000);
            const filePath = `./temp_${randomID}.${isVideo ? 'mp4' : 'mp3'}`;

            // Explicación de los cambios:
            // -f "best[height<=720][ext=mp4]" -> Busca video HD (720p) máx. Evita 1080p/4k que satura el bot.
            // --audio-quality 128k -> Procesa el audio más rápido sin perder calidad perceptible.
            // --no-playlist -> Evita errores si mandan un link de lista de reproducción.
            // --force-ipv4 -> Mejora la conexión en algunas redes móviles.

            const cmd = isVideo 
                ? `yt-dlp -f "best[height<=720][ext=mp4]/best[ext=mp4]" --no-playlist --force-ipv4 -o "${filePath}" "${video.url}"`
                : `yt-dlp -f "bestaudio" -x --audio-format mp3 --audio-quality 128k --no-playlist --force-ipv4 -o "${filePath}" "${video.url}"`;

            // 5. EJECUCIÓN ASÍNCRONA (NO CONGELA EL BOT)
            exec(cmd, async (error, stdout, stderr) => {
                // Manejo de errores silencioso en consola para no ensuciar
                if (error) {
                    console.error(`Error YT-DLP: ${error.message}`);
                    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
                    await sock.sendMessage(from, { react: { text: "❌", key: m.key } });
                    return sock.sendMessage(from, { text: '❌ El video es demasiado pesado o tiene restricciones.' }, { quoted: m });
                }

                // 6. ENVÍO Y LIMPIEZA INMEDIATA
                if (fs.existsSync(filePath)) {
                    if (isVideo) {
                        await sock.sendMessage(from, { 
                            video: { url: filePath }, 
                            caption: `🎥 *${video.title}*\n🤖 By: ${global.botname || 'VICTORTAS 2.0'}` 
                        }, { quoted: m });
                    } else {
                        await sock.sendMessage(from, { 
                            audio: { url: filePath }, 
                            mimetype: 'audio/mp4',
                            ptt: false, 
                            fileName: `${video.title}.mp3`
                        }, { quoted: m });
                    }

                    // Borrado instantáneo para liberar RAM/Espacio
                    fs.unlinkSync(filePath);
                    await sock.sendMessage(from, { react: { text: "✅", key: m.key } });

                } else {
                    sock.sendMessage(from, { text: '❌ Error al guardar el archivo.' }, { quoted: m });
                }
            });

        } catch (e) {
            console.error(e);
            await sock.sendMessage(from, { text: '❌ Error en el comando.' }, { quoted: m });
        }
    }
};
