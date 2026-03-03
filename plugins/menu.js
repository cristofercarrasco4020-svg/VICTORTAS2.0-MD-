const os = require('os');

module.exports = {
    tags: ['menu', 'help', 'comandos', 'm'],
    
    run: async (sock, m, args, { from, pushName, sender, isOwner }) => {
        try {
            await sock.sendMessage(from, { react: { text: "⚡", key: m.key } });

            const platform = os.platform() === 'android' ? 'Android (Termux)' : 'Linux Server';
            
            const uptime = process.uptime();
            const horas = Math.floor(uptime / 3600);
            const minutos = Math.floor((uptime % 3600) / 60);
            const segundos = Math.floor(uptime % 60);
            const tiempoActivo = `${horas}h ${minutos}m ${segundos}s`;

            const fecha = new Date().toLocaleDateString('es-ES');
            const hora = new Date().toLocaleTimeString('es-ES');

            const nombreBot = global.botname || 'VICTORTAS 2.0';
            const tagUser = isOwner ? '👑 Owner' : '👤 Usuario';
            const usuario = pushName || 'Usuario';

            const menuText = `
┏━━━━━━━━━━━━━━━━━━━━┓
┃ 🤖 *${nombreBot}* ┗━━━━━━━━━━━━━━━━━━━━┛
👋 Hola, *${usuario}* (${tagUser})

📊 *ESTADO DEL SISTEMA:*
│ 📱 *Plataforma:* ${platform}
│ ⏳ *Activo:* ${tiempoActivo}
│ 📅 *Fecha:* ${fecha}
│ ⏰ *Hora:* ${hora}
╰───────────────────

┏━━━  *🛡️ ADMINISTRACIÓN* ━━━┓
┃ 💥 *.kick* (Eliminar usuario)
┃ 🗑️ *.del* (Borrar mensaje)
┃ 👑 *.promote* (Dar Admin)
┃ 📉 *.demote* (Quitar Admin)
┃ 📢 *.hidetag* (Aviso masivo)
┃ 🔒 *.cerrar* (Solo Admins)
┃ 🔓 *.abrir* (Todos escriben)
┗━━━━━━━━━━━━━━━━━━━━━━┛

┏━━━  *📥 DESCARGAS VIP* ━━━┓
┃ 📌 *.pin* (Pinterest Álbum x10)
┃ 🎵 *.tiktok* (Sin marca / Esp)
┃ 💚 *.spotify* (Música HIFI)
┃ 🎥 *.play* (Video YouTube)
┃ 🎧 *.play2* (Audio YouTube)
┗━━━━━━━━━━━━━━━━━━━━━━┛

┏━━━  *🧠 INTELIGENCIA* ━━━┓
┃ 🤖 *.ia* (Chat GPT)
┃ 🧪 *.test* (Estado Check)
┗━━━━━━━━━━━━━━━━━━━━━━┛

┏━━━  *⚙️ HERRAMIENTAS* ━━━┓
┃ ⚡ *.ping* (Velocidad ms)
┃ ✏️ *.setname* (Cambiar Nombre)
┃ 📜 *.menu* (Ver lista)
┗━━━━━━━━━━━━━━━━━━━━━━┛

┏━━━  *🔞 ZONA NSFW* ━━━┓
┃ 🔥 *.tetas* (Pack Random)
┃ 🍑 *.vagina* (Pack Random)
┗━━━━━━━━━━━━━━━━━━━━━━┛

> 🔒 *${nombreBot}* | _By Criss_
`.trim();

            await sock.sendMessage(from, { 
                text: menuText,
                contextInfo: {
                    externalAdReply: {
                        title: `${nombreBot} - ONLINE`,
                        body: "Toca aquí para contactar al Creador",
                        thumbnailUrl: "https://files.catbox.moe/hgnai4.jpg",
                        sourceUrl: "https://wa.me/526633147534",
                        mediaType: 1,
                        renderLargerThumbnail: true
                    },
                    mentionedJid: [sender]
                }
            }, { quoted: m });

        } catch (e) {
            console.error("❌ Error Menu:", e);
            await sock.sendMessage(from, { text: "⚠️ Ocurrió un error al mostrar el menú." }, { quoted: m });
        }
    }
};

