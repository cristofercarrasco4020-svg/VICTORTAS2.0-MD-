const chalk = require('chalk');

module.exports = {
    // Aquí declaramos todos los comandos que este archivo va a controlar
    tags: ['kick', 'ban', 'del', 'delete', 'hidetag', 'todos', 'cerrar', 'abrir', 'promote', 'demote'],
    
    run: async (sock, m, args, { from, sender, pushName, isOwner, body, isGroup }) => {
        try {
            // ==========================================
            // 🛑 1. REGLA DEL CANDADO DE SILENCIO
            // ==========================================
            // Si la variable botActivo existe y es falsa, no hace nada.
            if (global.botActivo === false) {
                return sock.sendMessage(from, { text: `${global.botname || 'VICTORTAS 2.0'} esta apagado 😴` }, { quoted: m });
            }

            // ==========================================
            // 🛡️ 2. SEGURIDAD HÍBRIDA (Owner y Admins)
            // ==========================================
            if (!isGroup) return sock.sendMessage(from, { text: '❌ Este comando es exclusivo para grupos.' }, { quoted: m });

            const groupMetadata = await sock.groupMetadata(from);
            const participants = groupMetadata.participants;
            const botNumber = sock.user.id.split(':')[0] + '@s.whatsapp.net';

            // Verificamos quién es admin
            const isBotAdmin = participants.find(p => p.id === botNumber)?.admin !== null;
            const isUserAdmin = participants.find(p => p.id === sender)?.admin !== null;

            // Validación absoluta del Owner (Criss)
            const isRealOwner = sender.includes('526633147534');

            // Si no es admin y tampoco es Criss, lo bloqueamos.
            if (!isUserAdmin && !isRealOwner) {
                return sock.sendMessage(from, { text: `🛡️ Acceso denegado. Solo los administradores o mi creador pueden usar esto.` }, { quoted: m });
            }

            // Si el bot no es admin, no puede expulsar ni modificar el grupo
            if (!isBotAdmin && ['kick', 'ban', 'promote', 'demote', 'cerrar', 'abrir'].some(c => body.includes(c))) {
                return sock.sendMessage(from, { text: `❌ Necesito que me hagas administrador del grupo para poder ejecutar esta acción.` }, { quoted: m });
            }

            // ==========================================
            // ⚙️ 3. PROCESAMIENTO DEL COMANDO
            // ==========================================
            // Determinamos qué comando escribió exactamente
            const command = body.slice(1).trim().split(/ +/)[0].toLowerCase();
            const text = args.join(' '); // El texto que va después del comando

            // Extraemos a quién le vamos a aplicar el comando (si etiquetó a alguien o respondió a su mensaje)
            let target = m.message?.extendedTextMessage?.contextInfo?.participant || m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];

            switch (command) {
                
                // 💥 EXPULSIÓN DE USUARIOS
                case 'kick':
                case 'ban':
                    if (!target) return sock.sendMessage(from, { text: `⚠️ Etiqueta o responde al mensaje del usuario que quieres eliminar.` }, { quoted: m });
                    // Regla de oro: El bot no puede patear al Owner
                    if (target.includes('526633147534')) return sock.sendMessage(from, { text: `❌ Error crítico: Mi sistema me prohíbe eliminar a mi creador.` }, { quoted: m });
                    
                    await sock.groupParticipantsUpdate(from, [target], 'remove');
                    sock.sendMessage(from, { text: `✅ Eliminación completada por orden de un administrador.` });
                    break;

                // 📢 MENCIÓN INVISIBLE (HIDETAG)
                case 'hidetag':
                case 'todos':
                    if (!text) return sock.sendMessage(from, { text: `⚠️ Escribe el anuncio que quieres dar.\n*Ejemplo:* .hidetag Hola a todos` }, { quoted: m });
                    const allMembers = participants.map(p => p.id);
                    sock.sendMessage(from, { text: `📢 *ANUNCIO OFICIAL*\n\n${text}`, mentions: allMembers });
                    break;

                // 🔒 CERRAR GRUPO
                case 'cerrar':
                    await sock.groupSettingUpdate(from, 'announcement');
                    sock.sendMessage(from, { text: `🔒 Grupo cerrado por ${pushName}. Solo los administradores pueden escribir.` });
                    break;

                // 🔓 ABRIR GRUPO
                case 'abrir':
                    await sock.groupSettingUpdate(from, 'not_announcement');
                    sock.sendMessage(from, { text: `🔓 Grupo abierto. Todos los miembros pueden enviar mensajes.` });
                    break;


                // 👑 DAR RANGO DE ADMIN
                case 'promote':
                    if (!target) return sock.sendMessage(from, { text: `⚠️ Etiqueta al usuario que quieres hacer administrador.` }, { quoted: m });
                    await sock.groupParticipantsUpdate(from, [target], 'promote');
                    sock.sendMessage(from, { text: `👑 Privilegios otorgados. Tenemos un nuevo administrador.` });
                    break;

                // 📉 QUITAR RANGO DE ADMIN
                case 'demote':
                    if (!target) return sock.sendMessage(from, { text: `⚠️ Etiqueta al administrador que quieres degradar.` }, { quoted: m });
                    if (target.includes('526633147534')) return sock.sendMessage(from, { text: `❌ Denegado. No puedo degradar al Owner del bot.` }, { quoted: m });
                    await sock.groupParticipantsUpdate(from, [target], 'demote');
                    sock.sendMessage(from, { text: `📉 Privilegios revocados exitosamente.` });
                    break;

                // 🗑️ ELIMINAR UN MENSAJE PARA TODOS
                case 'del':
                case 'delete':
                    const quotedMsg = m.message?.extendedTextMessage?.contextInfo;
                    if (!quotedMsg || !quotedMsg.stanzaId) {
                        return sock.sendMessage(from, { text: `⚠️ Responde al mensaje específico que quieres que yo elimine.` }, { quoted: m });
                    }
                    const key = {
                        remoteJid: from,
                        fromMe: quotedMsg.participant === botNumber, // Verifica si el mensaje era del bot
                        id: quotedMsg.stanzaId,
                        participant: quotedMsg.participant
                    };
                    await sock.sendMessage(from, { delete: key });
                    break;
            }

        } catch (e) {
            console.error(chalk.red("❌ Error en plugin admin: "), e);
            sock.sendMessage(from, { text: `❌ Ocurrió un error interno al ejecutar la acción.` }, { quoted: m });
        }
    }
}

