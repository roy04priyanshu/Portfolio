const skillsList = document.getElementById('skills-list');
const projectsList = document.getElementById('projects-list');
const contextMenu = document.createElement('div');
let selectedItem = null;

contextMenu.className = 'context-menu';
contextMenu.innerHTML = `
  <button type="button" data-action="edit">Edit</button>
  <button type="button" data-action="delete">Delete</button>
`;
document.body.appendChild(contextMenu);

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

async function loadSkills() {
  const response = await fetch('/api/skills');
  const skills = await response.json();

  skillsList.innerHTML = '';

  skills.forEach((skill) => {
    const card = document.createElement('div');
    card.className = 'skill-card';
    card.dataset.type = 'skill';
    card.dataset.id = skill.id;
    card.dataset.name = skill.name;
    card.dataset.category = skill.category;
    card.innerHTML = `
      <h3>${escapeHtml(skill.name)}</h3>
      <p>${escapeHtml(skill.category)}</p>
    `;
    skillsList.appendChild(card);
  });
}

async function loadProjects() {
  const response = await fetch('/api/projects');
  const projects = await response.json();

  projectsList.innerHTML = '';

  projects.forEach((project) => {
    const techItems = project.tech_stack.split(',').map((tech) => {
      return `<span class="tag">${escapeHtml(tech.trim())}</span>`;
    }).join('');

    const liveLink = project.live_url
      ? `<a href="${escapeHtml(project.live_url)}" target="_blank">Live</a>`
      : '';

    const githubLink = project.github_url
      ? `<a href="${escapeHtml(project.github_url)}" target="_blank">GitHub</a>`
      : '';

    const card = document.createElement('div');
    card.className = 'project-card';
    card.dataset.type = 'project';
    card.dataset.id = project.id;
    card.dataset.title = project.title;
    card.dataset.description = project.description;
    card.dataset.techStack = project.tech_stack;
    card.dataset.liveUrl = project.live_url || '';
    card.dataset.githubUrl = project.github_url || '';
    card.innerHTML = `
      <h3>${escapeHtml(project.title)}</h3>
      <p>${escapeHtml(project.description)}</p>
      <div>${techItems}</div>
      <div class="project-links">${liveLink}${githubLink}</div>
    `;
    projectsList.appendChild(card);
  });
}

async function saveJson(url, data) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });

  const result = await response.json();

  if (!response.ok) {
    alert(result.error || 'Something went wrong.');
    return false;
  }

  alert(result.message);
  return true;
}

async function updateJson(url, data) {
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });

  const result = await response.json();

  if (!response.ok) {
    alert(result.error || 'Update failed.');
    return false;
  }

  alert(result.message);
  return true;
}

async function deleteItem(type, id) {
  const name = type === 'project' ? 'project' : 'skill';
  const url = type === 'project' ? `/api/projects/${id}` : `/api/skills/${id}`;

  if (!confirm(`Are you sure you want to delete this ${name}?`)) {
    return;
  }

  const response = await fetch(url, {
    method: 'DELETE'
  });

  const result = await response.json();

  if (!response.ok) {
    alert(result.error || 'Delete failed.');
    return;
  }

  alert(result.message);

  if (type === 'project') {
    loadProjects();
  } else {
    loadSkills();
  }
}

async function editProject(card) {
  const title = prompt('Edit project title:', card.dataset.title);
  if (title === null) return;

  const description = prompt('Edit project description:', card.dataset.description);
  if (description === null) return;

  const techStack = prompt('Edit tech stack:', card.dataset.techStack);
  if (techStack === null) return;

  const liveUrl = prompt('Edit live URL:', card.dataset.liveUrl);
  if (liveUrl === null) return;

  const githubUrl = prompt('Edit GitHub URL:', card.dataset.githubUrl);
  if (githubUrl === null) return;

  const updated = await updateJson(`/api/projects/${card.dataset.id}`, {
    title,
    description,
    tech_stack: techStack,
    live_url: liveUrl,
    github_url: githubUrl
  });

  if (updated) {
    loadProjects();
  }
}

async function editSkill(card) {
  const name = prompt('Edit skill name:', card.dataset.name);
  if (name === null) return;

  const category = prompt('Edit skill category:', card.dataset.category);
  if (category === null) return;

  const updated = await updateJson(`/api/skills/${card.dataset.id}`, {
    name,
    category
  });

  if (updated) {
    loadSkills();
  }
}

function showContextMenu(event, card) {
  event.preventDefault();

  selectedItem = card;
  contextMenu.style.left = `${event.pageX}px`;
  contextMenu.style.top = `${event.pageY}px`;
  contextMenu.style.display = 'block';
}

projectsList.addEventListener('contextmenu', (event) => {
  const card = event.target.closest('.project-card');
  if (card) {
    showContextMenu(event, card);
  }
});

skillsList.addEventListener('contextmenu', (event) => {
  const card = event.target.closest('.skill-card');
  if (card) {
    showContextMenu(event, card);
  }
});

contextMenu.addEventListener('click', (event) => {
  const action = event.target.dataset.action;
  if (!action || !selectedItem) return;

  contextMenu.style.display = 'none';

  if (action === 'delete') {
    deleteItem(selectedItem.dataset.type, selectedItem.dataset.id);
  }

  if (action === 'edit' && selectedItem.dataset.type === 'project') {
    editProject(selectedItem);
  }

  if (action === 'edit' && selectedItem.dataset.type === 'skill') {
    editSkill(selectedItem);
  }
});

document.addEventListener('click', () => {
  contextMenu.style.display = 'none';
});

document.getElementById('project-form').addEventListener('submit', async (event) => {
  event.preventDefault();

  const saved = await saveJson('/api/projects', {
    title: document.getElementById('project-title').value,
    description: document.getElementById('project-description').value,
    tech_stack: document.getElementById('project-tech').value,
    live_url: document.getElementById('project-live').value,
    github_url: document.getElementById('project-github').value
  });

  if (saved) {
    event.target.reset();
    loadProjects();
  }
});

document.getElementById('skill-form').addEventListener('submit', async (event) => {
  event.preventDefault();

  const saved = await saveJson('/api/skills', {
    name: document.getElementById('skill-name').value,
    category: document.getElementById('skill-category').value
  });

  if (saved) {
    event.target.reset();
    loadSkills();
  }
});

document.getElementById('contact-form').addEventListener('submit', async (event) => {
  event.preventDefault();

  const saved = await saveJson('/api/contact', {
    name: document.getElementById('contact-name').value,
    email: document.getElementById('contact-email').value,
    message: document.getElementById('contact-message').value
  });

  if (saved) {
    event.target.reset();
  }
});

loadSkills();
loadProjects();
