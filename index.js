const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers } = require('@whiskeysockets/baileys');
const pino = require('pino');
const http = require('http');
const PHONE_NUMBER = '8801600531742';
const GROUP_LINK = 'https://chat.whatsapp.com/HGpljtYZqAgF3zTPpjybdz';
const CHANNEL_LINK = 'https://whatsapp.com/channel/0029Vb947kx6RGJD3D3KQX1R';

http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Alamin Bot is Running!');
}).listen(process.env.PORT || 3000, () => {
  console.log('Server running');
});

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info');
    const { version } = await fetchLatestBaileysVersion();
    const sock = makeWASocket({ version, logger: pino({ level: 'silent' }), printQRInTerminal: false, auth: state, browser: Browsers.macOS('Chrome') });
    sock.ev.on('creds.update', saveCreds);
    if (!sock.authState.creds.registered) {
        setTimeout(async () => {
            try {
                const code = await sock.requestPairingCode(PHONE_NUMBER);
                console.log('PAIRING CODE: ' + code);
            } catch (e) { console.log('Pairing failed', e.message); }
        }, 3000);
    }
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Connection closed, reconnecting:', shouldReconnect);
            if (shouldReconnect) startBot();
        } else if (connection === 'open') { console.log('BOT CONNECTED SUCCESSFULLY!'); }
    });
    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;
        const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || '').trim().toLowerCase();
        const from = msg.key.remoteJid;
        if (text === 'hi' || text === '.hi' || text === '.ping' || text === 'ping') {
            await sock.sendMessage(from, { text: 'Hi! Ami Alamin Bot 🤖\n\n.menu likho sob dekhte parba' });
        }
        if (text === '.menu' || text === 'menu') {
            await sock.sendMessage(from, { text: '🤖 *ALAMIN BOT MENU*\n\n.ping - Bot on ache kina\n.pair - Pair nite group link\n.menu - Ei menu\n\nGroup: ' + GROUP_LINK + '\nChannel: ' + CHANNEL_LINK });
        }
        if (text.startsWith('.pair')) {
            await sock.sendMessage(from, { text: '✅ *Pair Nite Group e Join Koro:*\n\n' + GROUP_LINK + '\n\nChannel Follow Koro:\n' + CHANNEL_LINK });
        }
    });
}
startBot();
