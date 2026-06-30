# BigQuery Release Notes Explorer 🚀

A modern, highly aesthetic web dashboard built with **Python Flask** and **Vanilla HTML/CSS/JS** that fetches Google Cloud's official BigQuery Release Notes Atom Feed, structures grouped daily updates into separate cards, and allows you to select, customize, and share updates on X (Twitter).

👉 Live GitHub Repository: [github.com/j388ica/agy-live-test-event-talks-app](https://github.com/j388ica/agy-live-test-event-talks-app)

---

## 🌟 Key Features

* **Granular Feed Parsing**: Google groups all changes for a single day into one XML feed block. The backend splits these blocks by `<h3>` tags to present every single change as a separate card on the UI.
* **Category Filtering**: Automatically classifies and color-codes updates into `Feature` 🟢, `Change` 🔵, `Announcement` 🟡, `Issue` 🟠, and `Breaking` 🔴. 
* **Dynamic Search & Filtering**: Perform instant, client-side, case-insensitive text search across dates, types, and descriptions.
* **X/Twitter Composer Modal**: Select any release card to open a custom Tweet composer. Includes a real-time character limit progress ring (280-char limit) and a live draft preview.
* **Smart Server Cache**: Implements an in-memory cache to prevent redundant HTTP requests to Google's servers, with a force-refresh trigger that spins on the UI.

---

## 🛠️ Tech Stack

* **Backend**: Python 3, Flask, `requests`, `feedparser`, `beautifulsoup4`
* **Frontend**: HTML5, Vanilla CSS3 (Variables, Grids, Flexbox, Animations), Vanilla JavaScript (ES6+)

---

## 🚀 Getting Started

### Prerequisites

* Python 3.8 or higher installed on your machine.

### Installation

1. Clone this repository (or open your local copy):
   ```bash
   git clone https://github.com/j388ica/agy-live-test-event-talks-app.git
   cd agy-live-test-event-talks-app
   ```

2. Create and activate a Python virtual environment:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate  # On macOS/Linux
   # or
   .venv\Scripts\activate     # On Windows
   ```

3. Install the required Python packages:
   ```bash
   pip install -r requirements.txt
   ```

### Running the Application

1. Start the Flask server:
   ```bash
   python app.py
   ```

2. Open your web browser and navigate to:
   👉 **[http://127.0.0.1:5001](http://127.0.0.1:5001)**

---

## 📁 File Structure

* `app.py`: Backend Flask app that retrieves and structures XML feed updates.
* `templates/index.html`: UI structure, filter controls, skeleton animations, and X/Twitter composer modal.
* `static/css/style.css`: Premium dark mode CSS variables, layout grid, typography, cards, and modal styling.
* `static/js/main.js`: Frontend controllers handling AJAX calls, search filters, progress rings, and X Web intents.
* `requirements.txt`: Python package requirements list.
* `project_deep_dive.md`: Comprehensive breakdown of backend algorithms, caching logic, and request lifecycles.
* `app_summary.md`: Brief feature checklist.
