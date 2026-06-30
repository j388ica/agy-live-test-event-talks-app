# BigQuery Release Notes Explorer

A modern, highly aesthetic web application built with **Python Flask** and **Vanilla HTML, CSS, and JavaScript** that parses Google Cloud's BigQuery Release Notes RSS feed and provides a sleek dashboard to view, filter, search, and Tweet about specific updates.

## Technical Architecture

The application is structured as follows:

```mermaid
graph TD
    A[GCP Release Notes XML Feed] -->|Fetch & Parse| B(Flask Backend: app.py)
    B -->|Parse sub-sections using BeautifulSoup| C{Structured API JSON}
    C -->|Fetch API via JS| D[Frontend Dashboard: index.html]
    D -->|Search, Filter, Style| E[Vanilla CSS + JS Grid]
    E -->|Select Update| F[Custom Tweet Composer Modal]
    F -->|Redirect to X Web Intent| G[Twitter Composer]
```

## Project Directory Structure

All files have been successfully created inside your workspace:

- [app.py](file:///Users/leeyihong/Documents/agy2-projects/agy-cli-projects/app.py): Flask application backend. Serves static files, renders the index page, fetches the XML feed, parses sub-sections by tag (e.g. `Feature`, `Change`, `Announcement`, `Issue`, `Breaking`), and implements a simple memory-cache to reduce network overhead.
- [templates/index.html](file:///Users/leeyihong/Documents/agy2-projects/agy-cli-projects/templates/index.html): HTML page template. Outlines the layout, filters, search tools, skeleton loaders, and composer modal.
- [static/css/style.css](file:///Users/leeyihong/Documents/agy2-projects/agy-cli-projects/static/css/style.css): Custom styled sheet. Implements a premium glassmorphic dark-theme, grid system, badges, skeleton load animations, customized scrollbars, and modal overlay layouts.
- [static/js/main.js](file:///Users/leeyihong/Documents/agy2-projects/agy-cli-projects/static/js/main.js): Frontend Javascript script. Coordinates async fetch queries, handles UI filters, implements a real-time character usage progress ring, matches text searches, handles modal opening/closing, and triggers the X Web Intent.
- [requirements.txt](file:///Users/leeyihong/Documents/agy2-projects/agy-cli-projects/requirements.txt): Python dependencies list (`Flask`, `requests`, `feedparser`, `beautifulsoup4`).

---

## Features

### 1. Structured Feed Parsing
Google’s BigQuery release notes feed clusters multiple changes for a single day into one XML feed entry. The backend splits these entries by `<h3>` tags and groups elements dynamically so that every single change is presented as a separate card on the UI.

### 2. Category Badges & Filtering
Each card is color-coded by update type:
- Feature: Emerald Green
- Change: Indigo Blue
- Announcement: Amber Yellow
- Breaking: Rose Red
- Issue: Orange
- General Update: Cool Gray

The filter pills update dynamically on page loads to display count totals for each category.

### 3. Dynamic Search
An instant, client-side text search parses updates, categories, dates, and plain text content in real-time.

### 4. Interactive Tweet Composer
When a user clicks "Tweet" on any release card, a custom composer opens as a glassmorphic modal:
- It auto-populates the tweet text containing the update category, date, snippet, and release note link.
- It includes a real-time **character counter progress ring** indicating character limits (X/Twitter caps normal tweets at **280 characters**).
- The progress ring shifts colors (Blue -> Amber -> Red) as you reach the cap, disabling the tweet button if you exceed the limit.
- Features a **live tweet rendering preview** below the text box.

---

## How to Run & Access the App

1. The Flask server is **already active and running** on your local machine.
2. Open your web browser and navigate to:
   👉 **[http://127.0.0.1:5001](http://127.0.0.1:5001)**
3. Alternatively, if you need to manually restart the server in the future, navigate to your project directory and run:
   ```bash
   # Make sure the virtual environment is active
   .venv/bin/python app.py
   ```
