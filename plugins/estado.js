const os = require('os');
const chalk = require('chalk');

module.exports = {
    tags: ['estado', 'status', 'info'],
    
    run: async (sock, m, args, { from, isOwner }) => {
        try {
            await sock.sendMessage(from, { react: { text: "📊", key: m.key } });

            // 1. CÁLCULOS DE MEMORIA
            const totalRAM = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2);
            const freeRAM = (os.freemem() / 1024 / 1024 / 1024).toFixed(2);
            const usedRAM = (totalRAM - freeRAM).toFixed(2);

            // 2. MEMORIA NODEJS
            const usedNode = process.memoryUsage();
            const ramBot = (usedNode.rss / 1024 / 1024).toFixed(2);

            // 3. DATOS DE CPU (CORREGIDO PARA TERMUX)
            const cpus = os.cpus();
            // Si cpus es undefined o está vacío, evitamos el error de 'model'
            const cpuModel = (cpus && cpus.length > 0) 
                ? cpus[0].model.replace(/[(R)|(TM)]/g, '').trim() 
                : "Generic Processor (Termux)";
            const cores = (cpus && cpus.length > 0) ? cpus.length : "N/A";

            const uptime = process.uptime();
            const d = Math.floor(uptime / (3600 * 24));
            const h = Math.floor((uptime % (3600 * 24)) / 3600);
            const m_up = Math.floor((uptime % 3600) / 60);
            const s = Math.floor(uptime % 60);
            const uptimeString = `${d}d ${h}h ${m_up}m ${s}s`;

            const nombreBot = global.botname || 'VICTORTAS 2.0';

            const statusText = `
「 ✨ 」 *Estado del Sistema*

◇ *Bot:* ${nombreBot}
◇ *Owner:* Criss
◇ *Uptime:* ${uptimeString}
◇ *Plataforma:* ${os.platform()}

◯ *Estado del Servidor*

◆ *CPU:* ${cores} Cores
◆ *Modelo:* ${cpuModel}
◆ *RAM Total:* ${totalRAM} GB
◆ *RAM en Uso:* ${usedRAM} GB

❏ *Uso de Memoria NODEJS*

◆ *RAM Utilizada:* ${ramBot} MB
◆ *Plataforma:* ${os.type()}

> 🔒 *Datos Reales* | _Powered by Criss_
`.trim();

            await sock.sendMessage(from, { 
                text: statusText,
                contextInfo: {
                    externalAdReply: {
                        title: `DASHBOARD - ${nombreBot}`,
                        body: `Sistema: ${os.platform()} | RAM: ${ramBot}MB`,
                        thumbnailUrl: "https://files.catbox.moe/hgnai4.jpg",
                        sourceUrl: "https://wa.me/526633147534",
                        mediaType: 1,
                        renderLargerThumbnail: false
                    }
                }
            }, { quoted: m });

        } catch (e) {
            console.error(chalk.red("❌ Error en comando estado: "), e);
            // Si algo falla, el bot avisará pero ya no se cerrará la consola
            sock.sendMessage(from, { text: `❌ Hubo un fallo en los sensores: ${e.message}` }, { quoted: m });
        }
    }
};

