import os
import hashlib
import urllib.parse
from flask import Flask, jsonify, render_template, request
import feedparser
from bs4 import BeautifulSoup
import requests

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def fetch_and_parse_feed():
    try:
        # Use requests to fetch to handle potential timeout and headers
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
        response = requests.get(FEED_URL, headers=headers, timeout=15)
        response.raise_for_status()
        
        # Parse feed with feedparser
        feed = feedparser.parse(response.text)
        
        parsed_items = []
        
        for entry in feed.entries:
            date_str = entry.title  # Usually like 'June 29, 2026'
            updated_date = entry.get('updated', '')
            base_link = entry.link
            
            # Content is typically in entry.content[0].value, fallback to summary
            content_html = ""
            if 'content' in entry and len(entry.content) > 0:
                content_html = entry.content[0].value
            elif 'summary' in entry:
                content_html = entry.summary
                
            if not content_html:
                continue
                
            soup = BeautifulSoup(content_html, 'html.parser')
            
            # Parse elements and split by <h3> (the change types like 'Feature', 'Change', etc.)
            current_type = "Update"
            current_elements = []
            
            def create_item(item_type, elements):
                # Join elements back to HTML
                item_html = "".join(str(el) for el in elements).strip()
                if not item_html:
                    return None
                
                # Get plain text representation
                item_soup = BeautifulSoup(item_html, 'html.parser')
                # Resolve relative links to absolute if any
                for link_tag in item_soup.find_all('a', href=True):
                    if link_tag['href'].startswith('/'):
                        link_tag['href'] = "https://docs.cloud.google.com" + link_tag['href']
                
                resolved_html = str(item_soup)
                plain_text = item_soup.get_text(separator=' ').strip()
                plain_text = " ".join(plain_text.split()) # Normalize whitespace
                
                # Generate unique ID
                id_string = f"{date_str}-{item_type}-{hashlib.md5(plain_text.encode('utf-8')).hexdigest()[:8]}"
                
                # Create a specific anchor link if possible
                anchor = item_type.replace(" ", "_")
                anchor_link = f"{base_link}#{anchor}" if base_link else ""
                
                return {
                    "id": id_string,
                    "date": date_str,
                    "updated": updated_date,
                    "type": item_type,
                    "content": resolved_html,
                    "text": plain_text,
                    "link": base_link or anchor_link
                }
            
            for element in soup.contents:
                if element.name == 'h3':
                    # Save current accumulated items
                    item = create_item(current_type, current_elements)
                    if item:
                        parsed_items.append(item)
                    
                    current_type = element.get_text().strip()
                    current_elements = []
                else:
                    current_elements.append(element)
                    
            # Add final item
            item = create_item(current_type, current_elements)
            if item:
                parsed_items.append(item)
                
        return parsed_items, None
    except Exception as e:
        return [], str(e)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/releases')
def get_releases():
    force_refresh = request.args.get('refresh', 'false').lower() == 'true'
    
    # In a production app, we would cache this. For this utility, we'll fetch on demand,
    # but we can implement a basic server-side cache in a global variable to keep things fast
    # unless a refresh is requested.
    global_cache = getattr(app, '_releases_cache', None)
    
    if global_cache and not force_refresh:
        return jsonify({
            "success": True,
            "source": "cache",
            "data": global_cache
        })
        
    data, error = fetch_and_parse_feed()
    if error:
        # If fetch fails and we have cache, fallback to cache with a warning
        if global_cache:
            return jsonify({
                "success": True,
                "source": "cache_fallback",
                "error": error,
                "data": global_cache
            })
        return jsonify({
            "success": False,
            "error": f"Failed to fetch release notes: {error}"
        }), 500
        
    app._releases_cache = data
    return jsonify({
        "success": True,
        "source": "network",
        "data": data
    })

if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5001)
