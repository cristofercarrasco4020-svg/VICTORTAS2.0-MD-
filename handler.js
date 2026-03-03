const fs = require('fs')
const path = require('path')
const chalk = require('chalk')
require('./config.js')

// ==========================================
// 🔌 SISTEMA DE PLUGINS (TU ORIGINAL)
// ==========================================
global.plugins = new Map()
global.groupCache = new Map()

const cargarPlugins = () => {
    const pluginDir = path.join(__dirname, 'plugins')
    if (!fs.existsSync(pluginDir)) fs.mkdirSync(pluginDir)
    const archivos = fs.readdirSync(pluginDir).filter(file => file.endsWith('.js'))
    global.plugins.clear()
    for (const archivo of archivos) {
        try {
            const ruta = path.join(pluginDir, archivo)
            delete require.cache[require.resolve(ruta)]
            const plugin = require(ruta)
            if (plugin.tags) plugin.tags.forEach(tag => global.plugins.set(tag, plugin))
        } catch (e) { console.error(`❌ Error en ${archivo}:`, e) }
    }
}
cargarPlugins()

// ==========================================
// 🧠 HANDLER PRINCIPAL (FUSIÓN PERFECTA)
// ==========================================
module.exports = {
    handler: async (sock, m, chatUpdate) => {
        try {
            // 1. Verificar antigüedad (Optimización original)
            if (m.messageTimestamp) {
                const fechaMensaje = m.messageTimestamp * 1000
                if (global.inicioBot && fechaMensaje < global.inicioBot) return
            }

            // 2. Extraer mensaje
            let body = m.message?.conversation || m.message?.extendedTextMessage?.text || m.message?.imageMessage?.caption || ""
            const from = m.key.remoteJid
            const isGroup = from.endsWith('@g.us')
            
            // Obtener sender CRUDO
            let sender = m.key.participant || from

            // 🛡️ --- SISTEMA ANTI-LID (CAMUFLAJE) ---
            const myLID = "191809682694179"
            const myRealNumber = "526633147534"
            
            // TRUCO: Si el ID es el LID, lo cambiamos al número REAL antes de que el bot se de cuenta
            if (sender.includes(myLID)) {
                sender = myRealNumber + "@s.whatsapp.net"
            }
            
            // Limpieza general de basura (:2, :13) para todos
            sender = sender.split(':')[0] + "@s.whatsapp.net"
            
            // Datos limpios
            const numeroUsuario = sender.split('@')[0]
            const isOwner = numeroUsuario === myRealNumber
            
            // 3. DETECTAR SI ES COMANDO
            const isCmd = (body.startsWith('.') || body.startsWith('#') || body.startsWith('/'))
            const command = isCmd ? body.slice(1).trim().split(/ +/)[0].toLowerCase() : null


            // ==========================================
            // 🖥️ CONSOLA CLÁSICA (DISEÑO CAJA REDONDEADA)
            // ==========================================
            const now = new Date()
            const time = now.toLocaleTimeString('en-US', { hour12: true }) // Formato 12 hrs (AM/PM)
            
            // Si no tiene nombre registrado, mostrará "Sin Nombre" como en tu captura
            const pushName = m.pushName || "Sin Nombre"
            
            // Detectar tipos de archivo si envían multimedia sin texto
            let msgText = body
            if (!msgText) {
                if (m.message?.stickerMessage) msgText = "📷 [Archivo/Sticker]"
                else if (m.message?.imageMessage) msgText = "📷 [Archivo/Imagen]"
                else if (m.message?.videoMessage) msgText = "🎥 [Archivo/Video]"
                else if (m.message?.audioMessage) msgText = "🎵 [Archivo/Audio]"
                else if (m.message?.documentMessage) msgText = "📎 [Archivo/Documento]"
                else msgText = "Desconocido"
            } else {
                // Si el texto es larguísimo, lo cortamos para no deformar la caja
                msgText = msgText.length > 50 ? msgText.slice(0, 50) + '...' : msgText
            }

            // Renderizado exacto de la caja
            console.log(chalk.gray('\n╭──────────────────────────────'));
            console.log(`${chalk.gray('│')} 👤 ${chalk.white('USUARIO:')} ${chalk.gray(pushName)}`);
            console.log(`${chalk.gray('│')} 📱 ${chalk.white('TEL:    ')} ${chalk.gray('+' + numeroUsuario)}`);
            console.log(`${chalk.gray('│')} ⏰ ${chalk.white('HORA:   ')} ${chalk.gray(time)}`);
            console.log(`${chalk.gray('│')} 💬 ${chalk.white('MENSAJE:')} ${chalk.gray(msgText)}`);
            console.log(chalk.gray('╰──────────────────────────────'));

            if (isCmd) {
                 console.log(chalk.gray(`> 🎮 CMD: ${command} | DE: ${pushName}`));
            }

            // ==========================================
            // 🚀 EJECUCIÓN (TU LÓGICA ORIGINAL)
            // ==========================================
            if (!isCmd) return

            const args = body.slice(1).trim().split(/ +/)
            args.shift() // Quitamos el comando de los argumentos

            const plugin = global.plugins.get(command)
            if (plugin) {
                // Eliminamos el log amarillo gigante de tiempo para mantener la estética clásica y limpia
                await plugin.run(sock, m, args, { from, sender, pushName, isOwner, body, isGroup })
            }

        } catch (e) { console.error("Error Handler:", e.message) }
    },
    recargar: cargarPlugins
}

