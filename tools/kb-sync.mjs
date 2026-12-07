// 揪揪大腦（回答規則）只有一份：jiujujia/jiujiu-kb.json。改完執行 node tools/kb-sync.mjs，
// 產生 App 用的 jiujujia/jiujiu-kb.js 與 LINE 小幫手用的 supabase/functions/line-webhook/kb.json（tests/unit/kb.test.mjs 會檢查三份一致）。
// ch：both＝App 與 LINE 都用；app＝只在 App（全國電子官網相關、店員題）；line＝只在 LINE。
import fs from 'fs';
const kb = JSON.parse(fs.readFileSync('jiujujia/jiujiu-kb.json', 'utf8'));
fs.writeFileSync('jiujujia/jiujiu-kb.js', '// 由 tools/kb-sync.mjs 產生，請改 jiujiu-kb.json\nwindow.JJJKB = ' + JSON.stringify(kb) + ';\n');
fs.writeFileSync('supabase/functions/line-webhook/kb.json', JSON.stringify(kb.filter((x) => x.ch !== 'app')) + '\n');
console.log('揪揪大腦', kb.length, '題；LINE', kb.filter((x) => x.ch !== 'app').length, '題');
