"""Regenerate the portfolio CV PDFs while preserving the existing visual system."""

from __future__ import annotations

import os
from pathlib import Path

from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = ROOT / "assets" / "docs"
PHOTO = ROOT / "assets" / "images" / "profilepicrmvbg.png"
PAGE_W, PAGE_H = A4
SIDEBAR_W = 166
CONTENT_X = 193
CONTENT_RIGHT = PAGE_W - 25
CONTENT_W = CONTENT_RIGHT - CONTENT_X

NAVY = HexColor("#102A43")
NAVY_ACCENT = HexColor("#173F5F")
BLUE = HexColor("#1D66A8")
LIGHT_BLUE = HexColor("#60A9D8")
BODY = HexColor("#243E5A")
MUTED = HexColor("#52677D")
PALE = HexColor("#F7FBFF")
PILL = HexColor("#214E70")

# Use one spacing scale throughout the CV. Values are points, matching ReportLab's
# coordinate system and keeping the layout easy to tune without one-off offsets.
SPACING = {
    "xs": 4,
    "sm": 8,
    "md": 12,
    "lg": 16,
    "xl": 24,
}


def register_fonts() -> tuple[str, str]:
    fonts_dir = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts"
    regular_path = fonts_dir / "arial.ttf"
    bold_path = fonts_dir / "arialbd.ttf"
    if regular_path.exists() and bold_path.exists():
        pdfmetrics.registerFont(TTFont("PortfolioArial", str(regular_path)))
        pdfmetrics.registerFont(TTFont("PortfolioArial-Bold", str(bold_path)))
        return "PortfolioArial", "PortfolioArial-Bold"
    return "Helvetica", "Helvetica-Bold"


REGULAR, BOLD = register_fonts()


PROJECTS = [
    {
        "title": "FinSightAI",
        "stack": "Python, Flask, MySQL, Power BI",
        "description": {
            "en": "Cleaned and forecast business data, delivering company-scoped analytics and exports.",
            "sq": "Pastrova dhe parashikova të dhëna biznesi, duke ofruar analiza dhe eksporte sipas kompanisë.",
        },
        "github": "https://github.com/adimemetii/finsightai",
        "live": "https://finsightai-3ea6.onrender.com/",
    },
    {
        "title": "MS Doors and Windows",
        "stack": "HTML, JavaScript, Netlify",
        "description": {
            "en": "Built a responsive corporate website for architectural products with performance-focused UI/UX.",
            "sq": "Ndërtova një faqe web korporative responsive për produkte arkitekturore me UI/UX performuese.",
        },
        "github": "https://github.com/adimemetii/MS-DOORS-WINDOWS",
        "live": "https://msdoorsandwindows.netlify.app",
    },
    {
        "title": "BioPackKos",
        "stack": "HTML, JavaScript, Netlify",
        "description": {
            "en": "Built a responsive corporate site and e-commerce catalog for eco-friendly packaging solutions.",
            "sq": "Ndërtova një faqe korporative responsive dhe katalog e-commerce për zgjidhje ekologjike paketimi.",
        },
        "github": "https://github.com/adimemetii/BioPackKos",
        "live": "https://biopackkos.com",
    },
    {
        "title": "CryptoVision",
        "stack": "Python, Flask, MySQL, Pandas, Plotly",
        "description": {
            "en": "Cleaned data, visualized market patterns, and supported time-aware forecasting.",
            "sq": "Pastrova të dhëna, vizualizova modelet e tregut dhe mbështeta parashikimin sipas kohës.",
        },
        "github": "https://github.com/adimemetii/cryptovision",
        "live": "https://cryptovision-235t.onrender.com",
    },
    {
        "title": "TEB-Banking-Financial-Analytics",
        "stack": "Python, Streamlit, Pandas, Plotly",
        "description": {
            "en": "Analyzed 2,687 financial records; Random Forest reduced held-out RMSE by 23.8% versus the mean baseline.",
            "sq": "Analizova 2,687 regjistrime financiare; Random Forest uli RMSE me 23.8% krahasuar me bazën mesatare.",
        },
        "github": "https://github.com/adimemetii/TEB-Banking-Financial-Analytics-Dashboard",
        "live": "https://tebbanking.streamlit.app/",
        "data": "https://datasphere.uni-pr.edu/per-kosove/",
    },
    {
        "title": "ChurnAI",
        "stack": "Python, XGBoost, Pandas",
        "description": {
            "en": "Built a churn workflow for analysis, model evaluation, and interactive customer scoring.",
            "sq": "Ndërtova një workflow për churn, analizë, vlerësim modeli dhe vlerësim interaktiv të klientëve.",
        },
        "github": "https://github.com/adimemetii/ChurnAI",
        "live": None,
    },
    {
        "title": "SafeCity-Analytics-Los-Angeles-Crime-Forecasting",
        "stack": "Python, XGBoost, Pandas",
        "description": {
            "en": "Analyzed Los Angeles crime trends and forecast monthly incidents for the next 12 months.",
            "sq": "Analizova trendet e krimit në Los Angeles dhe parashikova incidentet mujore për 12 muajt e ardhshëm.",
        },
        "github": "https://github.com/adimemetii/SafeCity-Analytics-Los-Angeles-Crime-Forecasting",
        "live": None,
    },
    {
        "title": "VitaConnect",
        "stack": "Civic Tech, Data Analytics",
        "description": {
            "en": "Built a civic platform for issue reporting, progress tracking, and municipal service improvement.",
            "sq": "Ndërtova një platformë civic tech për raportim problemesh, ndjekje progresi dhe përmirësim të shërbimeve publike.",
        },
        "github": "https://github.com/adimemetii/vitiaconnect",
        "live": "https://vitiaconnect.onrender.com",
    },
]


CONTENT = {
    "en": {
        "subtitle": "DATA SCIENCE INTERN",
        "location": "Pristina, Kosovo  |  Data Science and AI",
        "profile_title": "PROFILE",
        "profile": "Data Science Intern and Computer Engineering student focused on data analytics, machine learning, and practical AI. Uses Python, SQL, Pandas, BI tools, and model evaluation to turn data into clear insights. Completed Databricks Analytics Fundamentals accreditation and Generative AI training.",
        "experience": "EXPERIENCE",
        "role": "DATA SCIENCE INTERN, TECTIGON ACADEMY | August 2026 - Present",
        "experience_bullets": [
            "Prepared datasets for analysis with Python, Pandas, and SQL.",
            "Evaluated regression and classification models using model assessment techniques.",
            "Created Tableau and Microsoft Power BI visualizations and reports to communicate findings.",
            "Explored Generative AI, LLMs, RAG, and Responsible AI principles through practical exercises.",
        ],
        "achievement_bullets": [
            "Completed Databricks Analytics Fundamentals accreditation covering Lakehouse, Lakeflow, Metric Views, AI/BI Dashboards, and Genie.",
            "Completed Generative AI Fundamentals training.",
            "Received a professional reference from Tectigon Academy.",
            "Completed For Programmers - Full Stack Web Development training.",
        ],
        "education": "EDUCATION",
        "university": "University of Prishtina",
        "faculty": "Faculty of Electrical and Computer Engineering (FIEK)",
        "department": "Department: Computer and Software Engineering",
        "program": "Program: Data Science and AI",
        "current": "Currently studying",
        "projects": "SELECTED PROJECTS",
        "certifications": "CERTIFICATIONS & TRAINING",
        "certification_items": [
            "Intermediate Machine Learning - Kaggle",
            "Analytics Fundamentals - Databricks",
            "Generative AI Fundamentals - Databricks",
            "Introduction to Machine Learning - Kaggle",
            "Python & Data Science - Tectigon Academy",
            "Introduction to Data Science - Cisco",
            "PCAP: Programming Essentials in Python - Cisco / NDG",
            "Linux Unhatched - Cisco / NDG",
            "For Programmers - Full Stack Web Development",
        ],
        "skills": "TECHNICAL SKILLS",
        "skill_groups": [
            ("Languages", "Python, SQL"),
            ("Tools", "Git, GitHub, VS Code, Excel"),
            ("Platforms", "Flask, FastAPI, Streamlit, Tableau, Microsoft Power BI, MySQL"),
            ("Libraries", "Pandas, NumPy, Scikit-Learn, XGBoost"),
            ("Concepts", "Data Cleaning, Data Preparation, EDA, Regression, Classification, Feature Engineering, Model Evaluation"),
            ("AI & Databricks", "LLM, RAG, AI Agents, Responsible AI, Lakehouse, Lakeflow, Metric Views, AI/BI Dashboards, Genie"),
        ],
        "portfolio_links": "PORTFOLIO LINKS",
        "data_source": "Data source: UP Datasphere",
        "contact": "CONTACT",
        "languages": "LANGUAGES",
        "core": "CORE STRENGTHS",
        "language_items": [("Albanian", "Native / Excellent proficiency"), ("English", "Fluent / Excellent proficiency")],
        "core_items": ["Python", "SQL", "Pandas", "ML", "Power BI", "Tableau", "Databricks", "LLM / RAG"],
        "footer": "Adi Memeti  |  DATA SCIENCE INTERN",
    },
    "sq": {
        "subtitle": "PRAKTIKANT I DATA SCIENCE",
        "location": "Prishtinë, Kosovë  |  Shkenca e të Dhënave dhe AI",
        "profile_title": "PROFILI",
        "profile": "Student i Inxhinierisë Kompjuterike dhe praktikant i Shkencës së të Dhënave, me fokus në analitikë, machine learning dhe AI. Përdor Python, SQL, Pandas dhe mjete BI për t'i kthyer të dhënat në njohuri të qarta. Kam përfunduar akreditimin Databricks Analytics Fundamentals dhe trajnimin Generative AI.",
        "experience": "PËRVOJA",
        "role": "DATA SCIENCE INTERN, TECTIGON ACADEMY | Gusht 2026 - Tani",
        "experience_bullets": [
            "Përgatita dataset-e për analizë me Python, Pandas dhe SQL.",
            "Vlerësova modele regresioni dhe klasifikimi duke përdorur teknika të vlerësimit.",
            "Krijova vizualizime dhe raporte në Tableau dhe Microsoft Power BI për të komunikuar gjetjet.",
            "Eksplorova Generative AI, LLM, RAG dhe parimet e Responsible AI përmes ushtrimeve praktike.",
        ],
        "achievement_bullets": [
            "Përfundova akreditimin Databricks Analytics Fundamentals mbi Lakehouse, Lakeflow, Metric Views, AI/BI Dashboards dhe Genie.",
            "Përfundova trajnimin Generative AI Fundamentals.",
            "Mora referencë profesionale nga Tectigon Academy.",
            "Përfundova trajnimin Për Programera - Full Stack Web Development.",
        ],
        "education": "ARSIMI",
        "university": "Universiteti i Prishtinës",
        "faculty": "Fakulteti i Inxhinierisë Elektrike dhe Kompjuterike (FIEK)",
        "department": "Departamenti: Inxhinieri Kompjuterike dhe Softuerike",
        "program": "Programi: Shkenca e të Dhënave dhe AI",
        "current": "Aktualisht duke studiuar",
        "projects": "PROJEKTET E ZGJEDHURA",
        "certifications": "CERTIFIKIME & TRAJNIME",
        "certification_items": [
            "Intermediate Machine Learning - Kaggle",
            "Analytics Fundamentals - Databricks",
            "Generative AI Fundamentals - Databricks",
            "Introduction to Machine Learning - Kaggle",
            "Python & Data Science - Tectigon Academy",
            "Introduction to Data Science - Cisco",
            "PCAP: Programming Essentials in Python - Cisco / NDG",
            "Linux Unhatched - Cisco / NDG",
            "Për Programera - Full Stack Web Development",
        ],
        "skills": "AFTËSITË TEKNIKE",
        "skill_groups": [
            ("Gjuhë", "Python, SQL"),
            ("Mjete", "Git, GitHub, VS Code, Excel"),
            ("Platforma", "Flask, FastAPI, Streamlit, Tableau, Microsoft Power BI, MySQL"),
            ("Biblioteka", "Pandas, NumPy, Scikit-Learn, XGBoost"),
            ("Koncepte", "Data Cleaning, Data Preparation, EDA, Regression, Classification, Feature Engineering, Model Evaluation"),
            ("AI & Databricks", "LLM, RAG, AI Agents, Responsible AI, Lakehouse, Lakeflow, Metric Views, AI/BI Dashboards, Genie"),
        ],
        "portfolio_links": "LIDHJET E PORTFOLIOS",
        "data_source": "Burimi i të dhënave: UP Datasphere",
        "contact": "KONTAKTI",
        "languages": "GJUHËT",
        "core": "PIKAT KRYESORE",
        "language_items": [("Shqip", "Gjuhë amtare / Njohuri të shkëlqyera"), ("Anglisht", "Rrjedhshëm / Njohuri të shkëlqyera")],
        "core_items": ["Python", "SQL", "Pandas", "ML", "Power BI", "Tableau", "Databricks", "LLM / RAG"],
        "footer": "Adi Memeti  |  PRAKTIKANT I DATA SCIENCE",
    },
}


def wrap_text(text: str, font: str, size: float, width: float) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if not current or pdfmetrics.stringWidth(candidate, font, size) <= width:
            current = candidate
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines or [""]


def draw_lines(c: canvas.Canvas, text: str, x: float, y_top: float, width: float, *, font: str = REGULAR, size: float = 8.35, leading: float = 11.4, color=BODY, bullet: str | None = None) -> float:
    bullet_indent = SPACING["sm"] + 2 if bullet else 0
    text_x = x + bullet_indent
    lines = wrap_text(text, font, size, width - bullet_indent)
    c.setFont(font, size)
    c.setFillColor(color)
    y = y_top
    for index, line in enumerate(lines):
        if bullet and index == 0:
            c.drawString(x, PAGE_H - y - size, bullet)
        c.drawString(text_x, PAGE_H - y - size, line)
        y += leading
    return y


def draw_centered_lines(c: canvas.Canvas, text: str, x: float, y_top: float, width: float, *, font: str = REGULAR, size: float = 7.75, leading: float = 10.1, color=BODY) -> float:
    lines = wrap_text(text, font, size, width)
    c.setFont(font, size)
    c.setFillColor(color)
    y = y_top
    for line in lines:
        line_width = pdfmetrics.stringWidth(line, font, size)
        c.drawString(x + max(0, (width - line_width) / 2), PAGE_H - y - size, line)
        y += leading
    return y


def draw_section(c: canvas.Canvas, title: str, y_top: float) -> float:
    c.setFont(BOLD, 10.8)
    c.setFillColor(BLUE)
    c.drawString(CONTENT_X, PAGE_H - y_top - 10.8, title)
    c.setStrokeColor(BLUE)
    c.setLineWidth(0.8)
    line_offset = SPACING["sm"]
    c.line(CONTENT_X, PAGE_H - y_top - 10.8 - line_offset, CONTENT_RIGHT, PAGE_H - y_top - 10.8 - line_offset)
    return y_top + 10.8 + line_offset + SPACING["sm"]


def draw_section_box(c: canvas.Canvas, title: str, x: float, right: float, y_top: float, *, size: float = 9.3, after_gap: float = SPACING["sm"], center_title: bool = False) -> float:
    c.setFont(BOLD, size)
    c.setFillColor(BLUE)
    title_width = pdfmetrics.stringWidth(title, BOLD, size)
    title_x = x + max(0, (right - x - title_width) / 2) if center_title else x
    c.drawString(title_x, PAGE_H - y_top - size, title)
    c.setStrokeColor(BLUE)
    c.setLineWidth(0.65)
    line_offset = SPACING["xs"]
    c.line(x, PAGE_H - y_top - size - line_offset, right, PAGE_H - y_top - size - line_offset)
    return y_top + size + line_offset + after_gap


def draw_sidebar(c: canvas.Canvas, data: dict[str, object]) -> None:
    c.setFillColor(NAVY)
    c.rect(0, 0, SIDEBAR_W, PAGE_H, fill=1, stroke=0)
    c.setFillColor(NAVY_ACCENT)
    c.rect(0, PAGE_H - 8, SIDEBAR_W, 8, fill=1, stroke=0)

    center_x = 83
    center_y = PAGE_H - 96
    c.setFillColor(PALE)
    c.circle(center_x, center_y, 56, fill=1, stroke=0)
    c.setStrokeColor(HexColor("#8CC8ED"))
    c.setLineWidth(1.5)
    c.circle(center_x, center_y, 56, fill=0, stroke=1)
    c.drawImage(ImageReader(str(PHOTO)), center_x - 56, center_y - 56, width=112, height=112, mask="auto", preserveAspectRatio=True)

    def side_section(
        title: str,
        top: float,
        content: list[tuple[str, str]] | list[str],
        pills: bool = False,
        simple: bool = False,
        bullets: bool = False,
        font_size: float = 7.5,
        leading: float = 10,
    ) -> float:
        c.setFont(BOLD, 8.6)
        c.setFillColor(PALE)
        c.drawString(20, PAGE_H - top - 8.6, title)
        c.setStrokeColor(LIGHT_BLUE)
        c.setLineWidth(0.6)
        line_y = top + 8.6 + SPACING["xs"]
        c.line(20, PAGE_H - line_y, 146, PAGE_H - line_y)
        y = line_y + SPACING["sm"]
        if pills:
            x = 20
            for item in content:
                label = str(item)
                pill_w = pdfmetrics.stringWidth(label, BOLD, 7.0) + 14
                if x + pill_w > 146:
                    x = 20
                    y += SPACING["lg"] + SPACING["xs"]
                c.setFillColor(PILL)
                c.setStrokeColor(LIGHT_BLUE)
                c.roundRect(x, PAGE_H - y - 17, pill_w, 17, 4, fill=1, stroke=1)
                c.setFont(BOLD, 7.0)
                c.setFillColor(white)
                c.drawString(x + 7, PAGE_H - y - 12, label)
                x += pill_w + 5
            return y + 17
        if simple:
            for item in content:
                y = draw_lines(c, str(item), 20, y, 126, font=REGULAR, size=font_size, leading=leading, color=PALE, bullet="-" if bullets else None)
                y += SPACING["xs"] if bullets else SPACING["sm"]
            return y
        for heading, detail in content:
            c.setFont(BOLD, 8.0)
            c.setFillColor(PALE)
            c.drawString(20, PAGE_H - y - 8, heading)
            y += 14
            y = draw_lines(c, detail, 20, y, 126, font=REGULAR, size=7.5, leading=10, color=PALE)
            y += SPACING["sm"]
        return y

    contact_top = 174
    contact_start = contact_top + 8.6 + SPACING["xs"] + SPACING["sm"]
    contact_bottom = side_section(str(data["contact"]), contact_top, ["+383 48 240 869", "adimemeti97@gmail.com", "LinkedIn", "GitHub"], simple=True)
    # Add clickable sidebar contact links without changing the visual text.
    for index, url in enumerate([
        None,
        "mailto:adimemeti97@gmail.com",
        "https://www.linkedin.com/in/adi-memeti-880b31237/",
        "https://github.com/adimemetii",
    ]):
        if url:
            item_top = contact_start + index * (10 + SPACING["sm"])
            c.linkURL(url, (20, PAGE_H - item_top - 11, 146, PAGE_H - item_top + 1), relative=0)
    languages_top = contact_bottom + SPACING["lg"]
    languages_bottom = side_section(str(data["languages"]), languages_top, data["language_items"])
    core_top = languages_bottom + SPACING["lg"]
    core_bottom = side_section(str(data["core"]), core_top, data["core_items"], pills=True)
    certifications_top = core_bottom + SPACING["lg"]
    side_section(
        str(data["certifications"]),
        certifications_top,
        data["certification_items"],
        simple=True,
        bullets=True,
        font_size=5.8,
        leading=6.8,
    )

    c.setStrokeColor(LIGHT_BLUE)
    c.setLineWidth(0.6)
    c.line(20, 48, 146, 48)
    c.setFont(REGULAR, 7.2)
    c.setFillColor(PALE)
    c.drawString(20, 34, "Data Science  |  AI")


def draw_header(c: canvas.Canvas, data: dict[str, object]) -> float:
    header_top = SPACING["lg"]
    subtitle_top = header_top + 25 + SPACING["sm"]
    location_top = subtitle_top + 11.5 + SPACING["sm"]
    contact_top = location_top + 8.25 + SPACING["sm"]
    rule_top = contact_top + 7.75 + SPACING["sm"]

    c.setFont(BOLD, 25)
    c.setFillColor(BODY)
    c.drawString(CONTENT_X, PAGE_H - header_top - 25, "ADI MEMETI")
    c.setFont(BOLD, 11.5)
    c.setFillColor(BLUE)
    c.drawString(CONTENT_X, PAGE_H - subtitle_top - 11.5, str(data["subtitle"]))
    c.setFont(REGULAR, 8.25)
    c.setFillColor(MUTED)
    c.drawString(CONTENT_X, PAGE_H - location_top - 8.25, str(data["location"]))
    c.setFont(REGULAR, 7.75)
    c.setFillColor(BLUE)
    c.drawString(CONTENT_X, PAGE_H - contact_top - 7.75, "+383 48 240 869")
    c.drawString(CONTENT_X + 104, PAGE_H - contact_top - 7.75, "adimemeti97@gmail.com")
    c.drawString(CONTENT_X + 250, PAGE_H - contact_top - 7.75, "LinkedIn")
    c.drawString(CONTENT_X + 302, PAGE_H - contact_top - 7.75, "GitHub")
    c.linkURL("mailto:adimemeti97@gmail.com", (CONTENT_X + 104, PAGE_H - contact_top - 10, CONTENT_X + 220, PAGE_H - contact_top + 2), relative=0)
    c.linkURL("https://www.linkedin.com/in/adi-memeti-880b31237/", (CONTENT_X + 250, PAGE_H - contact_top - 10, CONTENT_X + 294, PAGE_H - contact_top + 2), relative=0)
    c.linkURL("https://github.com/adimemetii", (CONTENT_X + 302, PAGE_H - contact_top - 10, CONTENT_X + 345, PAGE_H - contact_top + 2), relative=0)
    c.setStrokeColor(BLUE)
    c.setLineWidth(1.1)
    c.line(CONTENT_X, PAGE_H - rule_top, CONTENT_RIGHT, PAGE_H - rule_top)
    return rule_top + SPACING["md"]


def draw_project_card(c: canvas.Canvas, project: dict[str, object], data: dict[str, object], x: float, y_top: float, width: float) -> float:
    language = "en" if data["subtitle"].startswith("DATA") else "sq"
    title_size = 7.1
    title_leading = 7.8
    stack_size = 6.35
    stack_leading = 7.1
    description_size = 6.5
    description_leading = 7.6
    link_size = 6.35

    y = y_top
    c.setFont(BOLD, title_size)
    c.setFillColor(BODY)
    for line in wrap_text(str(project["title"]), BOLD, title_size, width):
        c.drawString(x, PAGE_H - y - title_size, line)
        y += title_leading

    y += SPACING["xs"]
    c.setFont(BOLD, stack_size)
    c.setFillColor(BLUE)
    for line in wrap_text(f"Stack: {project['stack']}", BOLD, stack_size, width):
        c.drawString(x, PAGE_H - y - stack_size, line)
        y += stack_leading

    y += SPACING["xs"]
    y = draw_lines(c, str(project["description"][language]), x, y, width, size=description_size, leading=description_leading)
    y += SPACING["xs"]

    c.setFont(BOLD, link_size)
    c.setFillColor(BLUE)
    link_y = y
    github_label = "GitHub"
    c.drawString(x, PAGE_H - link_y - link_size, github_label)
    github_width = pdfmetrics.stringWidth(github_label, BOLD, link_size)
    c.linkURL(project["github"], (x, PAGE_H - link_y - 8, x + github_width, PAGE_H - link_y + 2), relative=0)
    next_x = x + github_width + SPACING["sm"]
    if project.get("live"):
        live_label = "Live Demo"
        c.drawString(next_x, PAGE_H - link_y - link_size, live_label)
        live_width = pdfmetrics.stringWidth(live_label, BOLD, link_size)
        c.linkURL(project["live"], (next_x, PAGE_H - link_y - 8, next_x + live_width, PAGE_H - link_y + 2), relative=0)
    y += link_size + SPACING["xs"]
    if project.get("data"):
        label = str(data["data_source"])
        c.setFont(REGULAR, 6.2)
        c.drawString(x, PAGE_H - y - 6.2, label)
        c.linkURL(project["data"], (x, PAGE_H - y - 8, x + width, PAGE_H - y + 1), relative=0)
        y += 6.2
    return y


def draw_projects_grid(c: canvas.Canvas, data: dict[str, object], y_top: float) -> float:
    y = draw_section_box(c, str(data["projects"]), CONTENT_X, CONTENT_RIGHT, y_top, size=9.1)
    col_gap = SPACING["lg"]
    col_w = (CONTENT_W - col_gap) / 2
    for row_start in range(0, len(PROJECTS), 2):
        row_top = y
        row_bottoms = []
        for col in range(2):
            index = row_start + col
            if index >= len(PROJECTS):
                continue
            x = CONTENT_X + col * (col_w + col_gap)
            row_bottoms.append(draw_project_card(c, PROJECTS[index], data, x, row_top, col_w))
        y = max(row_bottoms) + SPACING["sm"]
    return y


def draw_page_one(c: canvas.Canvas, data: dict[str, object]) -> None:
    draw_sidebar(c, data)
    y = draw_header(c, data)
    y = draw_section_box(c, str(data["profile_title"]), CONTENT_X, CONTENT_RIGHT, y, size=9.5, center_title=True)
    y = draw_centered_lines(c, str(data["profile"]), CONTENT_X, y, CONTENT_W, size=7.75, leading=10.1) + SPACING["md"]

    column_gap = SPACING["lg"]
    left_width = 238
    left_x = CONTENT_X
    left_right = left_x + left_width
    right_x = left_right + column_gap
    right_width = CONTENT_RIGHT - right_x
    left_y = y
    right_y = y

    left_y = draw_section_box(c, str(data["experience"]), left_x, left_right, left_y)
    left_y = draw_lines(c, str(data["role"]), left_x, left_y, left_width, font=BOLD, size=7.35, leading=8.8) + SPACING["sm"]
    for bullet in data["experience_bullets"]:
        left_y = draw_lines(c, bullet, left_x, left_y, left_width, size=7.05, leading=8.4, bullet="-") + SPACING["xs"]

    left_y += SPACING["md"]
    left_y = draw_section_box(c, str(data["education"]), left_x, left_right, left_y)
    left_y = draw_lines(c, str(data["university"]), left_x, left_y, left_width, font=BOLD, size=7.1, leading=8.8)
    left_y += SPACING["xs"]
    left_y = draw_lines(c, str(data["faculty"]), left_x, left_y, left_width, size=7.0, leading=8.4)
    left_y += SPACING["xs"]
    left_y = draw_lines(c, str(data["department"]), left_x, left_y, left_width, size=7.0, leading=8.4)
    left_y += SPACING["xs"]
    left_y = draw_lines(c, str(data["program"]), left_x, left_y, left_width, size=7.0, leading=8.4)
    left_y += SPACING["xs"]
    left_y = draw_lines(c, str(data["current"]), left_x, left_y, left_width, font=BOLD, size=6.95, leading=8.2, color=BLUE) + SPACING["md"]

    left_y = draw_section_box(c, "ACHIEVEMENTS" if data["subtitle"].startswith("DATA") else "ARRITJET", left_x, left_right, left_y, size=9.1)
    for bullet in data["achievement_bullets"]:
        left_y = draw_lines(c, bullet, left_x, left_y, left_width, size=6.75, leading=8.0, bullet="-") + SPACING["xs"]

    right_y = draw_section_box(c, str(data["skills"]), right_x, CONTENT_RIGHT, right_y)
    for title, items in data["skill_groups"]:
        c.setFont(BOLD, 6.95)
        c.setFillColor(BODY)
        c.drawString(right_x, PAGE_H - right_y - 6.95, title)
        right_y += 6.95 + SPACING["xs"]
        right_y = draw_lines(c, items, right_x, right_y, right_width, size=6.15, leading=7.6) + SPACING["xs"]

    draw_projects_grid(c, data, max(left_y, right_y) + SPACING["md"])
    draw_footer(c, data)


def draw_page_two(c: canvas.Canvas, data: dict[str, object]) -> None:
    draw_sidebar(c, data)
    y = 30
    y = draw_section(c, str(data["certifications"]), y)
    for item in data["certification_items"]:
        y = draw_lines(c, item, CONTENT_X, y, CONTENT_W, size=8.25, leading=14, bullet="-") + 1
    y += 14
    y = draw_section(c, str(data["skills"]), y)
    col_gap = 22
    col_w = (CONTENT_W - col_gap) / 2
    blocks = data["skill_groups"]
    row_y = y
    for index, (title, items) in enumerate(blocks):
        row, col = divmod(index, 2)
        if col == 0 and index > 0:
            row_y += 59
        x = CONTENT_X + col * (col_w + col_gap)
        top = row_y
        c.setFont(BOLD, 8.2)
        c.setFillColor(BLUE)
        c.drawString(x, PAGE_H - top - 8.2, title)
        draw_lines(c, items, x, top + 14, col_w, size=7.7, leading=9.8)
    y_after_skills = row_y + 59
    y = draw_section(c, str(data["portfolio_links"]), y_after_skills + 9)
    col_w = (CONTENT_W - col_gap) / 2
    for index, project in enumerate(PROJECTS):
        row, col = divmod(index, 2)
        x = CONTENT_X + col * (col_w + col_gap)
        top = y + row * 31
        c.setFont(BOLD, 7.7)
        c.setFillColor(BODY)
        c.drawString(x, PAGE_H - top - 7.7, project["title"])
        c.setFont(REGULAR, 6.8)
        c.setFillColor(BLUE)
        c.drawString(x, PAGE_H - top - 18, "GitHub  |  Live Demo")
        c.linkURL(project["github"], (x, PAGE_H - top - 19.5, x + 28, PAGE_H - top - 9), relative=0)
        if project.get("live"):
            c.linkURL(project["live"], (x + 40, PAGE_H - top - 19.5, x + 95, PAGE_H - top - 9), relative=0)
    draw_footer(c, data)


def draw_footer(c: canvas.Canvas, data: dict[str, object]) -> None:
    c.setStrokeColor(BLUE)
    c.setLineWidth(0.8)
    c.line(CONTENT_X, 25, CONTENT_RIGHT, 25)
    c.setFont(REGULAR, 7.2)
    c.setFillColor(MUTED)
    c.drawString(CONTENT_X, 12, str(data["footer"]))


def build_pdf(language: str, output_path: Path) -> None:
    data = CONTENT[language]
    pdf = canvas.Canvas(str(output_path), pagesize=A4, pageCompression=1)
    pdf.setTitle("Adi Memeti - English CV" if language == "en" else "Adi Memeti - CV Shqip")
    pdf.setAuthor("Adi Memeti")
    draw_page_one(pdf, data)
    pdf.save()


if __name__ == "__main__":
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    build_pdf("en", OUTPUT_DIR / "Adi_Memeti_CV_English.pdf")
    build_pdf("sq", OUTPUT_DIR / "Adi_Memeti_CV_Shqip.pdf")
    print("Generated English and Shqip CV PDFs.")
