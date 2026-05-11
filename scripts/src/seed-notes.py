#!/usr/bin/env python3
"""Fetch CS50P lecture notes and insert into PostgreSQL."""
import os
import sys
import requests
from bs4 import BeautifulSoup
import psycopg2
import re

DATABASE_URL = os.environ.get("DATABASE_URL", "")
if not DATABASE_URL:
    print("DATABASE_URL not set", file=sys.stderr)
    sys.exit(1)

LECTURES = [
    (0, "Functions, Variables",         "https://cs50.harvard.edu/python/notes/0/"),
    (1, "Conditionals",                  "https://cs50.harvard.edu/python/notes/1/"),
    (2, "Loops",                         "https://cs50.harvard.edu/python/notes/2/"),
    (3, "Exceptions",                    "https://cs50.harvard.edu/python/notes/3/"),
    (4, "Libraries",                     "https://cs50.harvard.edu/python/notes/4/"),
    (5, "Unit Tests",                    "https://cs50.harvard.edu/python/notes/5/"),
    (6, "File I/O",                      "https://cs50.harvard.edu/python/notes/6/"),
    (7, "Regular Expressions",           "https://cs50.harvard.edu/python/notes/7/"),
    (8, "Object-Oriented Programming",   "https://cs50.harvard.edu/python/notes/8/"),
    (9, "Et Cetera",                     "https://cs50.harvard.edu/python/notes/9/"),
]

HEADERS = {"User-Agent": "Mozilla/5.0"}

def node_to_md(tag):
    """Recursively convert a BeautifulSoup tag to markdown text."""
    if isinstance(tag, str):
        return tag
    if hasattr(tag, 'string') and tag.name in ('script', 'style', 'nav', 'footer', 'header'):
        return ''
    parts = []
    for child in tag.children:
        if hasattr(child, 'name'):
            n = child.name
            inner = node_to_md(child)
            if n in ('h1',): parts.append(f"\n# {inner.strip()}\n")
            elif n in ('h2',): parts.append(f"\n## {inner.strip()}\n")
            elif n in ('h3',): parts.append(f"\n### {inner.strip()}\n")
            elif n in ('h4',): parts.append(f"\n#### {inner.strip()}\n")
            elif n == 'p': parts.append(f"\n{inner.strip()}\n")
            elif n == 'li': parts.append(f"\n- {inner.strip()}")
            elif n in ('ul', 'ol'): parts.append(inner + "\n")
            elif n == 'pre':
                code_text = child.get_text()
                parts.append(f"\n```python\n{code_text}\n```\n")
            elif n == 'code' and child.parent and child.parent.name != 'pre':
                parts.append(f"`{child.get_text()}`")
            elif n in ('strong', 'b'): parts.append(f"**{inner}**")
            elif n in ('em', 'i'): parts.append(f"*{inner}*")
            elif n == 'hr': parts.append("\n---\n")
            elif n == 'br': parts.append("\n")
            elif n in ('script', 'style', 'nav', 'footer', 'header', 'aside'): pass
            else: parts.append(inner)
        else:
            parts.append(str(child))
    return ''.join(parts)

def fetch_and_parse(url):
    resp = requests.get(url, headers=HEADERS, timeout=30)
    resp.raise_for_status()
    soup = BeautifulSoup(resp.text, 'html.parser')
    # Remove noise elements
    for el in soup.select('script, style, nav, footer, header, aside, .alert'):
        el.decompose()
    main = soup.find('main') or soup.find('article') or soup.body
    md = node_to_md(main)
    # Collapse excessive blank lines
    md = re.sub(r'\n{4,}', '\n\n\n', md).strip()
    return md

def main():
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    # Create table if not exists
    cur.execute("""
        CREATE TABLE IF NOT EXISTS lecture_notes (
            id SERIAL PRIMARY KEY,
            lecture_number INTEGER NOT NULL UNIQUE,
            topic TEXT NOT NULL,
            content TEXT NOT NULL
        )
    """)
    conn.commit()

    for num, topic, url in LECTURES:
        print(f"Fetching Lecture {num}: {topic} ...", flush=True)
        try:
            content = fetch_and_parse(url)
            cur.execute(
                """INSERT INTO lecture_notes (lecture_number, topic, content)
                   VALUES (%s, %s, %s)
                   ON CONFLICT (lecture_number) DO UPDATE
                     SET topic = EXCLUDED.topic, content = EXCLUDED.content""",
                (num, topic, content)
            )
            conn.commit()
            print(f"  -> {len(content)} chars stored", flush=True)
        except Exception as e:
            print(f"  ERROR: {e}", file=sys.stderr, flush=True)

    cur.close()
    conn.close()
    print("Done!", flush=True)

if __name__ == '__main__':
    main()
