const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const qrcode = require('qrcode-terminal');

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth');
    const sock = makeWASocket({
        logger: pino({ level: 'silent' }),
        auth: state,
        printQRInTerminal: false
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;
        if (qr) {
            console.log('QR Code পাইছি, স্ক্যান করো:');
            qrcode.generate(qr, { small: true });
        }
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Connection বন্ধ, আবার চালু করতেছি...');
            if (shouldReconnect) startBot();
        } else if (connection === 'open') {
            console.log('✅ Alamin Bot Connected!');
        }
    });

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;
        const from = msg.key.remoteJid;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';

        console.log('মেসেজ:', text);

        if (text.toLowerCase() === 'hi' || text.toLowerCase() === 'hello') {
            await sock.sendMessage(from, { text: 'Hello! আমি Alamin Bot 🤖\n.menu লিখো কমান্ড দেখতে' });
        }
        if (text.toLowerCase() === '.menu') {
            await sock.sendMessage(from, { text: '🤖 *ALAMIN BOT MENU*\n\n.hi - হাই বলো\n.menu - মেনু দেখো\n.owner - ওনার ইনফো' });
        }
        if (text.toLowerCase() === '.owner') {
            await sock.sendMessage(from, { text: '👑 Owner: Alamin\n📍 Sylhet, Bangladesh' });
        }
    });
}

startBot();
