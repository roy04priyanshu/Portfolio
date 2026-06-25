# Dynamic Portfolio Website

This is a simple dynamic portfolio website made with HTML, CSS, JavaScript, Node.js and SQLite.

The website shows my tech stack, projects and contact form. The project and tech stack data is not hard-coded only in HTML. It is saved in a SQLite database and loaded on the page using JavaScript `fetch()`.

## Technologies Used

### HTML
HTML is used to create the page structure.

Main file:

```text
client/index.html
```

It contains the sections of the website:

- Header and navigation
- Hero section
- Tech stack section
- Projects section
- Add new data forms
- Contact form
- Footer

### CSS
CSS is used for styling the website.

Main file:

```text
client/css/style.css
```

It controls layout, colors, spacing, cards, forms, buttons and the right-click menu.

### JavaScript
JavaScript is used on the frontend to make the website dynamic.

Main file:

```text
client/js/main.js
```

It does these things:

- Loads projects from the backend API
- Loads tech stack from the backend API
- Adds new projects
- Adds new tech stack items
- Sends contact form messages
- Shows a right-click menu on project and tech stack cards
- Allows edit and delete from that right-click menu

### Node.js
Node.js is used to create the backend server.

Main file:

```text
server/index.js
```

The Node server does two jobs:

- Serves the frontend files like HTML, CSS and JavaScript
- Provides API routes for projects, skills and contact messages

### SQLite
SQLite is used as the database.

Database file:

```text
portfolio.db
```

Database setup file:

```text
server/database.js
```

SQLite stores:

- Projects
- Tech stack / skills
- Contact messages

## NPM / Node Packages Used

This project does not use external npm packages like Express, React or Bootstrap.

It uses built-in Node.js modules:

### node:http

Used in:

```text
server/index.js
```

Reason:

Creates the web server and handles browser requests.

### node:fs

Used in:

```text
server/index.js
```

Reason:

Reads static frontend files from the `client` folder.

### node:path

Used in:

```text
server/index.js
server/database.js
```

Reason:

Creates safe file paths for the frontend folder and SQLite database file.

### node:sqlite

Used in:

```text
server/database.js
```

Reason:

Connects Node.js with SQLite. This is used to create tables, insert data, update data, delete data and read data.

Note: `node:sqlite` is available in newer Node.js versions. This project was tested with Node.js v22.

## File Structure

```text
portfolio/
│
├── client/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── main.js
│
├── server/
│   ├── index.js
│   └── database.js
│
├── package.json
├── portfolio.db
└── README.md
```

## File Explanation

### package.json

This file stores project information and npm scripts.

Important script:

```json
"start": "node --disable-warning=ExperimentalWarning server/index.js"
```

When I run:

```bash
npm start
```

it starts the Node.js backend server.

### client/index.html

This is the main webpage.

It has empty containers like:

```html
<div id="skills-list"></div>
<div id="projects-list"></div>
```

JavaScript fills these containers with data from SQLite.

### client/css/style.css

This file styles the portfolio page.

It includes styles for:

- Header
- Navigation
- Hero section
- Project cards
- Skill cards
- Forms
- Right-click context menu
- Mobile responsive layout

### client/js/main.js

This file handles frontend logic.

Example:

```js
fetch('/api/projects')
```

This asks the Node.js backend for project data.

It also sends data to the backend when I add, edit or delete projects and skills.

### server/index.js

This is the main backend server file.

It uses Node.js `http` module to create a server:

```js
const server = http.createServer(...)
```

It handles API routes like:

```text
GET    /api/projects
POST   /api/projects
PUT    /api/projects/:id
DELETE /api/projects/:id

GET    /api/skills
POST   /api/skills
PUT    /api/skills/:id
DELETE /api/skills/:id

POST   /api/contact
```

It also serves frontend files from the `client` folder.

### server/database.js

This file connects to SQLite and creates database tables.

Tables:

```text
projects
skills
contacts
```

If the database is empty, it also adds some starter data.

### portfolio.db

This is the SQLite database file.

It stores the actual data for projects, tech stack and contact messages.

## How The Project Works

1. The user opens:

```text
http://localhost:3000
```

2. The Node.js server sends `client/index.html` to the browser.

3. The browser loads:

```text
client/css/style.css
client/js/main.js
```

4. JavaScript runs in the browser and calls:

```text
/api/projects
/api/skills
```

5. The Node.js backend receives the API request.

6. The backend reads data from SQLite using `server/database.js`.

7. The backend sends JSON data back to the browser.

8. JavaScript receives the JSON and displays it as project cards and skill cards.

## Add, Edit And Delete Flow

### Add Project

When I fill the Add Project form and submit it:

1. JavaScript collects form values.
2. JavaScript sends a `POST` request to `/api/projects`.
3. Node.js receives the request.
4. Node.js saves the project in SQLite.
5. The frontend reloads the project list.

### Edit Project

When I right-click a project card:

1. A small menu opens.
2. I click `Edit`.
3. The browser shows prompt boxes.
4. JavaScript sends a `PUT` request to `/api/projects/:id`.
5. Node.js updates that project in SQLite.
6. The frontend reloads the project list.

### Delete Project

When I right-click a project card:

1. A small menu opens.
2. I click `Delete`.
3. The browser asks for confirmation.
4. JavaScript sends a `DELETE` request to `/api/projects/:id`.
5. Node.js deletes that project from SQLite.
6. The frontend reloads the project list.

The same idea is used for tech stack / skills.

## How To Run The Project

First, open the project folder:

```bash
cd C:\Projects\portfolio
```

Start the server:

```bash
npm start
```

Open this URL in the browser:

```text
http://localhost:3000
```

Important: The terminal must stay open. If I close the terminal or press `Ctrl + C`, the server stops and the website will not open.

## If Port 3000 Is Already In Use

If I get an error like:

```text
EADDRINUSE: address already in use :::3000
```

it means another server is already running on port 3000.

I can either close the old server terminal or run the project on another port:

```bash
set PORT=4000 && npm start
```

Then open:

```text
http://localhost:4000
```

## Simple Explanation For Presentation

This project is a dynamic portfolio website. The frontend is made with HTML, CSS and JavaScript. The backend is made with Node.js. The data is stored in SQLite.

When the website opens, JavaScript asks the backend for projects and tech stack data. The backend reads that data from SQLite and sends it back as JSON. Then JavaScript displays the data on the page.

I can also add new projects and skills from the website. I can right-click a project or skill to edit or delete it. These changes are saved in the SQLite database, so the data stays even after refreshing the page.

I did not use React, Express, Bootstrap or any extra framework. I kept it simple so the main concepts of web development are easy to understand.
# Portfolio
