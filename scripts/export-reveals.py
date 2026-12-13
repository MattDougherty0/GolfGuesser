"""Export the rendered gallery as a portable, script-free review file."""
import base64
import os
from html import escape
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base = os.getenv("GOLF_URL", "http://127.0.0.1:3000")
out = Path("docs/GolfGuessr-Reveals.html")
style = """
*{box-sizing:border-box}
body{background:#0b1017;color:#f6faff;font:16px/1.5 system-ui;margin:0 auto;padding:24px 5%;max-width:1140px}
header{border-bottom:1px solid #26303a;padding-bottom:16px;font-weight:900;font-size:22px;letter-spacing:-1px}
header span,summary:after{color:#63d7ff}
h1,h2{letter-spacing:-.05em;line-height:1.08}h1{font-size:clamp(32px,5vw,52px)}
h2{font-size:32px;margin:0}h3{margin:0 0 14px}
p{color:#c6d4e2;margin:10px 0 18px}
nav{display:flex;flex-wrap:wrap;gap:8px;margin:30px 0}
input{position:absolute;opacity:0;width:1px;height:1px}
label{padding:10px 15px;border-radius:24px;background:#182836;font-weight:650;font-size:14px;cursor:pointer}
section{display:none;grid-template-columns:1fr 1fr;gap:4%}
img{width:100%;border-radius:14px}
details{border-top:1px solid #2d4354}
summary{display:flex;cursor:pointer;justify-content:space-between;padding:16px 0;gap:10px;font-weight:600;align-items:center}
summary:after{content:"+";font-size:22px}details[open] summary:after{content:"−"}
small{display:block;color:#9cb4c9;margin-bottom:16px}
footer{margin-top:28px;border-top:1px solid #26303a;padding-top:20px}
@media(max-width:760px){section{grid-template-columns:1fr;gap:16px}}
"""
buttons, labels, sections = [], [], []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"))
    page = browser.new_page(viewport={"width": 1280, "height": 880})
    page.goto(base + "/statmuse/reveals")
    for i in [1, 0, 2, 3, 4]:
        button = page.locator(".gg-venues button").nth(i)
        button.click()
        expect(page.locator(".course-marker")).to_have_count(2)
        expect(page.locator(".leaflet-overlay-pane svg path").first).to_be_attached()
        page.add_style_tag(content=".leaflet-control-zoom{display:none!important}")
        name = escape(button.inner_text())
        title = escape(page.locator("h2").inner_text())
        subtitle = escape(page.locator("section > div > p").inner_text())
        questions = page.locator(".gg-questions").evaluate("""node => {
          const copy = node.cloneNode(true);
          copy.querySelector('a').remove();
          return copy.outerHTML;
        }""")
        picture = base64.b64encode(page.locator(".leaflet-container").screenshot()).decode()
        buttons.append(f'<input name="course" type="radio" id="c{i}" aria-label="{name}" {"checked" if i == 1 else ""}>')
        labels.append(f'<label for="c{i}">{name}</label>')
        style += f"""#c{i}:checked ~ nav label[for=c{i}]{{background:#63d7ff;color:#071523}}
#c{i}:focus-visible ~ nav label[for=c{i}]{{outline:2px solid white}}
#c{i}:checked ~ #s{i}{{display:grid}}\n"""
        sections.append(f'<section id="s{i}"><div><h2>{title}</h2><p>{subtitle}</p><img alt="Sample pin and course at {title}" src="data:image/png;base64,{picture}"></div>{questions}</section>')
    browser.close()

out.write_text(f"""<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>GolfGuessr · Course reveals</title><style>{style}</style>
<header>StatMuse <span>Golf</span></header>
<h1>Course reveals</h1>
<p>Choose a course and open a question to see what a player can explore after a guess.</p>
{''.join(buttons)}<nav>{''.join(labels)}</nav>
{''.join(sections)}
<footer><small>GolfGuessr · Offline concept review · Sample pins and static maps · Answers from local CourseMuse cards. No live queries or account access.</small></footer></html>
""", encoding="utf-8")
