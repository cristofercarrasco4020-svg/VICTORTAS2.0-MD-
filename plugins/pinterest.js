const axios = require('axios');
const cheerio = require('cheerio');

// 🛡️ MEMORIA ANTI-CLON (Intacta)
global.pinHistory = global.pinHistory || new Set();

module.exports = {
    tags: ['pin', 'pinterest'],
    run: async (sock, m, args, { from }) => {
        
        const text = args.join(" ");
        if (!text) return sock.sendMessage(from, { text: "🔍 ¿Qué busco? Ej: .pin Gatos" }, { quoted: m });

        await sock.sendMessage(from, { react: { text: "🕒", key: m.key } });

        try {
            // ==========================================
            // 📥 MODO 1: DESCARGA (Link)
            // ==========================================
            if (text.startsWith("http")) {
                const result = await downloadPinterest(text);
                if (!result || !result.download) {
                    return sock.sendMessage(from, { text: "❌ Link inválido." }, { quoted: m });
                }
                const isVideo = result.download.endsWith(".mp4");
                await sock.sendMessage(from, { 
                    [isVideo ? 'video' : 'image']: { url: result.download },
                    caption: `📌 ${result.title || 'Pinterest'}\n🤖 ${global.botname}`
                }, { quoted: m });
                return;
            }

            // ==========================================
            // 🔎 MODO 2: BÚSQUEDA (MOTOR ORIGINAL RESTAURADO)
            // ==========================================
            
            let results = await searchPinterest(text);

            if (!results || results.length === 0) {
                return sock.sendMessage(from, { text: "❌ No encontré nada." }, { quoted: m });
            }

            // Filtro Anti-Clon
            const nuevas = results.filter(item => !global.pinHistory.has(item.image_large_url));

            if (nuevas.length === 0) {
                return sock.sendMessage(from, { text: "🤯 ¡Ya mandé todas las fotos recientes! Busca otra cosa." }, { quoted: m });
            }

            // 📸 SELECCIÓN: 10 FOTOS (MEZCLADAS)
            const seleccionadas = nuevas.sort(() => 0.5 - Math.random()).slice(0, 10);

            // ==========================================
            // 🚀 MODO ÁLBUM (FIXED)
            // ==========================================
            // Preparamos las cartas (imágenes) sin enviarlas todavía
            const album = [];
            
            for (let item of seleccionadas) {
                global.pinHistory.add(item.image_large_url);
                // Guardamos la promesa de envío en el array
                album.push(sock.sendMessage(from, { image: { url: item.image_large_url } }, { quoted: m }));
            }

            // ¡FUEGO! 🔥 Disparamos todas juntas
            await Promise.all(album);

            // ✅ MENSAJE FINAL ELEGANTE
            await sock.sendMessage(from, { 
                text: `✅ *Resultados para:* ${text}\n📦 *Cantidad:* ${seleccionadas.length} imágenes\n🤖 *By:* ${global.botname}` 
            }, { quoted: m });

            await sock.sendMessage(from, { react: { text: "✔️", key: m.key } });

            // Limpieza RAM
            if (global.pinHistory.size > 200) {
                const iterador = global.pinHistory.values();
                for(let i=0; i<50; i++) global.pinHistory.delete(iterador.next().value);
            }

        } catch (e) {
            console.error("Error Pinterest:", e.message);
            if (String(e).includes('ENOSPC')) {
                await sock.sendMessage(from, { text: "⚠️ Error: Memoria llena (ENOSPC). Borra archivos del servidor." }, { quoted: m });
            } else {
                await sock.sendMessage(from, { text: "❌ Error interno." }, { quoted: m });
            }
        }
    }
};

// ========================================================
// ⚙️ MOTORES (VERSIÓN QUE SÍ FUNCIONABA)
// ========================================================

async function searchPinterest(query) {
    const link = `https://id.pinterest.com/resource/BaseSearchResource/get/?source_url=%2Fsearch%2Fpins%2F%3Fq%3D${encodeURIComponent(query)}%26rs%3Dtyped&data=%7B%22options%22%3A%7B%22applied_unified_filters%22%3Anull%2C%22appliedProductFilters%22%3A%22---%22%2C%22article%22%3Anull%2C%22auto_correction_disabled%22%3Afalse%2C%22corpus%22%3Anull%2C%22customized_rerank_type%22%3Anull%2C%22domains%22%3Anull%2C%22dynamicPageSizeExpGroup%22%3A%22control%22%2C%22filters%22%3Anull%2C%22journey_depth%22%3Anull%2C%22page_size%22%3Anull%2C%22price_max%22%3Anull%2C%22price_min%22%3Anull%2C%22query_pin_sigs%22%3Anull%2C%22query%22%3A%22${encodeURIComponent(query)}%22%2C%22redux_normalize_feed%22%3Atrue%2C%22request_params%22%3Anull%2C%22rs%22%3A%22typed%22%2C%22scope%22%3A%22pins%22%2C%22selected_one_bar_modules%22%3Anull%2C%22seoDrawerEnabled%22%3Afalse%2C%22source_id%22%3Anull%2C%22source_module_id%22%3Anull%2C%22source_url%22%3A%22%2Fsearch%2Fpins%2F%3Fq%3D${encodeURIComponent(query)}%22%2C%22top_pin_id%22%3Anull%2C%22top_pin_ids%22%3Anull%7D%2C%22context%22%3A%7B%7D%7D`;
    
    const headers = {
        'accept': 'application/json, text/javascript, */*; q=0.01',
        'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
        'priority': 'u=1, i',
        'referer': 'https://id.pinterest.com/',
        'sec-ch-ua': '"Not(A:Brand";v="99", "Google Chrome";v="133", "Chromium";v="133")',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"Windows"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36',
        'x-app-version': 'c056fb7',
        'x-pinterest-appstate': 'active',
        'x-pinterest-pws-handler': 'www/index.js',
        'x-requested-with': 'XMLHttpRequest'
    };

    try {
        const res = await axios.get(link, { headers });
        if (res.data && res.data.resource_response && res.data.resource_response.data && res.data.resource_response.data.results) {
            return res.data.resource_response.data.results.map(item => {
                if (item.images) {
                    return {
                        image_large_url: item.images.orig?.url || null
                    };
                }
                return null;
            }).filter(img => img !== null && img.image_large_url !== null);
        }
        return [];
    } catch (error) {
        return [];
    }
}

async function downloadPinterest(url) {
    try {
        let res = await axios.get(url, { headers: { "User-Agent": "Mozilla/5.0" } });
        let $ = cheerio.load(res.data);
        let tag = $('script[data-test-id="video-snippet"]');
        if (tag.length) {
            let result = JSON.parse(tag.text());
            return { title: result.name, download: result.contentUrl };
        } else {
            let json = JSON.parse($("script[data-relay-response='true']").eq(0).text());
            let result = json.response.data["v3GetPinQuery"].data;
            return { title: result.title, download: result.imageLargeUrl };
        }
    } catch { return { msg: "Error" }; }
}

