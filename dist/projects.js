const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))

export function projectVisual(project) {
  const image = project.image
    ? `<img src="${esc(project.image)}" alt="${esc(project.title)} project preview" loading="lazy">`
    : project.slug === 'qiskit'
      ? `<div class="project-window circuit-window" aria-hidden="true">
          <div class="window-bar"><span>Qiskit</span><span>Quantum Shannon decomposition</span></div>
          <div class="circuit">
            ${[0,1,2].map((line)=>`<div class="circuit-line"><span>q${line}</span><div><i class="gate gate-${line}">U</i><i class="gate gate-${2-line}">${line===1?'⊕':'●'}</i><i class="gate">U</i></div></div>`).join('')}
          </div><div class="window-foot">Three-qubit unitary equivalence</div>
        </div>`
      : `<div class="project-window" aria-hidden="true"><div class="window-bar"><span>${esc(project.title)}</span><span>${esc(project.preview?.label ?? 'GitHub repository')}</span></div>
        ${project.preview ? `<div class="preview-panel"><h3>${esc(project.preview.heading)}</h3><div class="preview-rows">${project.preview.items.map((item,i)=>`<div><span class="preview-icon">${['▤','◈','▦'][i%3]}</span><b>${esc(item)}</b></div>`).join('')}</div></div>`
        : '<div class="preview-panel preview-placeholder"><span>▱</span><p>Project image and details to add</p></div>'}
        </div>`
  return `<div class="project-visual" style="--project-color:${esc(project.theme)}">${image}${!project.image && (project.preview || project.slug === 'qiskit') ? '<span class="preview-label">Illustrative preview</span>' : ''}</div>`
}

export function projectCard(project, url, context) {
  return `<li><a class="project-card" href="${url}">
    ${projectVisual(project)}
    <div class="project-card-copy">
      <small>${esc(project.type)}</small>
      <${context==='gallery'?'h2':'h3'}>${esc(project.title)} <span>${esc(project.summary)}</span></${context==='gallery'?'h2':'h3'}>
      ${project.outcome && context==='home' ? `<p>${esc(project.outcome)}</p>` : ''}
      <span class="project-card-link">Read case study <span aria-hidden="true">›</span></span>
    </div>
  </a></li>`
}
