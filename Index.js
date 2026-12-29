require('dotenv').config();
const { Bot, InlineKeyboard } = require('grammy');

const token = process.env.BOT_TOKEN;
if (!token) {
  console.error('BOT_TOKEN is missing!');
  process.exit(1);
}

const bot = new Bot(token);

// Լոկացիաներ և դերեր
const LOCATIONS = [
  { name: 'Օդանավակայան', roles: ['Օդաչու', 'Բորտուղեկցորդ', 'Ուղևոր', 'Անվտանգության աշխատակից', 'Մաքսավոր'] },
  { name: 'Հիվանդանոց', roles: ['Բժիշկ', 'Բուժքույր', 'Հիվանդ', 'Վիրաբույժ', 'Ընդունարանի աշխատող'] },
  { name: 'Դպրոց', roles: ['Ուսուցիչ', 'Աշակերտ', 'Տնօրեն', 'Պահակ', 'Հավաքարար'] },
  { name: 'Ռեստորան', roles: ['Շեֆ խոհարար', 'Մատուցող', 'Հաճախորդ', 'Բարմեն', 'Ադմինիստրատոր'] },
  { name: 'Բանկ', roles: ['Կառավարիչ', 'Գանձապահ', 'Հաճախորդ', 'Պահակ', 'Խորհրդատու'] },
  { name: 'Լողափ', roles: ['Փրկարար', 'Հանգստացող', 'Պաղպաղակ վաճառող', 'Սերֆեր', 'Լուսանկարիչ'] },
  { name: 'Կինոթատրոն', roles: ['Տոմսավաճառ', 'Հանդիսատես', 'Կինոմեխանիկ', 'Հսկիչ', 'Պոպկորն վաճառող'] },
  { name: 'Ոստիկանության բաժանմունք', roles: ['Քննիչ', 'Ոստիկան', 'Կասկածյալ', 'Փաստաբան', 'Վկա'] }
];

// Խաղերի պահոց՝ chatId -> gameState
const games = new Map();

function createLobbyKeyboard(game) {
  const kb = new InlineKeyboard();
  if (game.status === 'lobby') {
    kb.text('➕ Միանալ խաղին', 'join')
      .text('➖ Դուրս գալ', 'leave')
      .row()
      .text('🚀 Սկսել խաղը', 'start_game');
  } else if (game.status === 'playing') {
    kb.text('🗳 Քվեարկել (Լրտես)', 'open_vote')
      .row()
      .text('🛑 Ավարտել խաղը', 'end_game');
  }
  return kb;
}

function formatLobbyText(game) {
  const playersList = game.players.length
    ? game.players.map((p, i) => `${i + 1}. ${p.name}`).join('\n')
    : '
