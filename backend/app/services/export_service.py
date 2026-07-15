"""
Export logic for the Investment Report page (Page 7). JSON export is a
pass-through of the analysis response; CSV flattens the key metrics into a
single-row table; PDF renders a formatted one-pager using reportlab.
"""
import csv
import io
import json
from typing import Any, Dict

from reportlab.lib.pagesizes import LETTER
from reportlab.lib.units import inch
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle


def to_json_bytes(analysis: Dict[str, Any]) -> bytes:
    return json.dumps(analysis, indent=2).encode("utf-8")


def to_csv_bytes(analysis: Dict[str, Any]) -> bytes:
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["Section", "Metric", "Value"])

    writer.writerow(["Company", "Name", analysis.get("company_name", "")])
    for k, v in analysis["financial_metrics"].items():
        writer.writerow(["Financial Metrics", k, v])
    for k, v in analysis["risk_analysis"].items():
        if isinstance(v, dict):
            continue
        writer.writerow(["Risk Analysis", k, v])
    for k, v in analysis["monte_carlo"].items():
        writer.writerow(["Monte Carlo", k, v])
    for row in analysis["scenario_analysis"]:
        writer.writerow(["Scenario", row["scenario"], f"rev={row['revenue']:.0f} cost={row['cost']:.0f} profit={row['profit']:.0f}"])
    for row in analysis["sensitivity_analysis"]:
        writer.writerow(["Sensitivity", row["variable"], f"rank={row['impact_rank']} range={row['range']:.2f}"])
    writer.writerow(["Investment Decision", "verdict", analysis["investment_decision"]["verdict"]])
    writer.writerow(["Investment Decision", "explanation", analysis["investment_decision"]["explanation"]])

    return buf.getvalue().encode("utf-8")


def to_pdf_bytes(analysis: Dict[str, Any]) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=LETTER,
                             topMargin=0.6 * inch, bottomMargin=0.6 * inch,
                             leftMargin=0.7 * inch, rightMargin=0.7 * inch)

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("TitleX", parent=styles["Title"], textColor=HexColor("#0A0A0A"))
    h2 = ParagraphStyle("H2", parent=styles["Heading2"], textColor=HexColor("#00838F"), spaceBefore=14)
    body = styles["BodyText"]

    elements = []
    elements.append(Paragraph(f"Investment Analysis Report &mdash; {analysis.get('company_name', 'Unnamed Company')}", title_style))
    elements.append(Spacer(1, 12))

    fm = analysis["financial_metrics"]
    elements.append(Paragraph("Executive Summary / Financial Metrics", h2))
    fm_table = Table([
        ["Profit", f"${fm['profit']:,.0f}"],
        ["Profit Margin", f"{fm['profit_margin']*100:.1f}%"],
        ["Debt Ratio", f"{fm['debt_ratio']*100:.1f}%"],
        ["Asset Utilization", f"{fm['asset_utilization']:.2f}x"],
        ["Cash Coverage", f"{fm['cash_coverage_ratio']:.2f}x"],
    ], colWidths=[200, 200])
    fm_table.setStyle(TableStyle([
        ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc")),
        ("BACKGROUND", (0, 0), (0, -1), HexColor("#f2f2f2")),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
    ]))
    elements.append(fm_table)

    ra = analysis["risk_analysis"]
    elements.append(Paragraph("Risk Assessment", h2))
    elements.append(Paragraph(f"Risk Score: {ra['risk_score']} / 100 &mdash; {ra['risk_category']}", body))

    mc = analysis["monte_carlo"]
    elements.append(Paragraph("Monte Carlo Findings", h2))
    elements.append(Paragraph(
        f"{mc['total_simulations']:,} simulations. Mean profit ${mc['mean_profit']:,.0f}, "
        f"median ${mc['median_profit']:,.0f}, std dev ${mc['std_profit']:,.0f}. "
        f"Probability of loss: {mc['prob_loss']*100:.1f}%.", body))

    elements.append(Paragraph("Scenario Analysis", h2))
    sc_rows = [["Scenario", "Revenue", "Cost", "Profit"]]
    for row in analysis["scenario_analysis"]:
        sc_rows.append([row["scenario"], f"${row['revenue']:,.0f}", f"${row['cost']:,.0f}", f"${row['profit']:,.0f}"])
    sc_table = Table(sc_rows, colWidths=[120, 120, 120, 120])
    sc_table.setStyle(TableStyle([
        ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc")),
        ("BACKGROUND", (0, 0), (-1, 0), HexColor("#0A0A0A")),
        ("TEXTCOLOR", (0, 0), (-1, 0), HexColor("#ffffff")),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
    ]))
    elements.append(sc_table)

    elements.append(Paragraph("Sensitivity Analysis &mdash; Variable Importance", h2))
    for row in sorted(analysis["sensitivity_analysis"], key=lambda r: r["impact_rank"]):
        elements.append(Paragraph(f"#{row['impact_rank']}  {row['variable']}  (impact range ${row['range']:.2f}M)", body))

    idec = analysis["investment_decision"]
    elements.append(Paragraph("Investment Recommendation", h2))
    elements.append(Paragraph(f"<b>Verdict: {idec['verdict']}</b>", body))
    elements.append(Paragraph(idec["explanation"], body))

    doc.build(elements)
    return buf.getvalue()
