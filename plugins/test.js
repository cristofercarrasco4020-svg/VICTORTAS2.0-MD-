module.exports = {
    tags: ['test', 'owner', 'soyyo'],
    run: async (sock, m, args, { from, isOwner, pushName }) => {
        
        // Reacción inmediata
        await sock.sendMessage(from, { react: { text: isOwner ? "👑" : "❌", key: m.key } });

        if (!isOwner) {
            return await sock.sendMessage(from, { 
                text: `⚠️ *ACCESO DENEGADO*\n\nLo siento ${pushName}, pero este comando solo puede ser ejecutado por mi creador Criss.` 
            }, { quoted: m });
        }

        // Si llega aquí, es porque el número 526633147534 fue detectado correctamente
        const mensajeSuccess = `
✅ *VERIFICACIÓN EXITOSA*
──────────────────────
👤 *Owner:* Criss
📱 *Número:* Reconocido
🛡️ *Estado:* Seguridad Híbrida Activa

El sistema te ha reconocido perfectamente como el Dueño Único del bot mediante tu número personal. Los LIDs han sido ignorados.
        `.trim();

        await sock.sendMessage(from, { text: mensajeSuccess }, { quoted: m });
    }
};

