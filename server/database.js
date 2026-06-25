const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const dbPath = path.join(__dirname, '..', 'portfolio.db');
const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    tech_stack TEXT NOT NULL,
    live_url TEXT,
    github_url TEXT
  );

  CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL DEFAULT 'Portfolio message',
    message TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

function removeOldDemoData() {
  const oldProject = db.prepare(`
    SELECT id FROM projects
    WHERE title IN ('E-Commerce Platform', 'Real-Time Chat App', 'AI Task Manager', 'Developer Portfolio CMS')
    LIMIT 1
  `).get();

  const oldSkill = db.prepare(`
    SELECT id FROM skills
    WHERE name IN ('React.js', 'Vue.js', 'TypeScript', 'Docker', 'Redis', 'MongoDB')
    LIMIT 1
  `).get();

  if (oldProject) {
    db.exec('DELETE FROM projects');
  }

  if (oldSkill) {
    db.exec('DELETE FROM skills');
  }
}

function seedData() {
  removeOldDemoData();

  const projectCount = db.prepare('SELECT COUNT(*) AS total FROM projects').get().total;
  const skillCount = db.prepare('SELECT COUNT(*) AS total FROM skills').get().total;

  if (projectCount === 0) {
    const addProject = db.prepare(`
      INSERT INTO projects (title, description, tech_stack, live_url, github_url)
      VALUES (?, ?, ?, ?, ?)
    `);

    addProject.run(
      'Portfolio Website',
      'A dynamic portfolio that loads projects and skills from a SQLite database.',
      'HTML, CSS, JavaScript, Node.js, SQLite',
      '',
      ''
    );

    addProject.run(
      'Student Result App',
      'A simple app for saving and viewing student marks.',
      'HTML, CSS, JavaScript, Node.js, SQLite',
      '',
      ''
    );
  }

  if (skillCount === 0) {
    const addSkill = db.prepare('INSERT INTO skills (name, category) VALUES (?, ?)');
    addSkill.run('HTML', 'Frontend');
    addSkill.run('CSS', 'Frontend');
    addSkill.run('JavaScript', 'Frontend');
    addSkill.run('Node.js', 'Backend');
    addSkill.run('SQLite', 'Database');
  }
}

seedData();

module.exports = db;
