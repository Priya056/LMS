#!/usr/bin/env python3
"""Fetch CS50 AI lecture notes and insert into PostgreSQL."""
import os, sys, re
import requests
from bs4 import BeautifulSoup
import psycopg2

DATABASE_URL = os.environ.get("DATABASE_URL", "")
if not DATABASE_URL:
    print("DATABASE_URL not set", file=sys.stderr); sys.exit(1)

LECTURES = [
    (0, "Search",              "https://cs50.harvard.edu/ai/2024/notes/0/"),
    (1, "Knowledge",           "https://cs50.harvard.edu/ai/2024/notes/1/"),
    (2, "Uncertainty",         "https://cs50.harvard.edu/ai/2024/notes/2/"),
    (3, "Optimization",        "https://cs50.harvard.edu/ai/2024/notes/3/"),
    (4, "Learning",            "https://cs50.harvard.edu/ai/2024/notes/4/"),
    (5, "Neural Networks",     "https://cs50.harvard.edu/ai/2024/notes/5/"),
    (6, "Language",            "https://cs50.harvard.edu/ai/2024/notes/6/"),
]
HEADERS = {"User-Agent": "Mozilla/5.0"}

def node_to_md(tag):
    if isinstance(tag, str):
        return tag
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
    for el in soup.select('script, style, nav, footer, header, aside, .alert'):
        el.decompose()
    main = soup.find('main') or soup.find('article') or soup.body
    md = node_to_md(main)
    return re.sub(r'\n{4,}', '\n\n\n', md).strip()

def main():
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    # Ensure course column exists and update existing rows to cs50p
    cur.execute("ALTER TABLE lecture_notes ADD COLUMN IF NOT EXISTS course TEXT NOT NULL DEFAULT 'cs50p'")
    cur.execute("UPDATE lecture_notes SET course = 'cs50p' WHERE course = ''")
    conn.commit()

    # Drop the old unique constraint on lecture_number alone if it exists
    cur.execute("""
        DO $$ BEGIN
            ALTER TABLE lecture_notes DROP CONSTRAINT IF EXISTS lecture_notes_lecture_number_key;
        EXCEPTION WHEN others THEN NULL;
        END $$;
    """)
    conn.commit()

    for num, topic, url in LECTURES:
        print(f"Fetching AI Lecture {num}: {topic} ...", flush=True)
        try:
            content = fetch_and_parse(url)
            cur.execute(
                """INSERT INTO lecture_notes (course, lecture_number, topic, content)
                   VALUES (%s, %s, %s, %s)
                   ON CONFLICT (course, lecture_number) DO UPDATE
                     SET topic = EXCLUDED.topic, content = EXCLUDED.content""",
                ('cs50ai', num, topic, content)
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
