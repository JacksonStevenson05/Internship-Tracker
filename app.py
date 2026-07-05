"""
Job Application Tracker - Flask backend
A REST API + web app for tracking internship/job applications.
"""
from datetime import datetime, date

from flask import Flask, jsonify, render_template, request
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///applications.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)

# Valid pipeline stages for an application
STATUSES = ["Applied", "Online Assessment", "Interview", "Offer", "Rejected"]


class Application(db.Model):
    """One row = one job application."""
    id = db.Column(db.Integer, primary_key=True)
    company = db.Column(db.String(100), nullable=False)
    role = db.Column(db.String(100), nullable=False)
    status = db.Column(db.String(30), nullable=False, default="Applied")
    date_applied = db.Column(db.Date, nullable=False, default=date.today)
    link = db.Column(db.String(300))   # job posting URL (optional)
    notes = db.Column(db.Text)         # free-form notes (optional)

    def to_dict(self):
        """Convert a row to a JSON-friendly dictionary."""
        return {
            "id": self.id,
            "company": self.company,
            "role": self.role,
            "status": self.status,
            "date_applied": self.date_applied.isoformat(),
            "link": self.link,
            "notes": self.notes,
        }


# ---------- Page routes ----------

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")


# ---------- REST API ----------

@app.route("/api/applications", methods=["GET"])
def list_applications():
    """Return all applications, newest first."""
    apps = Application.query.order_by(Application.date_applied.desc()).all()
    return jsonify([a.to_dict() for a in apps])


@app.route("/api/applications", methods=["POST"])
def create_application():
    """Add a new application. Expects JSON with company + role."""
    data = request.get_json()
    if not data or not data.get("company") or not data.get("role"):
        return jsonify({"error": "company and role are required"}), 400

    status = data.get("status", "Applied")
    if status not in STATUSES:
        return jsonify({"error": f"status must be one of {STATUSES}"}), 400

    new_app = Application(
        company=data["company"].strip(),
        role=data["role"].strip(),
        status=status,
        date_applied=datetime.fromisoformat(
            data.get("date_applied", date.today().isoformat())
        ).date(),
        link=data.get("link"),
        notes=data.get("notes"),
    )
    db.session.add(new_app)
    db.session.commit()
    return jsonify(new_app.to_dict()), 201


@app.route("/api/applications/<int:app_id>", methods=["PUT"])
def update_application(app_id):
    """Update fields of an existing application."""
    application = db.session.get(Application, app_id)
    if application is None:
        return jsonify({"error": "not found"}), 404

    data = request.get_json() or {}
    if "status" in data and data["status"] not in STATUSES:
        return jsonify({"error": f"status must be one of {STATUSES}"}), 400

    for field in ["company", "role", "status", "link", "notes"]:
        if field in data:
            setattr(application, field, data[field])
    if "date_applied" in data:
        application.date_applied = datetime.fromisoformat(data["date_applied"]).date()

    db.session.commit()
    return jsonify(application.to_dict())


@app.route("/api/applications/<int:app_id>", methods=["DELETE"])
def delete_application(app_id):
    application = db.session.get(Application, app_id)
    if application is None:
        return jsonify({"error": "not found"}), 404
    db.session.delete(application)
    db.session.commit()
    return jsonify({"deleted": app_id})


@app.route("/api/stats", methods=["GET"])
def stats():
    """Summary numbers for the dashboard."""
    apps = Application.query.all()
    by_status = {s: 0 for s in STATUSES}
    by_week = {}
    for a in apps:
        by_status[a.status] = by_status.get(a.status, 0) + 1
        # ISO year-week key, e.g. "2026-W27"
        year, week, _ = a.date_applied.isocalendar()
        key = f"{year}-W{week:02d}"
        by_week[key] = by_week.get(key, 0) + 1

    total = len(apps)
    responses = total - by_status["Applied"]  # anything past "Applied" = a response
    return jsonify({
        "total": total,
        "by_status": by_status,
        "by_week": dict(sorted(by_week.items())),
        "response_rate": round(responses / total * 100, 1) if total else 0,
    })


if __name__ == "__main__":
    with app.app_context():
        db.create_all()  # create the SQLite file/tables on first run
    app.run(debug=True)
