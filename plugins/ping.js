const os = require('os')
const fs = require('fs') // Necesario para leer el archivo local

module.exports = {
    tags: ['ping', 'p', 'velocidad', 'info'],
    run: async (sock, m, args, { from, pushName }) => {
        
        // 1. Calcular Velocidad INMEDIATAMENTE
        const start = Date.now()
        const velocidad = start - (m.messageTimestamp * 1000)

        // 2. Información del Sistema (Cálculos rápidos)
        const totalMem = (os.totalmem() / 1024 / 1024).toFixed(0)
        const freeMem = (os.freemem() / 1024 / 1024).toFixed(0)
        const usedMem = (totalMem - freeMem).toFixed(0)

        // 3. Diseño Limpio
        const txt = `
🚀 *VELOCIDAD:* ${velocidad}ms
💻 *RAM:* ${usedMem}/${totalMem} MB
`.trim()

        // 4. LEER IMAGEN LOCAL (Cero Latencia)
        // Esto lee el archivo 'menu.jpg' que bajaste, sin usar internet
        let imagenLocal;
        try {
            imagenLocal = fs.readFileSync('./menu.jpg') 
        } catch (e) {
            // Si olvidaste descargarla, usa un color sólido o sigue sin imagen para no fallar
            console.log("⚠️ No encontré menu.jpg, ejecuta el comando curl")
        }

        // 5. ENVIAR (Formato Tarjeta Única)
        await sock.sendMessage(from, { 
            text: txt, // 👈 IMPORTANTE: Ahora es TEXTO, no IMAGEN
            contextInfo: {
                externalAdReply: {
                    title: `⚡ PONG! ${velocidad}ms`,
                    body: "Bot Modular Ultra Rápido",
                    thumbnail: imagenLocal, // 👈 Aquí va la foto cargada desde el disco
                    sourceUrl: "https://whatsapp.com",
                    mediaType: 1,
                    renderLargerThumbnail: true
                }
            }
        }, { quoted: m })
    }
}

