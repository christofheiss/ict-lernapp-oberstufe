"""
Erstellt die Übungsdateien für die Lern-App (benötigt: pip install openpyxl).

    python3 tools/erstelle_uebungsdateien.py

Die Daten sind erfunden (keine echten Personen).
"""
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

ZIEL = Path(__file__).resolve().parent.parent / "uebungsdateien"

# Person, Alter, Handy (h/Tag), Games (h/Tag), Social Media
UMFRAGE = [
    ("P01", 13, 3, 1, "ja"), ("P02", 14, 4, 2, "ja"), ("P03", 13, 2, 0, "nein"),
    ("P04", 15, 5, 3, "ja"), ("P05", 14, 1, 1, "nein"), ("P06", 13, 3, 2, "ja"),
    ("P07", 15, 6, 1, "ja"), ("P08", 14, 2, 4, "nein"), ("P09", 13, 4, 2, "ja"),
    ("P10", 14, 3, 3, "ja"), ("P11", 15, 5, 0, "ja"), ("P12", 13, 1, 2, "nein"),
    ("P13", 14, 4, 1, "ja"), ("P14", 15, 3, 2, "ja"), ("P15", 13, 2, 3, "nein"),
    ("P16", 14, 5, 2, "ja"), ("P17", 15, 4, 4, "ja"), ("P18", 13, 2, 1, "nein"),
    ("P19", 14, 3, 0, "ja"), ("P20", 15, 6, 2, "ja"),
]


def umfrage():
    wb = Workbook()
    ws = wb.active
    ws.title = "Umfrage"

    kopf = ["Person", "Alter", "Handy (h/Tag)", "Games (h/Tag)", "Social Media"]
    ws.append(kopf)
    for zeile in UMFRAGE:
        ws.append(list(zeile))

    # Zeilen für die Auswertung (Formeln schreiben die SuS selbst)
    for i, text in enumerate(["Summe", "Mittelwert", "Minimum", "Maximum"]):
        zelle = ws.cell(row=23 + i, column=1, value=text)
        zelle.font = Font(bold=True)
        for spalte in range(2, 5):
            ws.cell(row=23 + i, column=spalte).fill = PatternFill("solid", fgColor="FFF3DC")

    blau = PatternFill("solid", fgColor="3D5AFE")
    duenn = Side(style="thin", color="C9CEDC")
    for spalte, _ in enumerate(kopf, start=1):
        z = ws.cell(row=1, column=spalte)
        z.font = Font(bold=True, color="FFFFFF")
        z.fill = blau
        z.alignment = Alignment(horizontal="center", wrap_text=True)
    for zeile in ws.iter_rows(min_row=1, max_row=21, max_col=5):
        for z in zeile:
            z.border = Border(top=duenn, bottom=duenn, left=duenn, right=duenn)

    for buchstabe, breite in zip("ABCDEFG", [12, 10, 15, 15, 14, 18, 14]):
        ws.column_dimensions[buchstabe].width = breite
    ws.row_dimensions[1].height = 32
    ws.freeze_panes = "A2"

    ZIEL.mkdir(exist_ok=True)
    pfad = ZIEL / "8-3_Umfrage_Bildschirmzeit.xlsx"
    wb.save(pfad)
    print("erstellt:", pfad)


if __name__ == "__main__":
    umfrage()
