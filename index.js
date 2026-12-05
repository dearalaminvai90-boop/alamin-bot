const { default: makeWASocket, useMultiFileAuthState } = require("@whiskeysockets/baileys")
const fs = require("fs")
const OWNER_NUMBER = "8801600531742"
let GROUP_LINK = "https://chat.whatsapp.com/FpHw4LmdkNLEcn3lo7jNrH"
let CHANNEL_LINK = "https://whatsapp.com/channel/0029Vb947kx6RGJD3D3KQX1R"

let S = {}
function getSet(g){
  if(!S[g]) S[g] = {
    antivideo: false,
    antivoice: false,
    anti18: false,
    antisticker: false,
    antilink: false,
    welcome: false
  }
  return S[g]
}

async function startBot(){
  const { state, saveCreds } = await useMultiFileAuthState("session")
  const sock = makeWASocket({ auth: state, printQRInTerminal: false })
  sock.ev.on("creds.update", saveCreds)
  if(!sock.authState.creds.registered){
    let code = await sock.requestPairingCode("8801600531742")
    console.log("PAIR CODE:", code)
  }
  sock.ev.on("connection.update",(u)=>{ if(u.connection==="open") console.log("VOICE KING CONNECTED!"); if(u.connection==="close") startBot() })

  sock.ev.on("messages.upsert", async ({ messages })=>{
    let msg = messages[0]
    if(!msg.message || msg.key.fromMe) return
    let text = msg.message.conversation || msg.message.extendedTextMessage?.text || ""
    let sender = msg.key.remoteJid
    let isGroup = sender.endsWith("@g.us")
    let senderNum = (msg.key.participant || sender).split("@")[0]
    let isOwner = senderNum === OWNER_NUMBER
    let set = getSet(sender)
    let cmd = text.toLowerCase().split(" ")[0]
    let userTag = msg.key.participant || sender

    // ===== 🔥 ANTI SYSTEM - AUTO DELETE =====
    if(isGroup && !isOwner){
      // 1. ANTIVIDEO
      if(set.antivideo && msg.message.videoMessage){
        await sock.sendMessage(sender,{delete:msg.key})
        return sock.sendMessage(sender,{text:`🚫 @${senderNum} Video দেওয়া নিষেধ! Antivideo ON 🎥`, mentions:[userTag]})
      }
      // 2. ANTIVOICE
      if(set.antivoice && (msg.message.audioMessage || msg.message.pttMessage)){
        await sock.sendMessage(sender,{delete:msg.key})
        return sock.sendMessage(sender,{text:`🚫 @${senderNum} Voice দেওয়া নিষেধ! Antivoice ON 🎤`, mentions:[userTag]})
      }
      // 3. ANTI 18+ STICKER + 18+ VIDEO + 18+ TEXT
      if(set.anti18){
        // 18+ Sticker ডিলিট
        if(msg.message.stickerMessage){
          await sock.sendMessage(sender,{delete:msg.key})
          return sock.sendMessage(sender,{text:`🚫 @${senderNum} 18+ Sticker দেওয়া নিষেধ! Anti18+ ON 🔞`, mentions:[userTag]})
        }
        // 18+ Video ডিলিট
        if(msg.message.videoMessage){
          await sock.sendMessage(sender,{delete:msg.key})
          return sock.sendMessage(sender,{text:`🚫 18+ Video Not Allowed! Anti18+ ON 🔞`})
        }
        // 18+ লেখা ডিলিট
        let low = text.toLowerCase()
        let badWords = ["18+", "xxx", "adult video", "porn", "sex video"]
        if(badWords.some(w => low.includes(w))){
          await sock.sendMessage(sender,{delete:msg.key})
          return sock.sendMessage(sender,{text:`🚫 @${senderNum} 18+ কথা বলা নিষেধ! Anti18+ ON 🔞`, mentions:[userTag]})
        }
      }
      // 4. NORMAL ANTISTICKER
      if(set.antisticker && msg.message.stickerMessage){
        await sock.sendMessage(sender,{delete:msg.key})
        return sock.sendMessage(sender,{text:`🚫 Sticker Not Allowed!`})
      }
      if(set.antilink && text.includes("https://")){
        await sock.sendMessage(sender,{delete:msg.key})
        return sock.sendMessage(sender,{text:`🚫 Link Not Allowed!`})
      }
    }

    // ===== MENU =====
    if(cmd === ".menu"){
      let menu = `👑 VOICE KING ALAMIN BOT 👑

╭─── OWNER ───╮
│ 👑 ALAMIN AHMED
│ 📞 +8801600531742
│ 👥 Group: ${GROUP_LINK}
│ 📢 Channel: ${CHANNEL_LINK}
╰────────╯

◉─── 🛡️ ANTI COMMANDS ───◉
│ .antivideo on / off
│ .antivoice on / off
│ .anti18 on / off
│ .anti18sticker on / off
│ .antisticker on / off
│ .antilink on / off
│ .welcome on / off

◉─── 👥 GROUP ───◉
│ .tagall .kick .promote .demote
│ .open .close .gstatus .resetlink

◉─── ✨ OTHER ───◉
│ .alive .owner .group .channel .ping

⚠️ ONLY OWNER CAN CHANGE`
      try{ await sock.sendMessage(sender,{image:fs.readFileSync("./bot-pic.jpg"),caption:menu}) }
      catch{ await sock.sendMessage(sender,{text:menu}) }
    }

    if(cmd === ".alive") await sock.sendMessage(sender,{text:"✅ VOICE KING ALAMIN BOT Alive! 👑"})
    if(cmd === ".owner") await sock.sendMessage(sender,{text:"👑 Owner: Alamin Ahmed\n📞 +8801600531742"})
    if(cmd === ".group") await sock.sendMessage(sender,{text:`👥 GROUP\n${GROUP_LINK}`})
    if(cmd === ".channel") await sock.sendMessage(sender,{text:`📢 CHANNEL\n${CHANNEL_LINK}`})
    if(cmd === ".ping") await sock.sendMessage(sender,{text:"⚡ Pong! Fast 👑"})

    // ===== ON / OFF COMMANDS - ONLY OWNER =====
    if(cmd === ".antivideo"){
      if(!isOwner) return sock.sendMessage(sender,{text:"❌ ONLY OWNER!"})
      set.antivideo = text.includes("on")
      await sock.sendMessage(sender,{text:`🎥 Antivideo ${set.antivideo?"✅ ON - এখন কেউ ভিডিও দিলেই ডিলিট হবে!":"❌ OFF"}`})
    }
    if(cmd === ".antivoice"){
      if(!isOwner) return sock.sendMessage(sender,{text:"❌ ONLY OWNER!"})
      set.antivoice = text.includes("on")
      await sock.sendMessage(sender,{text:`🎤 Antivoice ${set.antivoice?"✅ ON - এখন কেউ ভয়েস দিলেই ডিলিট হবে!":"❌ OFF"}`})
    }
    if(cmd === ".anti18" || cmd === ".anti18sticker" || cmd === ".anti18+"){
      if(!isOwner) return sock.sendMessage(sender,{text:"❌ ONLY OWNER!"})
      set.anti18 = text.includes("on")
      await sock.sendMessage(sender,{text:`🔞 Anti18+ ${set.anti18?"✅ ON - এখন 18+ Sticker / Video / লেখা দিলেই ডিলিট হবে!":"❌ OFF"}`})
    }
    if(cmd === ".antisticker"){
      if(!isOwner) return sock.sendMessage(sender,{text:"❌ ONLY OWNER!"})
      set.antisticker = text.includes("on")
      await sock.sendMessage(sender,{text:`Antisticker ${set.antisticker?"✅ ON":"❌ OFF"}`})
    }
    if(cmd === ".antilink"){
      if(!isOwner) return sock.sendMessage(sender,{text:"❌ ONLY OWNER!"})
      set.antilink = text.includes("on")
      await sock.sendMessage(sender,{text:`Antilink ${set.antilink?"✅ ON":"❌ OFF"}`})
    }
    if(cmd === ".welcome"){
      if(!isOwner) return sock.sendMessage(sender,{text:"❌ ONLY OWNER!"})
      set.welcome = text.includes("on")
      await sock.sendMessage(sender,{text:`Welcome ${set.welcome?"✅ ON":"❌ OFF"}`})
    }

    // GROUP
    if(cmd === ".tagall"){
      if(!isGroup) return
      let m=await sock.groupMetadata(sender); let mem=m.participants.map(p=>p.id)
      await sock.sendMessage(sender,{text:"👑 *VOICE KING TAGALL* 👑\n\n"+mem.map(x=>"@"+x.split("@")[0]).join("\n"),mentions:mem})
    }
    if(cmd === ".open"){ await sock.groupSettingUpdate(sender,"not_announcement"); await sock.sendMessage(sender,{text:"✅ Group Opened!"}) }
    if(cmd === ".close"){ await sock.groupSettingUpdate(sender,"announcement"); await sock.sendMessage(sender,{text:"🔒 Group Closed!"}) }
    if(cmd === ".gstatus"){ let m=await sock.groupMetadata(sender); await sock.sendMessage(sender,{text:`👥 ${m.subject}\n👤 Members: ${m.participants.length}`}) }
  })
}
startBot()
