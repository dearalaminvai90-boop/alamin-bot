const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require("@whiskeysockets/baileys")
const pino = require("pino")
const fs = require("fs")
const OWNER_NUMBER = "8801600531742"
let GROUP_LINK = "https://chat.whatsapp.com/FpHw4LmdkNLEcn3lo7jNrH"
let CHANNEL_LINK = "https://whatsapp.com/channel/0029Vb947kx6RGJD3D3KQX1R"
let S = {}
function getSet(g){ if(!S[g]) S[g]={antivideo:false,antivoice:false,anti18:false,antisticker:false,antilink:false,welcome:false}; return S[g] }
async function startBot(){
const { state, saveCreds } = await useMultiFileAuthState("session")
const sock = makeWASocket({ auth: state, printQRInTerminal:false, logger:pino({level:"silent"}), browser:["VOICE-KING","Chrome","1.0"] })
sock.ev.on("creds.update", saveCreds)
if(!sock.authState.creds.registered){
setTimeout(async()=>{ try{ let code=await sock.requestPairingCode("8801600531742"); console.log("PAIR CODE:",code) }catch(e){ console.log(e.message) } },3000)
}
sock.ev.on("connection.update",(u)=>{
if(u.connection==="open") console.log("VOICE KING CONNECTED!")
if(u.connection==="close"){ let r=u.lastDisconnect?.error?.output?.statusCode; if(r!==DisconnectReason.loggedOut) startBot() }
})
sock.ev.on("messages.upsert", async ({messages})=>{
let msg=messages[0]; if(!msg.message||msg.key.fromMe) return
let text=msg.message.conversation||msg.message.extendedTextMessage?.text||""
let sender=msg.key.remoteJid; let isGroup=sender.endsWith("@g.us")
let senderNum=(msg.key.participant||sender).split("@")[0]
let isOwner=senderNum===OWNER_NUMBER; let set=getSet(sender)
let cmd=text.toLowerCase().split(" ")[0]; let send=(t)=>sock.sendMessage(sender,{text:t},{quoted:msg})
if(isGroup && !isOwner){
if(set.antivideo && msg.message.videoMessage){ await sock.sendMessage(sender,{delete:msg.key}); return send(`🚫 @${senderNum} Video নিষেধ!`) }
if(set.antivoice && (msg.message.audioMessage||msg.message.pttMessage)){ await sock.sendMessage(sender,{delete:msg.key}); return send(`🚫 @${senderNum} Voice নিষেধ!`) }
if(set.anti18 && msg.message.stickerMessage){ await sock.sendMessage(sender,{delete:msg.key}); return send(`🚫 18+ Sticker নিষেধ!`) }
if(set.antisticker && msg.message.stickerMessage){ await sock.sendMessage(sender,{delete:msg.key}); return send(`🚫 Sticker নিষেধ!`) }
if(set.antilink && text.includes("https://")){ await sock.sendMessage(sender,{delete:msg.key}); return send(`🚫 Link নিষেধ!`) }
}
if(cmd===".menu"){
let menu=`👑 VOICE KING ALAMIN BOT 👑\n\n👑 ALAMIN AHMED\n📞 +8801600531742\n👥 Group: ${GROUP_LINK}\n📢 Channel: ${CHANNEL_LINK}\n\n🛡️ ANTI\n.antivideo on/off\n.antivoice on/off\n.anti18 on/off\n.antisticker on/off\n.antilink on/off\n\n👥 GROUP\n.tagall .kick .promote .demote\n.open .close .gstatus .resetlink\n\n✨ .alive .owner .group .channel .ping`
try{ await sock.sendMessage(sender,{image:fs.readFileSync("./bot-pic.jpg"),caption:menu}) }catch{ await sock.sendMessage(sender,{text:menu}) }
}
if(cmd===".alive") await send("✅ VOICE KING ALAMIN BOT Alive! 👑")
if(cmd===".owner") await send("👑 Owner: Alamin Ahmed\n📞 +8801600531742")
if(cmd===".group") await send(`👥 GROUP\n${GROUP_LINK}`)
if(cmd===".channel") await send(`📢 CHANNEL\n${CHANNEL_LINK}`)
if(cmd===".ping") await send("⚡ Pong! Fast 👑")
if(cmd===".antivideo"){ if(!isOwner) return send("❌ ONLY OWNER!"); set.antivideo=text.includes("on"); await send(`🎥 Antivideo ${set.antivideo?"✅ ON":"❌ OFF"}`) }
if(cmd===".antivoice"){ if(!isOwner) return send("❌ ONLY OWNER!"); set.antivoice=text.includes("on"); await send(`🎤 Antivoice ${set.antivoice?"✅ ON":"❌ OFF"}`) }
if(cmd===".anti18"){ if(!isOwner) return send("❌ ONLY OWNER!"); set.anti18=text.includes("on"); await send(`🔞 Anti18+ ${set.anti18?"✅ ON":"❌ OFF"}`) }
if(cmd===".antisticker"){ if(!isOwner) return send("❌ ONLY OWNER!"); set.antisticker=text.includes("on"); await send(`Antisticker ${set.antisticker?"✅ ON":"❌ OFF"}`) }
if(cmd===".antilink"){ if(!isOwner) return send("❌ ONLY OWNER!"); set.antilink=text.includes("on"); await send(`Antilink ${set.antilink?"✅ ON":"❌ OFF"}`) }
if(cmd===".welcome"){ if(!isOwner) return send("❌ ONLY OWNER!"); set.welcome=text.includes("on"); await send(`Welcome ${set.welcome?"✅ ON":"❌ OFF"}`) }
if(cmd===".tagall"){ if(!isGroup) return; let m=await sock.groupMetadata(sender); let mem=m.participants.map(p=>p.id); await sock.sendMessage(sender,{text:"👑 *VOICE KING TAGALL* 👑\n\n"+mem.map(x=>"@"+x.split("@")[0]).join("\n"),mentions:mem}) }
if(cmd===".kick"){ if(!isOwner) return send("❌ ONLY OWNER!"); let t=msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0]; if(!t) return send("ট্যাগ করে .kick লিখো"); await sock.groupParticipantsUpdate(sender,[t],"remove"); await send("✅ Kicked!") }
if(cmd===".promote"){ if(!isOwner) return send("❌ ONLY OWNER!"); let t=msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0]; if(!t) return send("ট্যাগ করে .promote লিখো"); await sock.groupParticipantsUpdate(sender,[t],"promote"); await send("✅ Promoted!") }
if(cmd===".demote"){ if(!isOwner) return send("❌ ONLY OWNER!"); let t=msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0]; if(!t) return send("ট্যাগ করে .demote লিখো"); await sock.groupParticipantsUpdate(sender,[t],"demote"); await send("✅ Demoted!") }
if(cmd===".open"){ await sock.groupSettingUpdate(sender,"not_announcement"); await send("✅ Group Opened!") }
if(cmd===".close"){ await sock.groupSettingUpdate(sender,"announcement"); await send("🔒 Group Closed!") }
if(cmd===".gstatus"){ let m=await sock.groupMetadata(sender); await send(`👥 ${m.subject}\n👤 Members: ${m.participants.length}`) }
if(cmd===".resetlink"){ let c=await sock.groupInviteCode(sender); await send(`🔗 New Link:\nhttps://chat.whatsapp.com/${c}`) }
})
}
startBot()
