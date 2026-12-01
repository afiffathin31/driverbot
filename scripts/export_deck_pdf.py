from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(r"D:\driverbot")
OUT_DIR = ROOT / "docs" / "tender-pack"
TMP_DIR = OUT_DIR / "_tmp"
TMP_DIR.mkdir(parents=True, exist_ok=True)

HTML_PATH = OUT_DIR / "technical-proposal-deck.html"
PDF_PATH = OUT_DIR / "Technical-Proposal-Driver-Ops-Chatbot.pdf"
CHROME_EXE = r"C:\Program Files\Google\Chrome\Application\chrome.exe"


def main() -> None:
    url = HTML_PATH.resolve().as_uri()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME_EXE, headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        page.goto(url, wait_until="networkidle")
        page.evaluate("() => document.fonts.ready")
        page.wait_for_timeout(500)

        page.emulate_media(media="print")
        page.wait_for_timeout(300)

        # Capture visual verification screenshots of Slide 1, 4, and 9 in print media
        slides = page.locator("section.slide")
        slide_count = slides.count()
        print(f"SLIDES_FOUND={slide_count}")

        if slide_count >= 1:
            slides.nth(0).screenshot(path=str(TMP_DIR / "deck_slide_01.png"))
        if slide_count >= 4:
            slides.nth(3).screenshot(path=str(TMP_DIR / "deck_slide_04.png"))
        if slide_count >= 9:
            slides.nth(8).screenshot(path=str(TMP_DIR / "deck_slide_09.png"))

        page.pdf(
            path=str(PDF_PATH),
            width="1280px",
            height="720px",
            print_background=True,
            margin={"top": "0px", "right": "0px", "bottom": "0px", "left": "0px"},
        )
        browser.close()

    size_kb = PDF_PATH.stat().st_size / 1024
    print(f"PDF_EXPORTED={PDF_PATH} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
