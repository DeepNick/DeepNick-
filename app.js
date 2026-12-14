const defaultCompetitions=[{id:'c1',platform:'牛客',title:'牛客周赛 Round 156 题解',date:'2024.08.18',desc:'字符串、枚举与数据结构综合练习。',problems:[{letter:'A',title:'小红找数字',knowledge:'字符串、模拟',body:'逐字符扫描字符串，第一个数字字符就是答案；若不存在则输出 -1。时间复杂度 O(n)。',code:'for (char c : s) if (isdigit(c)) return cout << c;'},{letter:'B',title:'小红的回文串',knowledge:'字符串、枚举、回文判断',body:'枚举删除的字符，构造新串并判断它是否为回文串。时间复杂度 O(26n)。',code:'for (char c = \'a\'; c <= \'z\'; ++c) check(c);'},{letter:'C',title:'区间 Mex',knowledge:'前缀、线段树',body:'维护每个数字最近出现的位置，将区间 Mex 转成前缀最小值查询。',code:'root[i] = update(root[i - 1], last[a[i]]);'},{letter:'D',title:'树上统计',knowledge:'树形 DP',body:'先处理重儿子，再合并轻儿子，避免重复统计。',code:'dfs(u, heavy); merge(light);'}]},{id:'c2',platform:'AtCoder',title:'AtCoder ABC 363 题解',date:'2024.08.12',desc:'递归拆解与因子枚举的数学练习。',problems:[{letter:'A',title:'Piling Up',knowledge:'模拟、数学',body:'直接按题意维护当前高度，注意边界条件。',code:'ans = max(ans, current);'},{letter:'B',title:'Japanese Cursed Doll',knowledge:'排序、贪心',body:'排序后从最小代价开始选择。',code:'sort(a.begin(), a.end());'},{letter:'F',title:'Palindromic Expression',knowledge:'递归、因子枚举',body:'枚举较小因子并检查商是否为回文数。',code:'dfs(x){ for(auto d: divisors(x)) check(x/d); }'}]}];
const defaultNotes=[['算法','为什么我开始在题解里写“失败尝试”','因为绕过的坑，往往比最终的模板更值得记住。','08 / 14'],['工程','给个人博客加一个搜索，要考虑什么？','索引、模糊匹配、空状态，以及最重要的：让它快得像没发生过。','08 / 03'],['算法','刷题状态不好时，我会做的三件小事','重读一道 AC 过的题、整理一个错题、然后关掉计时器。','07 / 20']].map(([tag,title,text,date])=>({tag,title,text,date}));
const defaults={competitions:defaultCompetitions,notes:defaultNotes,profile:{name:'DeepNick',handle:'算法竞赛 · C++ · 持续学习',bio:'把问题想深，把解法写清。|记录竞赛，也记录思考。',email:'deepnick@proton.me',avatar:'',cover:''},categories:[['全部文章',''],['题解 / Solution',''],['算法笔记',''],['工程记录','']],platforms:[['牛客','nowcoder'],['AtCoder','atcoder'],['Codeforces','codeforces']],welcome:{title:'算法竞赛手记',body:'记录牛客、AtCoder 和 Codeforces 的比赛题解与学习笔记。'},timeline:[],about:{title:'保持好奇，保持笨拙。',body:'写题解不是为了证明做过，而是为了让未来的自己少走一点弯路。',email:'deepnick@proton.me'},footer:{copy:'© 2024 DeepNick · Built with curiosity.'}};
let raw = draftStore.initial;
if(raw&&!raw.competitions&&Array.isArray(raw.solutions)){raw={...raw,competitions:raw.solutions.map((x,i)=>({id:'legacy'+i,platform:x.platform||'牛客',title:x.title||'未命名比赛',date:(x.meta||'').split(' · ')[0]||'2024.08.18',desc:x.desc||'',problems:[{letter:'A',title:x.title||'题目 A',knowledge:'待补充',body:x.body||'',code:x.code||''}]}))}}const data={...defaults,...(raw||{}),profile:{...defaults.profile,...(raw?.profile||{})}};
let currentPlatform = 'all';
let editorType = 'profile';
const $ = selector => document.querySelector(selector);
function saveData(next = data) { return draftStore.save(next); }
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function pclass(p){return({牛客:'nowcoder',AtCoder:'atcoder',Codeforces:'codeforces'}[p]||'nowcoder')}function allProblems(){return data.competitions.flatMap(c=>c.problems||[])}
function solutionHash(competition, problem) {
  return `#solution/${encodeURIComponent(competition.id)}/${encodeURIComponent(problem?.letter || '')}`;
}

const topicAliases = new Map([['DP', ['动态规划']], ['CF', ['Codeforces']], ['哈希表', ['哈希', '散列表']]]);
const pageSize = 6;
let currentTopic = '', currentPage = 1;

function problemTopics(competition, problem) {
  const topics = String(problem?.knowledge || '').split(/[、,，;；|/]+/).map(tag => tag.trim()).filter(Boolean);
  const platform = competition.platform === 'Codeforces' ? 'CF' : competition.platform;
  if (platform) topics.push(platform);
  if (/\bCCPC\b/i.test(competition.title)) topics.push('CCPC');
  return [...new Set(topics)];
}

function renderTopicFilters() {
  const topics = [...new Set(data.competitions.flatMap(competition =>
    competition.problems.flatMap(problem => problemTopics(competition, problem))))];
  const host = $('#topicFilters');
  $('#resetTopic').disabled = !currentTopic;
  $('#activeTopic').hidden = !currentTopic;
  $('#activeTopicLabel').textContent = currentTopic;
  host.replaceChildren(...topics.map(topic => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'topic-pill';
    button.textContent = topic;
    button.setAttribute('aria-pressed', String(currentTopic === topic));
    button.onclick = () => {
      activateTopic(topic);
      $('#solutions').scrollIntoView();
      [...host.children].find(item => item.textContent === topic)?.focus({ preventScroll: true });
    };
    return button;
  }));
}

function activateTopic(topic) {
  setTopic(currentTopic === topic ? '' : topic);
}

function setTopic(topic) {
  currentTopic = topic;
  currentPage = 1;
  renderTopicFilters();
  renderSolutions();
}

function matchesTopic(topics) {
  if (!currentTopic) return true;
  const names = [currentTopic, ...(topicAliases.get(currentTopic) || [])].map(name => name.toLowerCase());
  return topics.some(topic => names.some(name => topic.toLowerCase().includes(name)));
}

function setPlatform(platform) {
  currentPlatform = platform;
  currentPage = 1;
  for (const button of document.querySelectorAll('.platform-filter')) {
    const active = button.dataset.platform === platform;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  }
  renderSolutions();
}

function renderSolutions() {
  const box = $('#solutionList');
  const terms = $('#navSearch').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const entries = [];
  for (const competition of data.competitions) {
    if (currentPlatform !== 'all' && competition.platform !== currentPlatform) continue;
    const summary = [competition.title, competition.desc, competition.platform].join(' ');
    const matched = [];
    const matchedTopics = new Set();
    let hasMatch = false;
    const problems = competition.problems.length ? competition.problems : [null];
    for (const problem of problems) {
      const topics = problemTopics(competition, problem);
      const text = [summary, problem?.title, problem?.body, ...topics].join(' ').toLowerCase();
      if (!matchesTopic(topics) || !terms.every(term => text.includes(term))) continue;
      hasMatch = true;
      if (problem) matched.push(problem);
      for (const topic of topics) matchedTopics.add(topic);
    }
    if (hasMatch) entries.push({ competition, matched, topics: [...matchedTopics] });
  }
  const pageCount = Math.max(1, Math.ceil(entries.length / pageSize));
  currentPage = Math.min(currentPage, pageCount);
  const visible = entries.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  $('#solutionPager').hidden = pageCount <= 1;
  $('#pageNumber').textContent = `${currentPage} / ${pageCount}`;
  $('#prevPage').disabled = currentPage <= 1;
  $('#nextPage').disabled = currentPage >= pageCount;
  $('#resultCount').textContent = `共 ${entries.length} 场`;
  box.innerHTML = visible.map(({ competition, matched, topics }, index) => {
    const total = competition.problems.length;
    const count = matched.length === total ? `${total} 道题解` : `匹配 ${matched.length} / ${total} 题`;
    const tags = topics.filter(t => t !== competition.platform && !(competition.platform === 'Codeforces' && t === 'CF'));
    return `<article class="solution-item competition-card" role="listitem">
      <div class="competition-summary">
        <div class="competition-cover"><img src="${esc(competition.image || 'seaside.webp')}" alt="" loading="lazy" /></div>
        <div class="competition-copy">
          <div class="competition-kicker">
            <span class="platform-name ${pclass(competition.platform)}">${esc(competition.platform)}</span>
            <time><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>${esc(competition.date)}</time>
            <div class="solution-actions"><button type="button" class="mini-edit" title="编辑比赛" aria-label="编辑比赛">✎</button><button type="button" class="mini-delete" title="删除比赛" aria-label="删除比赛">×</button></div>
          </div>
          <h3><a class="solution-link" href="${esc(solutionHash(competition, matched[0]))}">${esc(competition.title)}</a></h3>
          ${competition.desc ? `<p>${esc(competition.desc)}</p>` : ''}
          <div class="contest-info">
            <div class="tag-list">${tags.slice(0,3).map(topic => `<button class="topic-pill" type="button" data-topic="${esc(topic)}" aria-pressed="${currentTopic === topic}">${esc(topic)}</button>`).join('')}
              ${tags.length > 3 ? `<span title="${esc(tags.slice(3).join('、'))}">+${tags.length - 3}</span>` : ''}
            </div>
            ${matched.length ? `<button type="button" class="problem-toggle" aria-expanded="false" aria-controls="problems-${index}">${count}<i aria-hidden="true"></i></button>` : ''}
          </div>
        </div>
      </div>
      <div id="problems-${index}" class="competition-problems" hidden></div>
    </article>`;
  }).join('') || '<div class="empty-state">没有找到匹配的题解。<button type="button" id="clearSolutionFilters">清除筛选</button></div>';
  box.querySelectorAll('.solution-item').forEach((card, index) => {
    const { competition, matched } = visible[index];
    const link = card.querySelector('.solution-link');
    const toggle = card.querySelector('.problem-toggle');
    const list = card.querySelector('.competition-problems');
    function showProblems(expand) {
      if (expand) {
        const previous = box.querySelector('.problem-toggle[aria-expanded="true"]');
        if (previous) {
          previous.setAttribute('aria-expanded', 'false');
          document.getElementById(previous.getAttribute('aria-controls')).hidden = true;
        }
        if (!list.childElementCount) list.innerHTML = matched.map(problem =>
          `<a class="problem-row" href="${esc(solutionHash(competition, problem))}"><strong>${esc(problem.letter)}</strong><span>${esc(problem.title)}</span><small>${esc(problem.knowledge)}</small></a>`).join('');
      }
      list.hidden = !expand;
      toggle.setAttribute('aria-expanded', String(expand));
    }
    if (toggle && index === 0) showProblems(true);
    if (toggle) toggle.onclick = () => {
      showProblems(list.hidden);
      if (!list.hidden && card.getBoundingClientRect().top < 100) card.scrollIntoView({block: 'start'});
    };
    card.onclick = event => {
      if (event.target.closest('button') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openSolutionLink(event.target.closest('a') || link);
    };
    for (const button of card.querySelectorAll('[data-topic]')) {
      button.onclick = () => {
        activateTopic(button.dataset.topic);
        $(currentTopic ? '#activeTopic' : '#navSearch').focus({ preventScroll: true });
        $('#solutions').scrollIntoView();
      };
    }
    card.querySelector('.mini-edit').onclick = () => openCompetitionEditor(competition);
    card.querySelector('.mini-delete').onclick = () => {
      if (!confirm('确定删除整场比赛题解吗？')) return;
      const competitions = data.competitions.filter(item => item !== competition);
      if (!saveData({ ...data, competitions })) return;
      data.competitions = competitions;
      renderAll();
    };
  });
  const clear = $('#clearSolutionFilters');
  if (clear) clear.onclick = resetSolutionFilters;

}

function resetSolutionFilters() {
  currentTopic = '';
  $('#navSearch').value = '';
  renderTopicFilters();
  setPlatform('all');
}

$('#resetTopic').onclick = () => {
  setTopic('');
  $('#topicFilters button')?.focus({ preventScroll: true });
};
$('#activeTopic').onclick = () => {
  setTopic('');
  $('#navSearch').focus({ preventScroll: true });
};
const highlightSets={keyword:new Set('alignas alignof and and_eq asm atomic_cancel atomic_commit atomic_noexcept auto bitand bitor break case catch class compl concept const consteval constexpr constinit const_cast continue co_await co_return co_yield decltype default delete do dynamic_cast else enum explicit export extern false for friend goto if inline mutable namespace new noexcept not not_eq nullptr operator or or_eq private protected public reflexpr register reinterpret_cast requires return signed sizeof static static_assert static_cast struct switch synchronized template this thread_local throw true try typedef typeid typename union unsigned using virtual volatile wchar_t while xor xor_eq include define'.split(' ')),type:new Set('bool char char8_t char16_t char32_t double float int long short void wchar_t size_t string vector map set unordered_map unordered_set pair tuple array deque list queue stack priority_queue auto uint8_t uint16_t uint32_t uint64_t int8_t int16_t int32_t int64_t'.split(' '))};
function highlightCode(source){const text=String(source||'');const re=/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|[A-Za-z_]\w*)/g;let out='',last=0,m;while((m=re.exec(text))){out+=esc(text.slice(last,m.index));const token=m[0];let cls='';if(token.startsWith('//')||token.startsWith('/*'))cls='tok-comment';else if(token[0]==='"'||token[0]==="'")cls='tok-string';else if(/^\d/.test(token))cls='tok-number';else if(highlightSets.keyword.has(token))cls='tok-keyword';else if(highlightSets.type.has(token))cls='tok-type';else if(/^\s*\(/.test(text.slice(re.lastIndex)))cls='tok-function';out+=cls?`<span class="${cls}">${esc(token)}</span>`:esc(token);last=re.lastIndex}return out+esc(text.slice(last))}
function renderCode(source){const lines=String(source||'').split('\n');return lines.map((line,i)=>`<span class="code-line"><span class="line-no">${String(i+1).padStart(3,' ')}</span><span class="line-text">${highlightCode(line)||' '}</span></span>`).join('')}
let readerTrigger = null;
function openSolutionLink(link) {
  readerTrigger = link;
  history.pushState({ deepnickReader: true }, '', link.hash);
  syncReader();
}

const homeTitle = document.title;
let currentContest;
let currentIndex = -1;

function hideReader() {
  const page = $('#contestPage');
  if (page.hidden) return;
  page.hidden = true;
  document.body.classList.remove('reading-contest');
  document.title = homeTitle;
  currentContest = null;
  readerTrigger?.focus({ preventScroll: true });
  readerTrigger = null;
  const target = ['#solutions', '#notes', '#about', '#home'].includes(location.hash)
    ? $(location.hash) : null;
  if (target) target.scrollIntoView({ behavior: 'instant' });
}

function renderContest(competition) {
  currentContest = competition;
  currentIndex = -1;
  const { problems, platform, date, title, desc } = competition;
  document.title = `${title} 题解 · ${data.profile.name}`;
  $('#contestTitle').textContent = '题解 | ' + title;
  $('#contestMeta').textContent = [date, platform, problems.length + ' 道题解'].filter(Boolean).join('  ·  ');
  $('#contestSummary').textContent = desc || '';
  const nav = $('#problemNav');
  const content = $('#contestProblems');
  nav.replaceChildren();
  content.replaceChildren();
  if (!problems.length) content.textContent = '本场比赛还没有题解。';
  problems.forEach((item, index) => {
    const link = document.createElement('a');
    link.href = solutionHash(competition, item);
    link.innerHTML = `<b>${esc(item.letter)}</b><span>${esc(item.title)}</span>`;
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      jumpToProblem(index);
    };
    nav.append(link);
    const section = document.createElement('section');
    section.className = 'contest-problem';
    section.innerHTML = `<h2 tabindex="-1"><span>${esc(item.letter)}</span> ${esc(item.title)}</h2>
      <div class="contest-topics">${item.knowledge ? '<strong>知识点</strong>' + esc(item.knowledge) : ''}</div>
      <div class="contest-text"></div>`;
    section.querySelector('.contest-text').textContent = item.body || '这道题暂时还没有填写题解正文。';
    if (item.url) {
      try {
        const url = new URL(item.url);
        if (['http:', 'https:'].includes(url.protocol)) {
          const source = document.createElement('a');
          source.href = url.href;
          source.target = '_blank';
          source.rel = 'noopener';
          source.textContent = '查看原题 ↗';
          section.querySelector('.contest-topics').append(source);
        }
      } catch {}
    }
    if (item.code?.trim()) {
      const block = document.createElement('div');
      block.className = 'contest-code preview-window';
      block.innerHTML = `<div class="contest-toolbar"><span>C++</span>
        <button type="button" class="copy-solution">复制代码</button></div>
        <pre class="code-view" tabindex="0" aria-label="${esc(item.letter)} 题代码">${renderCode(item.code)}</pre>`;
      block.querySelector('button').sourceCode = item.code;
      section.append(block);
    }
    content.append(section);
  });
}

function markProblem(index) {
  if (currentIndex === index) return;
  const links = $('#problemNav').children;
  links[currentIndex]?.removeAttribute('aria-current');
  currentIndex = index;
  const link = links[index];
  if (!link) return;
  link.setAttribute('aria-current', 'location');
  const nav = $('#problemNav');
  if (matchMedia('(max-width: 800px)').matches) {
    nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
  } else {
    nav.scrollTop = link.offsetTop - (nav.clientHeight - link.offsetHeight) / 2;
  }
  if (location.hash !== link.hash) history.replaceState(history.state, '', link.hash);
}

function jumpToProblem(index) {
  const section = $('#contestProblems').children[index];
  if (!section) return;
  section.scrollIntoView({ behavior: 'instant' });
  section.querySelector('h2').focus({ preventScroll: true });
  markProblem(index);
}

window.addEventListener('scroll', () => {
  if (!currentContest || !location.hash.startsWith('#solution/')) return;
  const sections = [...$('#contestProblems').children];
  const threshold = parseFloat(getComputedStyle($('#contestPage')).getPropertyValue('--jump-space')) + 5;
  const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
  markProblem(atEnd ? sections.length - 1 : Math.max(0, index));
}, { passive: true });

function syncReader() {
  const match = /^#solution\/([^/]+)\/([^/]*)$/.exec(location.hash);
  if (!match) return hideReader();
  let id, letter;
  try { [id, letter] = match.slice(1).map(decodeURIComponent); } catch { return hideReader(); }
  const competition = data.competitions.find(item => String(item.id) === id);
  if (!competition) return hideReader();
  const opening = currentContest !== competition;
  if (opening) renderContest(competition);
  $('#contestPage').hidden = false;
  document.body.classList.add('reading-contest');
  const index = Math.max(0, competition.problems.findIndex(p => p.letter === letter));
  if (!opening && index === currentIndex) return;
  if (index || !opening) jumpToProblem(index);
  else {
    window.scrollTo({ top: 0, behavior: 'instant' });
    $('#contestTitle').focus({ preventScroll: true });
    markProblem(0);
  }
}

window.addEventListener('hashchange', syncReader);
window.addEventListener('popstate', syncReader);
function renderNotes(filter='all'){const g=$('#notesGrid');if(!g)return;g.innerHTML=data.notes.map((n,i)=>({n,i})).filter(({n})=>filter==='all'||n.tag===filter).map(({n,i})=>`<article class="note-card reveal visible"><span class="note-tag">${esc(n.tag)}</span><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p><div class="note-bottom"><span>DeepNick · ${esc(n.date)}</span><button class="mini-edit" data-note="${i}">✎</button></div></article>`).join('')||'<p class="empty-state">这个分类暂时没有学习笔记。</p>';g.querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>openAdmin('notes',+b.dataset.note))}
function renderCategories() {
  const box = $('#sidebarCategories');
  const categories = [
    ['all', '#solutions', data.competitions.length + data.notes.length],
    ['solution', '#solutions', allProblems().length],
    ['算法', '#notes', data.notes.filter(note => note.tag === '算法').length],
    ['工程', '#notes', data.notes.filter(note => note.tag === '工程').length],
  ];
  box.innerHTML = '<h3>分类 <button class="section-edit" data-type="categories">编辑</button></h3>'
    + categories.map(([id, href, count], index) => `<a href="${href}" data-cat="${id}"><span>${esc(data.categories?.[index]?.[0] || defaults.categories[index][0])}</span><b>${count}</b></a>`).join('');
  box.querySelectorAll('[data-cat]').forEach(link => link.addEventListener('click', () => {
    const category = link.dataset.cat;
    if (link.hash === '#notes') {
      document.querySelectorAll('.filter').forEach(button => button.classList.toggle('active', button.dataset.filter === category));
      renderNotes(category);
    } else {
      resetSolutionFilters();
    }
  }));
}
function renderPlatforms() {
  const box = $('#sidebarPlatforms');
  const platforms = [...new Set([...data.platforms.map(entry => entry[0]),
    ...data.competitions.map(competition => competition.platform)])];
  box.innerHTML = '<h3>竞赛平台 <button class="section-edit" data-type="platforms">编辑</button></h3>'
    + data.platforms.map(([name, color]) => `<a href="#solutions" data-platform="${esc(name)}"><span><i class="platform-dot ${esc(color)}"></i>${esc(name)}</span></a>`).join('');
  box.querySelectorAll('[data-platform]').forEach(link => link.onclick = () => setPlatform(link.dataset.platform));
  $('.platform-filters').replaceChildren(...[['all', '全部'], ...platforms.map(name => [name, name])].map(([id, label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'platform-filter';
    button.textContent = label;
    button.dataset.platform = id;
    button.classList.toggle('active', currentPlatform === id);
    button.setAttribute('aria-pressed', String(currentPlatform === id));
    button.onclick = () => setPlatform(id);
    return button;
  }));
}
function renderTimeline() {
  const box = $('.timeline');
  const rows = data.competitions.map(c => [c.date, c.title, `${c.platform} · ${c.problems.length} 道题解`, solutionHash(c,c.problems[0])]);
  rows.push(...(data.timeline || []).map(row => row.slice(0,3)));
  const edit = document.createElement('button');
  edit.className = 'section-edit timeline-edit';
  edit.dataset.type = 'timeline';
  edit.textContent = '编辑时间线';
  function show(expanded) {
    const visible = expanded ? rows : rows.slice(0,3);
    box.innerHTML = visible.map(([date,title,info,hash]) =>
      `<div><time>${esc(date)}</time><span class="timeline-line"></span><p><strong>${hash ? `<a href="${esc(hash)}">${esc(title)}</a>` : esc(title)}</strong><br>${esc(info)}</p></div>`
    ).join('') || '暂无记录';
    box.append(edit);
    if (rows.length > 3) {
      const button = document.createElement('button');
      button.className = 'timeline-toggle';
      button.textContent = expanded ? '收起时间线' : `查看全部 ${rows.length} 条记录`;
      button.onclick = () => { show(!expanded); if (expanded) $('#timeline').scrollIntoView(); };
      box.append(button);
    }
  }
  show(false);
}
function applyProfile() {
  const p = data.profile;
  $('.profile-card h2').textContent = p.name;
  $('.navbar-brand span:last-child').textContent = p.name;
  $('.handle').textContent = p.handle;
  $('.profile-bio').innerHTML = p.bio.split('|').map(esc).join('<br>');
  $('.profile-mail').href = 'mailto:' + p.email;
  const stats = [allProblems().length, data.competitions.length, data.platforms.length];
  document.querySelectorAll('.profile-stats strong').forEach((el, i) => el.textContent = stats[i]);
  for (const avatar of document.querySelectorAll('.avatar, .about-avatar')) {
    avatar.style.backgroundImage = p.avatar ? `url("${p.avatar}")` : '';
    avatar.classList.toggle('custom-avatar', Boolean(p.avatar));
  }
  $('.profile-cover').style.backgroundImage = p.cover ? `url("${p.cover}")` : '';
}

function addButtons(){[['.profile-card','profile','编辑资料'],['.welcome-card','welcome','编辑欢迎语'],['#notes','notes','编辑笔记'],['#about','about','编辑关于我'],['.site-footer','footer','编辑页脚']].forEach(([s,t,l])=>{const e=$(s);if(e&&!e.querySelector('.section-edit')){const b=document.createElement('button');b.className='section-edit';b.dataset.type=t;b.textContent=l;e.style.position='relative';e.appendChild(b)}});document.querySelectorAll('.section-edit').forEach(b=>b.onclick=()=>openAdmin(b.dataset.type))}
function renderAll(){renderSolutions();renderNotes();renderCategories();renderPlatforms();renderTopicFilters();renderTimeline();applyProfile();$('.welcome-card h1').textContent=data.welcome.title;$('.welcome-card p').textContent=data.welcome.body;$('.about-card h2').textContent=data.about.title;$('.about-card p').textContent=data.about.body;$('.about-card .pink-btn').href='mailto:'+data.about.email;$('.site-footer span').textContent=data.footer.copy;addButtons()}
function openAdmin(type,index=null){editorType=type;$('#adminHeading').textContent={profile:'编辑个人资料',categories:'编辑分类',platforms:'编辑平台',notes:'编辑短笔记',timeline:'编辑时间线',welcome:'编辑欢迎语',about:'编辑关于我',footer:'编辑页脚'}[type]||'编辑内容';let f='';if(type==='profile'){const p=data.profile;f=`<label>昵称<input id="a1" value="${esc(p.name)}"></label><label>签名<input id="a2" value="${esc(p.handle)}"></label><label>简介（两行用 | 分隔）<textarea id="a3">${esc(p.bio)}</textarea></label><label>邮箱<input id="a4" value="${esc(p.email)}"></label><div class="image-actions"><button type="button" class="ghost-btn" data-upload="avatar">上传头像</button><button type="button" class="ghost-btn" data-upload="cover">上传背景图</button></div>`}else if(type==='categories')f=`<p class="editor-hint">修改侧栏显示名称。分类数量按内容自动更新。</p><div id="adminRows">${defaults.categories.map(([label],i)=>`<label>${esc(label)}<input data-name value="${esc(data.categories?.[i]?.[0] || label)}" required></label>`).join('')}</div>`;else if(type==='platforms')f=`<div id="adminRows">${data.platforms.map(x=>`<div class="admin-row"><input data-name value="${esc(x[0])}" placeholder="平台名称"><select data-class><option value="nowcoder">蓝色</option><option value="atcoder">红色</option><option value="codeforces">紫色</option></select><button type="button" class="icon-delete" data-remove>×</button></div>`).join('')}</div><button type="button" class="ghost-btn add-row" data-add="platform">＋ 添加平台</button>`;else if(type==='notes'){f=`<div id="adminRows">${data.notes.map((n,i)=>`<div class="admin-note-row" data-index="${i}"><div class="form-grid"><input data-tag value="${esc(n.tag)}" placeholder="标签"><input data-date value="${esc(n.date)}" placeholder="日期"></div><input data-title value="${esc(n.title)}" placeholder="标题"><textarea data-text rows="2" placeholder="摘要">${esc(n.text)}</textarea><button type="button" class="icon-delete" data-remove>删除这条笔记</button></div>`).join('')}</div><button type="button" class="ghost-btn add-row" data-add="note">＋ 添加笔记</button>`}else if(type==='timeline'){f=`<p class="editor-hint">当前没有预置事件；只保留你自己添加的记录。</p><div id="adminRows">${(data.timeline||[]).map((n,i)=>`<div class="admin-note-row"><div class="form-grid"><input data-date value="${esc(n[0])}" placeholder="日期"><input data-title value="${esc(n[1])}" placeholder="事件标题"></div><textarea data-text rows="2" placeholder="事件描述">${esc(n[2])}</textarea><button type="button" class="icon-delete" data-remove>删除这条事件</button></div>`).join('')}</div><button type="button" class="ghost-btn add-row" data-add="timeline">＋ 添加事件</button>`}else if(type==='welcome')f=`<label>标题<input id="a1" value="${esc(data.welcome.title)}"></label><label>正文<textarea id="a2">${esc(data.welcome.body)}</textarea></label>`;else if(type==='about')f=`<label>标题<input id="a1" value="${esc(data.about.title)}"></label><label>正文<textarea id="a2">${esc(data.about.body)}</textarea></label><label>邮箱<input id="a3" value="${esc(data.about.email)}"></label>`;else if(type==='footer')f=`<label>页脚文字<input id="a1" value="${esc(data.footer.copy)}"></label>`;$('#adminFields').innerHTML=f;$('#adminModal').classList.add('open');$('#adminModal').setAttribute('aria-hidden','false');if(type==='notes'&&index!==null)$('#adminRows [data-index="'+index+'"] [data-title]')?.focus();document.querySelectorAll('[data-upload]').forEach(b=>b.onclick=()=>{window.uploadTarget=b.dataset.upload;$('#imageUpload').click()});document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>b.closest('.admin-row,.admin-note-row').remove());document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addAdminRow(b.dataset.add))}
function addAdminRow(type){const r=$('#adminRows');const e=document.createElement('div');e.className=type==='note'||type==='timeline'?'admin-note-row':'admin-row';if(type==='category')e.innerHTML='<input data-name placeholder="分类名称"><span class="auto-count">自动统计</span><button type="button" class="icon-delete" data-remove>×</button>';if(type==='platform')e.innerHTML='<input data-name placeholder="平台名称"><select data-class><option value="nowcoder">蓝色</option><option value="atcoder">红色</option><option value="codeforces">紫色</option></select><button type="button" class="icon-delete" data-remove>×</button>';if(type==='note')e.innerHTML='<div class="form-grid"><input data-tag placeholder="标签"><input data-date placeholder="日期"></div><input data-title placeholder="标题"><textarea data-text rows="2" placeholder="摘要"></textarea><button type="button" class="icon-delete" data-remove>删除这条笔记</button>';if(type==='timeline')e.innerHTML='<div class="form-grid"><input data-date placeholder="日期"><input data-title placeholder="事件标题"></div><textarea data-text rows="2" placeholder="事件描述"></textarea><button type="button" class="icon-delete" data-remove>删除这条事件</button>';e.querySelector('[data-remove]').onclick=()=>e.remove();r.appendChild(e)}
function saveAdmin(e){e.preventDefault();const v=id=>$('#'+id)?.value||'';if(editorType==='profile')data.profile={...data.profile,name:v('a1'),handle:v('a2'),bio:v('a3'),email:v('a4')};else if(editorType==='categories')data.categories=[...document.querySelectorAll('#adminRows [data-name]')].map(x=>[x.value,'']);else if(editorType==='platforms')data.platforms=[...document.querySelectorAll('#adminRows .admin-row')].map(x=>[x.querySelector('[data-name]').value,x.querySelector('[data-class]').value]);else if(editorType==='notes')data.notes=[...document.querySelectorAll('#adminRows .admin-note-row')].map(x=>({tag:x.querySelector('[data-tag]').value,title:x.querySelector('[data-title]').value,text:x.querySelector('[data-text]').value,date:x.querySelector('[data-date]').value}));else if(editorType==='timeline'){data.timeline=[...document.querySelectorAll('#adminRows .admin-note-row')].map(x=>[x.querySelector('[data-date]').value,x.querySelector('[data-title]').value,x.querySelector('[data-text]').value]);data.timelineUserEdited=true}else if(editorType==='welcome')data.welcome={title:v('a1'),body:v('a2')};else if(editorType==='about')data.about={title:v('a1'),body:v('a2'),email:v('a3')};else if(editorType==='footer')data.footer={copy:v('a1')};if(saveData()){closeModals();renderAll()}}
function closeModals() {
  if (!$('#contestPage').hidden) {
    if (history.state?.deepnickReader) history.back();
    else {
      history.replaceState(history.state, '', '#solutions');
      hideReader();
    }
  }
  for (const selector of ['#editorModal', '#adminModal']) {
    $(selector).classList.remove('open');
    $(selector).setAttribute('aria-hidden', 'true');
  }
}

function renderDraftNotice() {
  $('#draftNotice').hidden = !draftStore.isBasedOnOlderVersion();
}

$('#discardDraft').onclick = () => {
  if (confirm('确定清除本地草稿并载入公开版本吗？可以先用「导出 data.js」备份。') && draftStore.discard()) location.reload();
};

$('#adminForm').onsubmit=saveAdmin;$('#newSolutionBtn').onclick=()=>openCompetitionEditor();
$('#navSearch').oninput = () => {
  currentPage = 1;
  renderSolutions();
};
$('#navSearch').onkeydown = event => {
  if (event.key === 'Enter') {
    location.hash = 'solutions';
    $('#navSearch').focus({ preventScroll: true });
  }
};
function changeSolutionPage(offset) {
  currentPage += offset;
  renderSolutions();
  $('#solutions').scrollIntoView({ block: 'start' });
}
$('#prevPage').onclick = () => changeSolutionPage(-1);
$('#nextPage').onclick = () => changeSolutionPage(1);
document.querySelectorAll('.filter').forEach(b=>b.onclick=()=>{document.querySelectorAll('.filter').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderNotes(b.dataset.filter)});$('#returnToList').onclick=closeModals;$('#editorClose').onclick=closeModals;$('#cancelEdit').onclick=closeModals;$('#adminClose').onclick=closeModals;$('#adminCancel').onclick=closeModals;document.querySelectorAll('.modal-backdrop').forEach(b=>b.onclick=closeModals);$('#imageUpload').onchange = event => {
  const file = event.target.files[0];
  const target = window.uploadTarget;
  if (!file || !['avatar', 'cover'].includes(target)) return;
  const reader = new FileReader();
  reader.onload = () => updateProfileImage(target, reader.result);
  reader.readAsDataURL(file);
  event.target.value = '';
};
function updateProfileImage(target, value) {
  const profile = { ...data.profile, [target]: value };
  if (!saveData({ ...data, profile })) return;
  data.profile = profile;
  applyProfile();
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeModals();
});
renderAll();
renderDraftNotice();
syncReader();


