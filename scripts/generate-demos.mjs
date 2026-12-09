import fs from 'node:fs/promises';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context={window:{}};vm.runInNewContext(await fs.readFile(path.join(root,'dist/projects.js'),'utf8'),context);
for(const p of context.window.ITMAKERS_PROJECTS){
  const directory=path.join(root,'dist/projects',p.id);await fs.mkdir(directory,{recursive:true});
  const html=`<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="${p.accent}"><meta name="robots" content="noindex,follow"><meta name="description" content="${p.description} Демонстрационный концепт itmakers."><title>${p.name} — демо itmakers</title><link rel="icon" href="../../assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="../../demo.css"><script defer src="../../projects.js"></script><script defer src="../../demo.js"></script><script defer src="../../byday-config.js"></script><script defer src="../../byday.js"></script>${p.category==='apps'?'<script defer src="../../mobile-demo.js"></script>':''}</head><body data-project="${p.id}"><div class="concept-banner"><a href="../../#projects" target="_top">itmakers / демо-концепт</a><span>${p.category==='apps'?'Прототип. Реальные сервисы и устройства не подключены.':'Вымышленный бренд. Заявки и покупки не оформляются.'}</span><button class="make-site">Хочу похожий</button></div><div id="demo-root"></div><noscript><p>Для интерактивного демо включите JavaScript. <a href="../../">Вернуться в itmakers</a></p></noscript></body></html>`;
  await fs.writeFile(path.join(directory,'index.html'),html);
}
console.log(`Generated ${context.window.ITMAKERS_PROJECTS.length} demo pages.`);
