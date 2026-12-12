"""Build 04_lofi_prototype.docx matching sibling deliverable formatting."""
from __future__ import annotations

import shutil
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor
from docx.oxml import OxmlElement

ROOT = Path(r"c:\Users\WICCANO_FLEXSIM\Desktop\entregaveis")
TEMPLATE = ROOT / "03_Requirements_and_Business_Rules.docx"
OUT = ROOT / "04_lofi_prototype.docx"
SHOTS = Path(
    r"c:\Users\WICCANO_FLEXSIM\Desktop\entregaveis\chemical-injection-prototype\docs\screenshots"
)


def clear_body(doc: Document) -> None:
    body = doc.element.body
    for child in list(body):
        if child.tag == qn("w:sectPr"):
            continue
        body.remove(child)


def set_run_font(run, size_pt: float | None = None, bold: bool | None = None, color: RGBColor | None = None):
    run.font.name = "Aptos"
    r = run._element
    rPr = r.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.append(rFonts)
    rFonts.set(qn("w:ascii"), "Aptos")
    rFonts.set(qn("w:hAnsi"), "Aptos")
    rFonts.set(qn("w:eastAsia"), "Aptos")
    if size_pt is not None:
        run.font.size = Pt(size_pt)
    if bold is not None:
        run.font.bold = bold
    if color is not None:
        run.font.color.rgb = color


def add_title(doc: Document, text: str) -> None:
    p = doc.add_paragraph(text, style="Title")
    for r in p.runs:
        set_run_font(r, size_pt=24, bold=True, color=RGBColor(0, 0, 0))


def add_project_line(doc: Document) -> None:
    p = doc.add_paragraph()
    run = p.add_run("Project: Chemical Injection Equipment Management System")
    set_run_font(run, size_pt=10, bold=True, color=RGBColor(0x2D, 0x37, 0x41))


def add_h1(doc: Document, text: str) -> None:
    p = doc.add_paragraph(text, style="Heading 1")
    for r in p.runs:
        set_run_font(r, size_pt=16, bold=True, color=RGBColor(0, 0, 0))


def add_h2(doc: Document, text: str) -> None:
    p = doc.add_paragraph(text, style="Heading 2")
    for r in p.runs:
        set_run_font(r, size_pt=11, bold=True, color=RGBColor(0, 0, 0))


def add_h3(doc: Document, text: str) -> None:
    p = doc.add_paragraph(text, style="Heading 3")
    for r in p.runs:
        set_run_font(r, bold=True, color=RGBColor(0x4F, 0x81, 0xBD))


def add_body(doc: Document, text: str, justify: bool = True) -> None:
    p = doc.add_paragraph(text, style="Normal")
    if justify:
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    for r in p.runs:
        set_run_font(r, size_pt=9, color=RGBColor(0x2D, 0x37, 0x41))


def add_hyperlink(paragraph, text: str, url: str) -> None:
    """Append a clickable hyperlink run to an existing paragraph."""
    part = paragraph.part
    r_id = part.relate_to(
        url,
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
        is_external=True,
    )
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), r_id)

    new_run = OxmlElement("w:r")
    rPr = OxmlElement("w:rPr")

    rFonts = OxmlElement("w:rFonts")
    rFonts.set(qn("w:ascii"), "Aptos")
    rFonts.set(qn("w:hAnsi"), "Aptos")
    rFonts.set(qn("w:eastAsia"), "Aptos")
    rPr.append(rFonts)

    color = OxmlElement("w:color")
    color.set(qn("w:val"), "0563C1")
    rPr.append(color)

    u = OxmlElement("w:u")
    u.set(qn("w:val"), "single")
    rPr.append(u)

    sz = OxmlElement("w:sz")
    sz.set(qn("w:val"), "18")  # 9pt
    rPr.append(sz)
    szCs = OxmlElement("w:szCs")
    szCs.set(qn("w:val"), "18")
    rPr.append(szCs)

    new_run.append(rPr)
    text_elem = OxmlElement("w:t")
    text_elem.text = text
    new_run.append(text_elem)
    hyperlink.append(new_run)
    paragraph._p.append(hyperlink)


def add_body_with_link(
    doc: Document,
    before: str,
    link_text: str,
    url: str,
    after: str = "",
    justify: bool = True,
) -> None:
    p = doc.add_paragraph(style="Normal")
    if justify:
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    if before:
        run = p.add_run(before)
        set_run_font(run, size_pt=9, color=RGBColor(0x2D, 0x37, 0x41))
    add_hyperlink(p, link_text, url)
    if after:
        run = p.add_run(after)
        set_run_font(run, size_pt=9, color=RGBColor(0x2D, 0x37, 0x41))


def add_muted(doc: Document, text: str) -> None:
    p = doc.add_paragraph(text, style="Normal")
    for r in p.runs:
        set_run_font(r, size_pt=8.5, color=RGBColor(0x5F, 0x69, 0x73))


def add_bullet(doc: Document, text: str) -> None:
    p = doc.add_paragraph(text, style="List Bullet")
    for r in p.runs:
        set_run_font(r, size_pt=9, color=RGBColor(0x2D, 0x37, 0x41))


def add_caption(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    run = p.add_run(text)
    set_run_font(run, size_pt=8.5, color=RGBColor(0x5F, 0x69, 0x73))


def add_screenshot(doc: Document, filename: str, width_inches: float = 6.1) -> None:
    path = SHOTS / filename
    if not path.exists():
        add_muted(doc, f"[Missing screenshot: {filename}]")
        return
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run()
    run.add_picture(str(path), width=Inches(width_inches))


def add_screen_block(doc: Document, title: str, image: str, explanation: str, note: str | None = None) -> None:
    add_h3(doc, title)
    if note:
        add_muted(doc, note)
    add_screenshot(doc, image)
    add_caption(doc, explanation)


def build() -> None:
    shutil.copyfile(TEMPLATE, OUT)
    doc = Document(str(OUT))
    clear_body(doc)

    # Page setup already copied from template
    add_title(doc, "Lo-Fi Prototype and Navigation Flows")
    add_project_line(doc)

    # Document Purpose
    add_h1(doc, "Document Purpose")
    add_body(
        doc,
        "This document presents the low-fidelity navigable prototype prepared for the Chemical Injection Equipment Management System specification. It explains the purpose of the prototype, summarizes the demo roles available in the interface, and illustrates the principal screens and navigation paths used to demonstrate the proposed solution.",
    )
    add_body(
        doc,
        "The prototype is a front-end demonstration only. It uses fictional mock data, does not connect to live industrial systems or customer environments, and is intended to make the requirements and business rules tangible for review before a future implementation project.",
    )

    # System Roles
    add_h1(doc, "System Roles")
    add_muted(
        doc,
        "The prototype exposes three demo roles through a visible role switcher. This is not authentication; it is a demonstration control used to show permission differences.",
    )

    table = doc.add_table(rows=1, cols=3)
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    headers = ["Role", "Main Responsibilities", "Permissions / Restrictions"]
    for i, h in enumerate(headers):
        hdr[i].text = h
        for p in hdr[i].paragraphs:
            for r in p.runs:
                set_run_font(r, size_pt=9, bold=True, color=RGBColor(0x2D, 0x37, 0x41))

    rows = [
        (
            "Sales",
            "Maintain equipment master data and use operational indicators to support delivery planning and commercial follow-up.",
            "Create and maintain Sites, tanks and wells. Create and update tank-to-well associations subject to business rules. View dashboards and analytics. Cannot access Administration.",
        ),
        (
            "Field Technician",
            "Maintain operational associations between chemical tanks and production wells at the Sites.",
            "Create and update tank-to-well associations subject to business rules (maximum three products per well; Product A and Product C cannot coexist). View dashboards and analytics, including mock sensor reading tables. Cannot create or edit equipment master records. Cannot access Administration.",
        ),
        (
            "Support / Backoffice",
            "Provide platform administration and maintenance for the demo environment.",
            "Access the Administration area to manage demo users/roles and review simulated data-source status. Dashboard is not available for this role. Broader access to customer operational data is not defined and must follow an authorized support policy.",
        ),
    ]
    for role, resp, perm in rows:
        cells = table.add_row().cells
        values = [role, resp, perm]
        for i, val in enumerate(values):
            cells[i].text = val
            for p in cells[i].paragraphs:
                for r in p.runs:
                    set_run_font(r, size_pt=8.5, color=RGBColor(0x2D, 0x37, 0x41))

    doc.add_paragraph()
    add_body(
        doc,
        "Business-rule enforcement is visible in the association workflow: invalid product combinations are blocked with explicit validation messages, and tank fill status relative to the 20% capacity threshold is highlighted across dashboards and equipment views.",
    )

    # Navigable Prototype (online)
    add_h1(doc, "Navigable Prototype")
    add_body(
        doc,
        "The navigable lo-fi prototype has been published online so reviewers can explore the principal workflows without a local setup. Use the Demo role switcher in the top bar to experience Sales, Field Technician and Support / Backoffice permission differences.",
    )
    add_body_with_link(
        doc,
        "Online prototype: ",
        "https://chemical-injection-prototype.vercel.app/",
        "https://chemical-injection-prototype.vercel.app/",
    )
    add_muted(
        doc,
        "The hosted version is a front-end demonstration with mock data only. Browser refresh resets in-memory demo changes. Local execution remains available via npm install and npm run dev in the prototype repository.",
    )

    # Prototype Demo
    add_h1(doc, "Prototype Demo")
    add_body(
        doc,
        "This section presents the main prototype screens by demo role, starting with Sales, then Field Technician, and finally Support / Backoffice. Screens already shown under Sales are not repeated for later roles. Each screenshot is followed by a short explanation of what the screen demonstrates.",
    )
    add_muted(
        doc,
        "Local execution: open the chemical-injection-prototype folder, run npm install and npm run dev, then use the Demo role switcher in the top bar. Alternatively, use the online prototype linked in the Navigable Prototype section.",
    )

    # Sales
    add_h2(doc, "Sales")
    add_body(
        doc,
        "The Sales role focuses on equipment registration and replenishment visibility. The screens below show how Sales users navigate from consolidated indicators to Site and equipment master-data maintenance.",
    )

    add_screen_block(
        doc,
        "Dashboard",
        "01_sales_dashboard.png",
        "The Sales Dashboard consolidates operational and planning indicators: current tank volume, fill level, autonomy, injection rate, estimated well consumption and production. Status KPI cards (At/Below 20%, Approaching 20%, Normal) act as filters for the Tank level board. The board uses color-coded tank cards to highlight replenishment priority against the 20% threshold, with Site identification on each card. Supporting tables list tanks requiring attention and a Site-level summary.",
    )

    add_screen_block(
        doc,
        "Sites (List)",
        "02_sales_sites_list.png",
        "The Sites list presents the multi-Site structure of the prototype. Each Site shows tank and well counts plus a high-level autonomy/threshold summary, allowing Sales to move from the portfolio view into a specific Site context.",
    )

    add_screen_block(
        doc,
        "Add Site",
        "03_sales_add_site.png",
        "Sales can register a new Site by entering the Site name, a general location label and status. This supports the requirement for multi-Site operation and keeps equipment records associated with the correct organizational context.",
    )

    add_screen_block(
        doc,
        "Analytics",
        "04_sales_analytics.png",
        "The Analytics screen includes a Site filter and a twelve-hour mock trend of tank fill levels across the selected Site(s). A red dashed reference line marks the 20% threshold, supporting visual comparison of tank autonomy risk over the recent mock measurement window.",
    )

    add_screen_block(
        doc,
        "Tanks (List)",
        "05_sales_tanks_list.png",
        "The tank list shows equipment identifiers, Site, chemical product, capacity, construction material, current volume, fill percentage, autonomy and threshold status. This is the entry point for Sales equipment maintenance of chemical tanks.",
    )

    add_screen_block(
        doc,
        "Add Tank",
        "06_sales_add_tank.png",
        "The Add Tank form captures tank name, Site, capacity, current volume (last mock reading), construction material and chemical product. Only Sales may create or edit tank master records; Field Technicians do not have access to this equipment registration action.",
        note="Note: Field Technician cannot access Add/Edit Tank equipment forms.",
    )

    add_screen_block(
        doc,
        "Wells (List)",
        "07_sales_wells_list.png",
        "The well list presents production wells with Site, latest production, associated tanks, derived chemical products and estimated consumption. Product chips reflect products inherited from linked tanks.",
    )

    add_screen_block(
        doc,
        "Add Well",
        "08_sales_add_well.png",
        "The Add Well form allows Sales to register a well under a Site and set illustrative production and consumption mock values. As with tanks, Field Technicians cannot create or edit well master-data records.",
        note="Note: Field Technician cannot access Add/Edit Well equipment forms.",
    )

    # Tech
    add_h2(doc, "Field Technician")
    add_body(
        doc,
        "The Field Technician role focuses on tank-to-well associations and operational analytics. Equipment master-data screens remain Sales-only and are therefore not repeated here.",
    )

    add_screen_block(
        doc,
        "Associations Map",
        "09_tech_associations.png",
        "The Associations map is the workspace for linking chemical tanks to production wells. Selecting a tank highlights injection paths to wells; linking/unlinking updates derived well products. Live validation prevents more than three products on a well and blocks Product A with Product C. Sales and Field Technician may create or update associations (BR-007).",
        note="Note: Sales and Field Technician can create or update links; Support / Backoffice remains read-only.",
    )

    add_screen_block(
        doc,
        "Analytics",
        "10_tech_analytics.png",
        "For Field Technician, Analytics keeps the Site filter and twelve-hour fill-level chart with the 20% threshold line, and additionally presents paginated mock sensor reading tables for tanks and wells. Filters and export actions support demonstration of operational reading history without implying a live integration.",
    )

    # Backoffice
    add_h2(doc, "Support / Backoffice")
    add_body(
        doc,
        "The Support / Backoffice role provides a distinct administration area. The Dashboard entry is hidden for this role, and access to operational functions remains limited to what is needed for platform demonstration.",
    )

    add_screen_block(
        doc,
        "Administration",
        "11_backoffice_administration.png",
        "The Administration screen lists demo users, allows role changes and activation/deactivation for demonstration purposes, and shows simulated data-source status with the last mock update timestamp. The screen explicitly states that broader customer operational access is not defined in the prototype and must follow an authorized support policy.",
    )

    # Source code availability
    add_h1(doc, "Prototype Source Code")
    add_body(
        doc,
        "The prototype source code is also available on GitHub for reviewers who want to inspect the implementation, run the application locally, or extend the demonstration. The repository includes the React/TypeScript front-end, mock dataset, README setup instructions and known limitations.",
    )
    add_body_with_link(
        doc,
        "GitHub repository: ",
        "https://github.com/lucasklein18/Chemical_Injection_Prototype",
        "https://github.com/lucasklein18/Chemical_Injection_Prototype",
    )
    add_muted(
        doc,
        "No backend, live integration or production authentication is included. The repository is provided solely to support evaluation of the navigable prototype.",
    )

    doc.save(str(OUT))
    print("Wrote", OUT)


if __name__ == "__main__":
    build()
