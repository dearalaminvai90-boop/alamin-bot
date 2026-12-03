const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers } = require('@whiskeysockets/baileys');
const pino = require('pino');

const PHONE_NUMBER = '8801600531742';

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info');
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: state,
        browser: Browsers.macOS('Chrome'),
    });

    sock.ev.on('creds.update', saveCreds);

    if (!sock.authState.creds.registered) {
        setTimeout(async () => {
            try {
                const code = await sock.requestPairingCode(PHONE_NUMBER);
                console.log('====================================');
                console.log('PAIRING CODE: ' + code);
                console.log('WhatsApp > Linked Devices > Link with phone number');
                console.log('Number: +8801600531742');
                console.log('====================================');
            } catch (e) {
                console.log('Pairing failed, retrying...', e.message);
            }
        }, 3000);
    }

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Connection closed, reconnecting:', shouldReconnect);
            if (shouldReconnect) startBot();
        } else if (connection === 'open') {
            console.log('BOT CONNECTED SUCCESSFULLY!');
        }
    });

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
        const from = msg.key.remoteJid;

        if (text.trim().toLowerCase() === '.ping') {
            await sock.sendMessage(from, { text: 'Pong! Bot is online ✅' });
        }
        if (text.trim().toLowerCase() === '.hi') {
            await sock.sendMessage(from, { text: 'Hi! Ami Alamin Bot 🤖' });
        }
    });
}

startBot();
