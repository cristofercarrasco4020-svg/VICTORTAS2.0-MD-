const fs = require('fs')

// 👑 DATOS DEL DUEÑO Y BOT
global.owner = [
  ['526633147534', 'Criss', true], // Tu número, Tu Nombre, esCreador
]

global.botname = '*VICTORTAS2.0*'
global.packname = 'VICTORTAS - Sticker'
global.author = 'Criss'

// 🖼️ IMAGEN DEL MENÚ
global.imagenMenu = 'https://files.catbox.moe/hgnai4.jpg' 

// 🕒 CONFIGURACIÓN
global.prefix = new RegExp('^[' + '._' + ']') // El bot responde a . y _

let file = require.resolve(__filename)
fs.watchFile(file, () => {
    fs.unwatchFile(file)
    console.log(`Cambio detectado en: ${__filename}`)
    delete require.cache[file]
    require(file)
})

