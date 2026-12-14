const competitionLetters = 'ABCDEFGHIJKL'.split('');

function openCompetitionEditor(competition) {
  const modal = $('#editorModal');
  const form = $('#competitionForm');
  const fields = $('#competitionProblems');
  const picker = $('#competitionLetters');
  const platform = $('#competitionPlatform');
  const platforms = [...new Set([...data.platforms.map(entry => entry[0]), competition?.platform].filter(Boolean))];
  platform.replaceChildren(...platforms.map(name => new Option(name, name)));
  platform.value = competition?.platform || platforms[0] || '';
  $('#editorHeading').textContent = competition ? '编辑比赛题解' : '新建比赛题解';
  $('#competitionDate').value = competition?.date || '';
  $('#competitionTitle').value = competition?.title || '';
  $('#competitionSummary').value = competition?.desc || '';

  const drafts = new Map((competition?.problems || []).map(problem => [problem.letter, problem]));
  const selected = new Set(drafts.size ? drafts.keys() : ['A']);
  const letters = [...new Set([...competitionLetters, ...drafts.keys()])];

  function collectProblems() {
    for (const card of fields.querySelectorAll('[data-letter]')) {
      const letter = card.dataset.letter;
      const values = Object.fromEntries([...card.querySelectorAll('[data-field]')]
        .map(input => [input.dataset.field, input.value]));
      drafts.set(letter, { ...drafts.get(letter), letter, ...values });
    }
  }

  function renderFields() {
    fields.innerHTML = letters.filter(letter => selected.has(letter)).map(letter => {
      const problem = drafts.get(letter) || {};
      return `<section class="problem-editor-card" data-letter="${esc(letter)}">
        <div class="problem-head"><span class="problem-letter">${esc(letter)}</span><strong>第 ${esc(letter)} 题</strong></div>
        <label>题目名称<input data-field="title" value="${esc(problem.title)}"></label>
        <label>知识点<input data-field="knowledge" value="${esc(problem.knowledge)}" placeholder="字符串、DP、图论"></label>
        <label>原题链接<input type="url" data-field="url" value="${esc(problem.url)}" placeholder="https://"></label>
        <label>题解正文<textarea data-field="body" rows="4" placeholder="写下思路、正确性说明和复杂度">${esc(problem.body)}</textarea></label>
        <label>代码<textarea data-field="code" rows="5">${esc(problem.code)}</textarea></label>
      </section>`;
    }).join('');
  }

  picker.replaceChildren(...letters.map(letter => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'letter-option';
    button.textContent = letter;
    function update() {
      button.classList.toggle('selected', selected.has(letter));
      button.setAttribute('aria-pressed', String(selected.has(letter)));
    }
    button.onclick = () => {
      collectProblems();
      if (selected.has(letter)) selected.delete(letter);
      else selected.add(letter);
      update();
      renderFields();
    };
    update();
    return button;
  }));
  renderFields();

  form.onsubmit = event => {
    event.preventDefault();
    if (!selected.size) {
      alert('请至少选择一道题。');
      return;
    }
    collectProblems();
    const problems = letters.filter(letter => selected.has(letter)).map(letter => {
      const problem = drafts.get(letter);
      return { ...problem, title: problem.title.trim() || `题目 ${letter}` };
    });
    const next = {
      ...competition,
      id: competition?.id || `c${Date.now()}`,
      platform: platform.value,
      date: $('#competitionDate').value.trim(),
      title: $('#competitionTitle').value.trim(),
      desc: $('#competitionSummary').value.trim(),
      problems,
    };
    const competitions = competition
      ? data.competitions.map(item => item.id === competition.id ? next : item)
      : [next, ...data.competitions];
    if (!saveData({ ...data, competitions })) return;
    data.competitions = competitions;
    if (!competition) resetSolutionFilters();
    closeModals();
    renderAll();
  };

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  $('#competitionTitle').focus();
}
