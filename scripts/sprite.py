import xml.etree.ElementTree as ET
from pathlib import Path

ns = "http://www.w3.org/2000/svg"
ET.register_namespace("", ns)
root = ET.Element(f"{{{ns}}}svg")
for name in ("phone", "burger", "burger-hover", "close"):
    source = ET.parse(Path("public/images") / f"{name}.svg").getroot()
    symbol = ET.SubElement(root, f"{{{ns}}}symbol", {"id": name, "viewBox": source.get("viewBox", "0 0 " + source.get("width", "24") + " " + source.get("height", "24"))})
    for key in ("fill", "stroke"):
        value = source.get(key)
        if value:
            symbol.set(key, value if value == "none" else "currentColor")
    for child in source:
        for el in child.iter():
            for key in ("fill", "stroke"):
                value = el.get(key)
                if value and value != "none" and not value.startswith("url("):
                    el.set(key, "currentColor")
        symbol.append(child)
ET.ElementTree(root).write("public/images/icons.svg", encoding="unicode")
