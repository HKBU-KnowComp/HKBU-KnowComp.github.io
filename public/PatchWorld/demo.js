// The same recording works over HTTP and when the page is opened from disk.
function mountReplay({trace, counterfactual, source}) {
  const mazeElement = document.querySelector('#maze');
  const readout = document.querySelector('#readout');
  const codeView = document.querySelector('#code-view');
  const taskLabel = document.querySelector('#task-label');
  const tracePosition = document.querySelector('#trace-position');
  const stepCount = document.querySelector('#step-count');
  const playButton = document.querySelector('#play');
  const demoState = document.querySelector('#demo-state');
  const backButton = document.querySelector('#back');
  const nextButton = document.querySelector('#step');
  const probeButton = document.querySelector('#probe');
  const probeOptions = document.querySelector('#probe-options');
  const directions = document.querySelector('#directions');
  const outcome = document.querySelector('#probe-outcome');
  const prediction = document.querySelector('#prediction');
  const observation = document.querySelector('#observation');
  const coords = pos => `(${pos.join(', ')})`;
  let frame = 0;
  let playback = null;

  const {rows, cols, goal, steps} = trace;
  const last = steps.length - 1;
  mazeElement.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  mazeElement.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;
  mazeElement.style.aspectRatio = `${cols} / ${rows}`;
  const cells = new Map();
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cell = document.createElement('span');
      cells.set(`${row},${col}`, cell);
      mazeElement.append(cell);
    }
  }

  function renderMaze({pos, belief}, candidate) {
    // Reconstruct from this frame only: scrubbing back must hide later discoveries.
    const visited = new Set(belief.visited_cells.map(String));
    for (const [key, cell] of cells) {
      cell.className = 'cell';
      if (visited.has(key)) cell.classList.add('visited');
      const walls = belief.wall_map[key];
      cell.title = walls ? `Observed walls: ${walls.join(', ') || 'none'}` : '';
      walls?.forEach(direction => cell.classList.add(`wall-${direction}`));
    }
    cells.get(String(goal)).classList.add('goal');
    cells.get(String(pos)).classList.add('agent');
    if (candidate) {
      const marker = candidate.noop ? `blocked-${candidate.action.split(' ')[1]}` : 'preview';
      cells.get(String(candidate.pos)).classList.add(marker);
    }
    const walls = belief.wall_map[String(pos)];
    mazeElement.setAttribute('aria-label', `Step ${frame}. Agent ${coords(pos)}. Goal ${coords(goal)}.` +
      (walls ? ` Walls: ${walls.join(', ') || 'none'}.` : ''));
  }

  function showFrame(nextFrame) {
    frame = Math.max(0, Math.min(last, nextFrame));
    const step = steps[frame];
    probeOptions.hidden = true;
    probeButton.setAttribute('aria-expanded', 'false');
    probeButton.textContent = `Try other moves at step ${counterfactual.after_actions}`;
    document.querySelector('#evidence').hidden = false;
    renderMaze(step);
    const done = step.truth === 'Success';
    demoState.textContent = done ? 'Goal reached' : 'Test replay';
    tracePosition.value = frame;
    stepCount.textContent = `${frame} / ${last}`;
    backButton.disabled = frame === 0;
    nextButton.disabled = frame === last;
    prediction.textContent = step.prediction || 'No move yet.';
    observation.textContent = step.truth || trace.initial;
    if (!frame) readout.textContent = `Start at ${coords(step.pos)}. The goal is ${coords(goal)}.`;
    else if (done) readout.textContent = `Goal reached at ${coords(step.pos)} in ${frame} moves.`;
    else if (frame === 2) readout.textContent = 'At (1, 1), the model expected a wall on the right. The agent saw one above instead.';
    else {
      const walls = step.belief.wall_map[String(step.pos)];
      readout.textContent = `${step.action.replace('move', 'Move')} to ${coords(step.pos)}. Walls: ${walls.join(' and ') || 'none'}.`;
    }
  }

  function preview(index) {
    const item = counterfactual.candidates[index];
    renderMaze(steps[frame], item);
    for (const button of directions.children) button.setAttribute('aria-pressed', String(button === directions.children[index]));
    const direction = item.action.replace('move ', '');
    outcome.textContent = item.noop
      ? `A wall blocks the way ${direction}. The agent stays at ${coords(item.pos)}.`
      : `Moving ${direction} would take the agent to ${coords(item.pos)}, marked by the dashed box.`;
  }

  counterfactual.candidates.forEach((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    const direction = item.action.replace('move ', '');
    button.textContent = direction[0].toUpperCase() + direction.slice(1);
    button.addEventListener('click', () => preview(index));
    directions.append(button);
  });

  function toggleProbe() {
    pause();
    if (!probeOptions.hidden) return showFrame(frame);
    showFrame(counterfactual.after_actions);
    demoState.textContent = 'Saved predictions';
    document.querySelector('#evidence').hidden = true;
    probeOptions.hidden = false;
    probeButton.setAttribute('aria-expanded', 'true');
    probeButton.textContent = 'Back to the recording';
    readout.textContent = `At ${coords(steps[frame].pos)}, which way can the agent go? Try a direction.`;
    preview(0);
  }

  function pause() {
    clearInterval(playback);
    playback = null;
    playButton.textContent = 'Play';
  }

  function togglePlayback() {
    if (playback !== null) return pause();
    if (frame === last) showFrame(0);
    else if (!probeOptions.hidden) showFrame(frame);
    playButton.textContent = 'Pause';
    playback = setInterval(() => {
      showFrame(frame + 1);
      if (frame === last) pause();
    }, 900);
  }

  playButton.addEventListener('click', togglePlayback);
  backButton.addEventListener('click', () => { pause(); showFrame(frame - 1); });
  nextButton.addEventListener('click', () => { pause(); showFrame(frame + 1); });
  probeButton.addEventListener('click', toggleProbe);
  document.querySelector('#reset').addEventListener('click', () => { pause(); showFrame(0); });
  tracePosition.addEventListener('input', () => { pause(); showFrame(Number(tracePosition.value)); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  taskLabel.textContent = `Maze · Task ${trace.task_idx}`;
  tracePosition.max = last;
  codeView.textContent = source;
  codeView.hidden = false;
  showFrame(0);
  document.querySelector('#maze-fallback').hidden = true;
  document.querySelector('#maze-player').hidden = false;
}

if (window.mazeRecording) mountReplay(window.mazeRecording);
