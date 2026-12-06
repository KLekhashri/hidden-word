function renderStages(state) {
  const showActive = state.phase !== 'result';
  const chip = entry => `<span class="pill">${esc(entry.c)} <span>${entry.p}%</span></span>`;

  return state.stages.map((stage, index) => {
    const active = showActive && state.stage === index + 1;
    const remaining = stage.clues.filter(clue => clue.c !== stage.final?.c);
    const empty = !stage.final && !remaining.length;
    return `<section class="col ${active ? 'on' : ''}">
      <h3>கட்டம் ${index + 1}</h3>
      ${stage.final ? `<div class="final-clue ${stage.final.ai ? 'ai-final' : ''}">
        <strong>${esc(stage.final.c)}</strong>
        <span class="final-score">${stage.final.p}%</span>
      </div>` : ''}
      ${remaining.length ? `<div class="clue-list">${remaining.map(chip).join('')}</div>` : ''}
      ${empty ? `<p class="empty-stage">${active ? 'குறிப்புக்காகக் காத்திருக்கிறது' : 'இன்னும் தொடங்கவில்லை'}</p>` : ''}
    </section>`;
  }).join('');
}
