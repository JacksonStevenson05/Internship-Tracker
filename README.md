# 📋 Job Application Tracker

A full-stack web app for tracking internship and job applications through the hiring pipeline — from **Applied** to **Offer** — with a stats dashboard to visualize your search.

Built with **Flask**, **SQLite**, and **vanilla JavaScript**.

<!-- Add a screenshot here after running the app: -->
<!-- ![screenshot](docs/screenshot.png) -->

## Features

- Add, edit, and delete job applications through a clean web UI
- Update application status inline (Applied → Online Assessment → Interview → Offer/Rejected)
- Dashboard with response rate, interview/offer counts, and Chart.js visualizations (status breakdown + applications per week)
- REST API backend with full CRUD support
- SQLite persistence via SQLAlchemy ORM

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Backend   | Python, Flask, Flask-SQLAlchemy     |
| Database  | SQLite                              |
| Frontend  | HTML, CSS, JavaScript (fetch API)   |
| Charts    | Chart.js                            |

## Getting Started

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/job-application-tracker.git
cd job-application-tracker

# Create and activate a virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Run the app
python app.py
```

Then open **http://127.0.0.1:5000** in your browser.

## API Reference

| Method | Endpoint                 | Description               |
|--------|--------------------------|---------------------------|
| GET    | `/api/applications`      | List all applications     |
| POST   | `/api/applications`      | Create an application     |
| PUT    | `/api/applications/<id>` | Update an application     |
| DELETE | `/api/applications/<id>` | Delete an application     |
| GET    | `/api/stats`             | Dashboard summary stats   |

Example:

```bash
curl -X POST http://127.0.0.1:5000/api/applications \
  -H "Content-Type: application/json" \
  -d '{"company": "Anthropic", "role": "SWE Intern"}'
```

## Roadmap

- [ ] User accounts and authentication
- [ ] Follow-up reminders for stale applications
- [ ] Filter/search and sortable columns
- [ ] Deploy to Render
- [ ] Migrate frontend to React

## License

MIT
