
require('./config.js') 
const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, DisconnectReason } = require('@whiskeysockets/baileys')
const pino = require('pino')
const fs = require('fs')
const readline = require("readline")
const chalk = require('chalk')

// Importamos el cerebro
const { handler } = require('./handler') 

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
const question = (text) => new Promise((resolve) => rl.question(text, resolve))

// ==========================================
// 🛡️ EL ESCUDO ANTI-MATRIX (LO NUEVO)
// ==========================================
// Esto intercepta la consola de Node.js y destruye los logs de encriptación de Baileys
const originalLog = console.log;
const originalInfo = console.info;
const originalError = console.error;

function filtroMatrix() {
    const msg = Array.from(arguments).join(' ');
    // Si el texto contiene la basura criptográfica, lo bloqueamos
    if (msg.includes('SessionEntry') || msg.includes('ephemeralKeyPair') || msg.includes('registrationId') || msg.includes('rootKey') || msg.includes('baseKey')) {
        return; 
    }
    // Si es un log normal, lo dejamos pasar
    originalLog.apply(console, arguments);
}

// Reemplazamos las funciones nativas por nuestro filtro
console.log = filtroMatrix;
console.info = filtroMatrix;
console.error = function() {
    const msg = Array.from(arguments).join(' ');
    if (msg.includes('SessionEntry') || msg.includes('ephemeralKeyPair')) return;
    originalError.apply(console, arguments);
};

// ==========================================
// 🔇 EL SILENCIADOR DEFINITIVO (NIVEL DIOS)
// ==========================================
// Apagamos CUALQUIER error interno para que la consola esté impecable
process.on('uncaughtException', (err) => {
    if (String(err).includes('SessionEntry') || String(err).includes('rate-overlimit')) return
})

process.on('unhandledRejection', (err) => {
    if (String(err).includes('Connection Closed') || String(err).includes('Timed Out')) return
})

async function startBot() {
    // ⏱️ Guardamos el SEGUNDO EXACTO en que el bot enciende
    global.inicioBot = Math.floor(Date.now() / 1000)

    const { state, saveCreds } = await useMultiFileAuthState('sesion_victortas_md')
    const { version } = await fetchLatestBaileysVersion()

    console.log(chalk.gray(`⏳ Iniciando sistema sin historial atrasado...`))

    const sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: "silent" }), 
        printQRInTerminal: false,
        browser: ["VICTORTAS 2.0", "Chrome", "20.0.04"],
        markOnlineOnConnect: true,
        // 🚀 TRUCO 1: Evitamos que intente sincronizar todo lo que se perdió
        syncFullHistory: false, 
        generateHighQualityLinkPreview: false,
        // Esto ayuda a ignorar errores de mensajes viejos
        getMessage: async () => { return { conversation: 'VICTORTAS2.0' } }
    })

    if (!sock.authState.creds.registered) {
        console.clear()
        const numero = await question(chalk.bgMagenta.white(`\n📞 Escribe tu número (Ej: 521...): `))
        const codigo = await sock.requestPairingCode(numero.replace(/[^0-9]/g, ''))
        console.log(chalk.greenBright(`\n🔗 TU CÓDIGO:`))
        console.log(chalk.black.bgGreen.bold(` ${codigo} `))
    }

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update
        
        if (connection === 'close') {
            const shouldReconnect = (lastDisconnect.error)?.output?.statusCode !== DisconnectReason.loggedOut
            console.log(chalk.yellow('📡 Conexión inestable. Reconectando...'))
            if (shouldReconnect) startBot()

        } else if (connection === 'open') {
            
            console.clear()
            const archivoLock = './inicio.lock'
            if (!fs.existsSync(archivoLock)) {
                console.log(chalk.bold.hex('#00FF00')(`
 ██╗   ██╗██╗ ██████╗████████╗ ██████╗ ██████╗ ████████╗ █████╗ ███████╗
 ██║   ██║██║██╔════╝╚══██╔══╝██╔═══██╗██╔══██╗╚══██╔══╝██╔══██╗██╔════╝
 ██║   ██║██║██║        ██║   ██║   ██║██████╔╝   ██║   ███████║███████╗
 ╚██╗ ██╔╝██║██║        ██║   ██║   ██║██╔══██╗   ██║   ██╔══██║╚════██║
  ╚████╔╝ ██║╚██████╗   ██║   ╚██████╔╝██║  ██║   ██║   ██║  ██║███████║
   ╚═══╝  ╚═╝ ╚═════╝   ╚═╝    ╚═════╝ ╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝╚══════╝
                `))
                fs.writeFileSync(archivoLock, 'true')
                console.log(chalk.greenBright('────────────────────────────────────────────────────────────────────'))
            } else {
                console.log(chalk.dim('⚡ Inicio súper rápido activado...'))
            }

            console.log(chalk.black.bgGreen.bold(` ✅ VICTORTAS2.0 ENCENDIDO Y LISTO PARA USAR `))
            console.log(chalk.yellow(` 👑 Creador: Criss`))
            console.log(chalk.greenBright('────────────────────────────────────────────────────────────────────'))
        }
    })

    sock.ev.on('messages.upsert', async chatUpdate => {
        try {
            if (!chatUpdate.messages) return
            const m = chatUpdate.messages[0]
            if (!m.message) return

            // 🚀 TRUCO 2: EL FILTRO DE AMNESIA (LA MAGIA REAL)
            // Si el mensaje tiene una fecha ANTERIOR a cuando encendimos el bot,
            // simplemente lo matamos con un 'return' y no hacemos nada.
            if (m.messageTimestamp < global.inicioBot) {
                return 
            }

            await handler(sock, m, chatUpdate)
        } catch (e) {
        }
    })
}

startBot()

