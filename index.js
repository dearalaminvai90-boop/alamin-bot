const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, Browsers } = require('@whiskeysockets/baileys');
const pino = require('pino');
const http = require('http');

const PHONE_NUMBER = '8801600531742';

// Render এর জন্য HTTP Server - এইটা না থাকলে Fail মারে
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Alamin Bot is Running!');
}).listen(process.env.PORT || 3000, () => {
  console.log('Server running');
});

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    auth: state,
    browser: Browsers.macOS('Chrome')
  });

  if (!sock.authState.creds.registered) {
    setTimeout(async () => {
      try {
        let code = await sock.requestPairingCode(PHONE_NUMBER);
        console.log('PAIRING CODE: ' + code);
      } catch (e) {
        console.log('Pairing Error:', e.message);
      }
    }, 3000);
  }

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
      console.log('Disconnected, restarting...');
      setTimeout(startBot, 3000);
    } else if (connection === 'open') {
      console.log('Bot Connected Successfully!');
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const from = msg.key.remoteJid;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    if (text.toLowerCase() === '.ping') {
      await sock.sendMessage(from, { text: 'Pong! Bot is Alive ✅' });
    }
  });
}

startBot();
