const fs = require('fs');

module.exports = {
    // AQUÍ ESTABA EL ERROR: Ahora sí activamos el comando .setname
    tags: ['setname', 'cambiarnombre'], 
    run: async (sock, m, args, { from, sender, isGroupAdmins, pushName }) => {
        
        // 1. SEGURIDAD HÍBRIDA (Tus reglas estrictas)
        const myNumber = "526633147534"; 
        const isRealOwner = sender.includes(myNumber);
        
        // Verificamos: O eres el Owner Real O eres Admin del Grupo
        if (!isRealOwner && !isGroupAdmins) {
            return sock.sendMessage(from, { text: '⛔ *Acceso Denegado*\nSolo el Owner (Criss) o los Administradores pueden cambiar mi nombre.' }, { quoted: m });
        }

        // 2. OBTENER EL NUEVO NOMBRE
        const newName = args.join(" ");
        if (!newName) return sock.sendMessage(from, { text: `⚠️ Escribe el nuevo nombre.\nEjemplo: .setname ${pushName}-Bot` }, { quoted: m });

        try {
            // 3. CAMBIO EN TIEMPO REAL (Runtime)
            global.botname = newName;
            if (global.ownerData) global.ownerData.botName = newName;

            // 4. PERSISTENCIA (Sobrescribir config.js)
            const configPath = './config.js';
            if (fs.existsSync(configPath)) {
                let configData = fs.readFileSync(configPath, 'utf8');
                
                // Actualiza la variable global.botname
                configData = configData.replace(/global.botname = ".*?"/g, `global.botname = "${newName}"`);
                configData = configData.replace(/global.botname = '.*?'/g, `global.botname = '${newName}'`);
                
                // Actualiza ownerData.botName
                configData = configData.replace(/botName:\s*".*?"/g, `botName: "${newName}"`);
                configData = configData.replace(/botName:\s*'.*?'/g, `botName: '${newName}'`);

                fs.writeFileSync(configPath, configData);
            }

            // 5. CONFIRMACIÓN
            await sock.sendMessage(from, { react: { text: "✍️", key: m.key } });
            await sock.sendMessage(from, { 
                text: `✅ *¡Cambio de Identidad Exitoso!*\n\n🏷️ Nuevo Nombre: *${newName}*\n👤 Autorizado por: ${pushName || 'Owner'}\n\n_El nombre se ha actualizado en todo el sistema._` 
            }, { quoted: m });

        } catch (e) {
            console.error(e);
            await sock.sendMessage(from, { text: '❌ Error al guardar el nombre en el archivo.' }, { quoted: m });
        }
    }
};

