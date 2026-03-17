const { Client, GatewayIntentBits, PermissionsBitField } = require('discord.js');
const fs = require('fs');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const prefix = "-";

// 📁 نقاط
let points = {};
if (fs.existsSync('points.json')) {
  points = JSON.parse(fs.readFileSync('points.json'));
}

function savePoints() {
  fs.writeFileSync('points.json', JSON.stringify(points, null, 2));
}

// 🎯 الرتب
const RANKS = [
  { role: "Helper", points: 10 },
  { role: "Moderator", points: 30 },
  { role: "Admin", points: 60 }
];

client.once('ready', () => {
  console.log(`✅ ${client.user.tag} شغال`);
});

client.on('messageCreate', async (message) => {
  if (!message.content.startsWith(prefix) || message.author.bot) return;

  const args = message.content.slice(prefix.length).split(" ");
  const command = args[0];

  // ➕ add
  if (command === "add") {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply("❌ ما عندك صلاحية");
    }

    const member = message.mentions.members.first();
    const amount = parseInt(args[1]);

    if (!member || !amount) {
      return message.reply("استخدم: -add @user 10");
    }

    if (!points[member.id]) points[member.id] = 0;
    points[member.id] += amount;

    savePoints();

    message.channel.send(`✅ تم إضافة ${amount} نقطة لـ ${member.user.tag}`);

    for (let rank of RANKS) {
      if (points[member.id] >= rank.points) {
        const role = message.guild.roles.cache.find(r => r.name === rank.role);
        if (role && !member.roles.cache.has(role.id)) {
          await member.roles.add(role);
          message.channel.send(`🎉 ترقية ${member.user.tag} إلى ${rank.role}`);
        }
      }
    }
  }

  // ➖ remo
  if (command === "remo") {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply("❌ ما عندك صلاحية");
    }

    const member = message.mentions.members.first();
    const amount = parseInt(args[1]);

    if (!member || !amount) {
      return message.reply("استخدم: -remo @user 10");
    }

    if (!points[member.id]) points[member.id] = 0;
    points[member.id] -= amount;
    if (points[member.id] < 0) points[member.id] = 0;

    savePoints();

    message.channel.send(`➖ تم خصم ${amount} نقطة من ${member.user.tag}`);
  }

  // 📊 next
  if (command === "next") {
    const member = message.mentions.members.first() || message.member;
    const userPoints = points[member.id] || 0;

    let nextRank = null;

    for (let rank of RANKS) {
      if (userPoints < rank.points) {
        nextRank = rank;
        break;
      }
    }

    if (nextRank) {
      const remaining = nextRank.points - userPoints;
      message.channel.send(
        `📊 ${member.user.tag}\nنقاطك: ${userPoints}\nالرتبة القادمة: ${nextRank.role}\nباقي: ${remaining}`
      );
    } else {
      message.channel.send(`🏆 ${member.user.tag} وصلت أعلى رتبة!`);
    }
  }
});

client.login("MTQ4MzMyMTc0NTc0MDkyMzAxMQ.GUn2Rw.Wf2Vl2WdLeh0RSSfhQ7fZxZzzJUNouU5OB1Ik0");
