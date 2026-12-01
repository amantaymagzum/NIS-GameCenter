export const projectGuide={
 title:'Методичка самостоятельного проекта',
 intro:'Твоя цель — небольшая законченная игра, которую другой человек сможет понять и пройти без редактора. Материалы уроков 20–21 готовим заранее; финальные 45 минут посвящаем сборке, проверке и выпуску.',
 sections:[
  {title:'1. Паспорт игры',items:['Название и жанр. Одним предложением: кто игрок, что он делает и ради чего.','Цель: например, собрать все кристаллы и добраться до выхода.','Управление: движение, прыжок, действие. Укажи конкретные клавиши.','Условия победы и проигрыша. Начни с одного уровня и одной основной механики.']},
  {title:'2. Подготовь свои ресурсы',items:['В ресурсах нажми «Рисовать персонажа». Нарисуй героя на прозрачном фоне и сохрани в библиотеку.','Через «Рисовать объект» подготовь платформу, награду и опасность или декорацию. Разные роли должны различаться формой, а не только цветом.','Картинку существующего объекта меняй кнопкой «Нарисовать / изменить спрайт» в инспекторе. Сохраняется новый ресурс: другие объекты с прежней картинкой не меняются.','Открой «Фон сцены», выбери тему, цвет или свою картинку. Проверь контраст персонажа и наград.','После смены рисунка отдельно проверь Collider: он не подгоняется автоматически. На объекте со скелетом применение рисунка скрывает кости; вернуть их можно переключателем Animator.']},
  {title:'3. Собери рабочую версию',items:['Сначала безопасный старт, путь и выход. Не строй большой уровень до проверки управления.','Назначь игроку тег Player, наградам Coin, финишу Finish. Регистр букв важен.','Динамическому игроку нужны Rigidbody2D, Collider и один Script. Наградам и финишу — Collider с включённым «Триггер».','Один объект поддерживает один Script. Перед заменой скачай JSON. При объединении примеров оставь по одному start, update и onTriggerEnter.','Учитывай, где уже начисляются очки: либо в скрипте игрока, либо награды. Один сбор не должен начислять их дважды.']},
  {title:'4. План финальных 45 минут',items:['0–5 мин: проверь паспорт игры и скачай резервный JSON.','5–25 мин: собери один законченный уровень из подготовленных ресурсов и подключи правила.','25–35 мин: пройди тест-план сам и дай игру соседу без устных подсказок.','35–40 мин: исправь одну важную проблему и повтори неудачный тест.','40–45 мин: скачай исходный JSON, экспортируй HTML и подготовь короткую защиту. Если не успеваешь, сократи маршрут и декорации, сохранив цель и завершение.']},
  {title:'5. Тест-план перед выпуском',items:['Новый запуск: игрок появляется в безопасной точке, жизни и счёт начинаются заново.','Управление и прыжок работают; падение и опасность имеют понятное последствие.','Награда начисляется один раз. Ранний финиш не даёт незаслуженную победу.','Все обязательные предметы достижимы. Нет мест, где игрок застревает без выхода.','Пауза, повторная попытка, отключение звука и эффектов не ломают правила.','Экспортированный HTML отдельно открывается, показывает собственные рисунки и фон. После загрузки работает без сети.','Другой ученик понимает цель, управление и причину проигрыша по игре, а не по подсказкам автора.']},
  {title:'6. Что сдаём и показываем',items:['Исходный JSON для дальнейшего редактирования и отдельный HTML для игры. Дай им одинаковое имя и версию.','Короткое описание: цель, управление, автор, что сделано самостоятельно. Можно разместить его в Scene.message при старте и записать отдельно.','Таблица из пяти тестов: действия, ожидаемый результат, фактический результат, исправление.','На защите за две минуты: запусти игру, покажи собственный рисунок, объясни один метод и одно исправление после отзыва.','После изменения проекта экспортируй HTML заново. Старый скачанный файл не обновится сам.']}
 ],
 rubric:[['Замысел и понятные правила',3],['Собственный герой и рисунки объектов',3],['Фон, контраст и проходимый уровень',3],['Рабочие механики, победа и проигрыш',4],['Стабильность и отсутствие ошибок в консоли',3],['Тестирование, исправление и JSON + HTML',4]]
};
export const scriptRecipes=[
 {id:'player',title:'Игрок: движение, прыжок, жизни и финиш',setup:'Прикрепи к игроку Player с Rigidbody2D и Collider. Награды Coin используют отдельный скрипт награды ниже. Опасности Hazard, финиш Finish и точки Checkpoint — триггеры. Код заменяет Script игрока целиком. Граница падения 750 должна быть ниже твоего уровня.',source:`export default class ProjectPlayer extends Script {
  start() {
    this.body = this.getComponent("Rigidbody2D");
    this.home = {x: this.transform.x, y: this.transform.y};
    this.cooldown = 0;
    Scene.lives = 3;
    Scene.message = "A/D — движение, пробел — прыжок. Собери награды и найди выход.";
  }
  update(dt) {
    this.cooldown = Math.max(0, this.cooldown - dt);
    if (!this.body) return;
    this.body.velocity.x = Input.getAxis("Horizontal") * 230;
    if (Input.getKeyDown("Space") && this.body.isGrounded)
      this.body.velocity.y = -480;
    if (this.transform.y > 750) this.hurt();
  }
  hurt() {
    if (this.cooldown > 0) return;
    this.cooldown = 1;
    Scene.lives = Math.max(0, Scene.lives - 1);
    if (Scene.lives === 0) { Scene.lose("Попытки закончились"); return; }
    this.transform.x = this.home.x;
    this.transform.y = this.home.y;
    if (this.body) { this.body.velocity.x = 0; this.body.velocity.y = 0; }
    Scene.message = "Осталось попыток: " + Scene.lives;
  }
  onTriggerEnter(other) {
    if (other.tag === "Hazard") this.hurt();
    if (other.tag === "Checkpoint") {
      this.home = {x: other.transform.x, y: other.transform.y - 30};
      Scene.message = "Контрольная точка сохранена";
    }
    if (other.tag === "Finish") {
      if (Scene.findByTag("Coin").length === 0) Scene.win("Игра пройдена!");
      else Scene.message = "Сначала собери все награды";
    }
  }
}`,note:'Поставь контрольную точку над безопасной опорой. Победа проверяет оставшиеся Coin, а не фиксированное число очков. Здесь нет кода сбора: его выполняет награда.'},
 {id:'pickup',title:'Награда: один сбор, очки, звук и частицы',setup:'Прикрепи к каждой награде с тегом Coin и Collider «Триггер». Игрок должен иметь тег Player. Убери параллельный подсчёт этой награды из скрипта игрока.',source:`export default class Pickup extends Script {
  start() { this.collected = false; }
  onTriggerEnter(other) {
    if (other.tag !== "Player" || this.collected) return;
    this.collected = true;
    Scene.score += 1;
    Effects.burst(this.transform.x, this.transform.y, "#c5ed8a", 12);
    Audio.tone(660, 0.12, 0.08);
    this.destroy();
  }
}`,note:'Флаг collected защищает от повторного начисления. Изображение награды и её роль Coin — разные настройки.'},
 {id:'patrol',title:'Патруль между двумя границами',setup:'Прикрепи к опасности без Rigidbody2D. Добавь Collider «Триггер» и тег Hazard, если она должна отнимать жизнь через ProjectPlayer.',source:`export default class Patrol extends Script {
  start() {
    this.left = this.transform.x - 80;
    this.right = this.transform.x + 80;
    this.direction = 1;
  }
  update(dt) {
    this.transform.x += 80 * this.direction * dt;
    if (this.transform.x >= this.right) {
      this.transform.x = this.right; this.direction = -1;
    }
    if (this.transform.x <= this.left) {
      this.transform.x = this.left; this.direction = 1;
    }
  }
}`,note:'Это визуально движущийся триггер, а не физическая платформа, которая переносит стоящего на ней игрока.'},
 {id:'timer',title:'Ограничение времени',setup:'Создай отдельный объект «Таймер» без физики. Этот скрипт использует Scene.message каждый шаг: не оставляй другой постоянный вывод в это же поле.',source:`export default class Timer extends Script {
  start() { this.remaining = 60; }
  update(dt) {
    this.remaining = Math.max(0, this.remaining - dt);
    Scene.message = "Осталось: " + Math.ceil(this.remaining) + " с";
    if (this.remaining <= 0) Scene.lose("Время вышло");
  }
}`,note:'Пауза замораживает игровое время. Для нового лимита меняй 60 в start.'},
 {id:'animation',title:'Ожидание и ходьба по направлению',setup:'Добавь эти действия в единственный update игрока. Полный пример ниже можно прикрепить к отдельному тестовому объекту со скелетом и клипами idle / walk; он переключает рисунок, но не двигает Rigidbody.',source:`export default class AnimationSwitch extends Script {
  start() { this.animator = this.getComponent("Animator"); }
  update(dt) {
    if (!this.animator) return;
    this.animator.play(Input.getAxis("Horizontal") === 0 ? "idle" : "walk");
  }
}`,note:'Не добавляй true в play каждый кадр: это будет постоянно сбрасывать движение. Кости анимируют сегменты; рисованный PNG ими не деформируется.'},
 {id:'effect',title:'Эффект действия по клавише E',setup:'Прикрепи к тестовому объекту в кадре. Затем перенеси вызовы в успешное событие своей игры, например после проверки защиты от урона.',source:`export default class Feedback extends Script {
  update(dt) {
    if (!Input.getKeyDown("KeyE")) return;
    Effects.burst(this.transform.x, this.transform.y, "#f6a664", 12);
    Effects.shake(3, 0.15);
    Audio.tone(220, 0.1, 0.06);
  }
}`,note:'Эффекты дополняют правила. Очки и жизни меняются отдельно; отключение эффектов не должно мешать прохождению.'}
];
export const troubleshooting=[
 ['Не работает код','Проверь консоль, привязку ресурса к Script и флажок «Включён». Изменения кода применяются при новом запуске.'],
 ['Персонаж проваливается','Проверь Rigidbody2D и Collider игрока, Collider земли и отсутствие «Триггер» у пола. Не делай тонкие препятствия при очень большой скорости.'],
 ['Предмет не собирается','Сравни теги посимвольно: Player и player различаются. У награды нужен Collider с «Триггер» и привязанный скрипт.'],
 ['Очки начисляются дважды','Найди оба места со Scene.score. Оставь подсчёт либо на игроке, либо на награде.'],
 ['Новый спрайт не виден','Проверь SpriteRenderer, видимость и ресурс изображения. Если есть Animator, отключи «Показывать кости» для статичной картинки.'],
 ['Рисунок изменился, а столкновение нет','Это нормально: Collider настраивается отдельно от изображения. Включи его отображение и подбери размер.'],
 ['Звук молчит','Нажми «Играть», проверь кнопку звука. Не делай звук единственным признаком награды или опасности.'],
 ['HTML остался старым','После правок заново нажми «Экспорт игры». JSON предназначен для редактора, HTML — для запуска.'],
 ['Часть кода исчезла после объединения','В классе оставь один start, один update и один обработчик каждого события. Два метода с одинаковым именем не объединяются автоматически.'],
 ['На сайте видна прошлая версия','Проверь номер версии внизу и дождись публикации GitHub Pages. Сохрани JSON перед очисткой данных браузера.']
];
const guideEsc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function referenceMarkup(kind='guide',highlight=guideEsc){
 if(kind==='cheatsheet')return `<div class="reference-article"><p>Полные классы для копирования. Сначала прочитай, к какому объекту прикреплять скрипт. Совмещая примеры, объединяй действия внутри одного метода.</p><input id="recipe-search" class="reference-search" placeholder="Найти: жизни, награда, таймер…" aria-label="Поиск в шпаргалке">${scriptRecipes.map(r=>`<section data-recipe="${r.id}" data-search="${guideEsc(r.title+' '+r.setup)}"><div class="recipe-heading"><h3>${guideEsc(r.title)}</h3><button class="secondary-button" data-copy-recipe="${r.id}">Копировать код</button></div><p>${guideEsc(r.setup)}</p><pre><code>${highlight(r.source)}</code></pre><p>${guideEsc(r.note)}</p></section>`).join('')}<h3>Если что-то не работает</h3>${troubleshooting.map(([title,text])=>`<details><summary>${guideEsc(title)}</summary><p>${guideEsc(text)}</p></details>`).join('')}</div>`;
 return `<div class="reference-article"><p>${guideEsc(projectGuide.intro)}</p>${projectGuide.sections.map(s=>`<section><h3>${guideEsc(s.title)}</h3><ol>${s.items.map(i=>`<li>${guideEsc(i)}</li>`).join('')}</ol></section>`).join('')}<h3>Критерии результата · 20 баллов</h3><table class="project-rubric"><thead><tr><th>Что оцениваем</th><th>Баллы</th></tr></thead><tbody>${projectGuide.rubric.map(([title,points])=>`<tr><td>${guideEsc(title)}</td><td>${points}</td></tr>`).join('')}</tbody></table><p>Минимум для сдачи: проходимая игра с целью, победой и проигрышем, собственными рисунками, проверенным JSON и HTML. Критические ошибки сначала исправляем, затем оцениваем оформление.</p></div>`;
}
export function referencesMarkdown(){return `## Методичка самостоятельного проекта\n\n${projectGuide.intro}\n\n`+projectGuide.sections.map(s=>`### ${s.title}\n\n${s.items.map(i=>'- '+i).join('\n')}`).join('\n\n')+'\n\n### Критерии · 20 баллов\n\n'+projectGuide.rubric.map(([title,points])=>`- ${title}: ${points}`).join('\n')+'\n\n## Шпаргалка скриптов\n\n'+scriptRecipes.map(r=>`### ${r.title}\n\n${r.setup}\n\n\`\`\`javascript\n${r.source}\n\`\`\`\n\n${r.note}`).join('\n\n')+'\n\n## Подсказки\n\n'+troubleshooting.map(([title,text])=>`### ${title}\n\n${text}`).join('\n\n');}
export function referenceHTML(){return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NIS-GameCenter · Методичка и шпаргалка</title><style>body{font:16px/1.8 system-ui;max-width:960px;margin:30px auto;padding:0 22px;color:#243b2d}h1,h2,h3{line-height:1.4}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#edf3e7;padding:18px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #c7d7b9;padding:8px;text-align:left}button,input{display:none}@media print{pre{font-size:9pt}h2,h3{break-after:avoid}}</style><h1>Методичка проекта</h1>${referenceMarkup('guide')}<h1>Шпаргалка скриптов</h1>${referenceMarkup('cheatsheet')}</html>`;}
