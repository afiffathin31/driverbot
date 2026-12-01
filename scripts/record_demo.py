import shutil
import subprocess
from pathlib import Path
from playwright.sync_api import Page, sync_playwright

ROOT = Path(r"D:\driverbot")
OUT_DIR = ROOT / "docs" / "tender-pack"
TMP_DIR = OUT_DIR / "_tmp"
TMP_DIR.mkdir(parents=True, exist_ok=True)

MP4_PATH = OUT_DIR / "DriverBot-Live-Demo-3Min.mp4"
CHROME_EXE = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
URL = "http://localhost:5173"


def set_caption(page: Page, chapter: str, title: str, subtitle: str) -> None:
    page.evaluate(
        """([chapter, title, subtitle]) => {
            let box = document.getElementById('driverbot-demo-caption');
            if (!box) {
                box = document.createElement('div');
                box.id = 'driverbot-demo-caption';
                box.style.cssText = [
                    'position:fixed',
                    'left:276px',
                    'bottom:16px',
                    'max-width:560px',
                    'z-index:99999',
                    'pointer-events:none',
                    'background:rgba(15, 23, 42, 0.92)',
                    'color:#F8FAFC',
                    'border:1px solid rgba(94, 234, 212, 0.35)',
                    'border-radius:10px',
                    'padding:10px 14px',
                    'box-shadow:0 12px 28px rgba(0,0,0,0.28)',
                    'font-family:"Plus Jakarta Sans", system-ui, sans-serif'
                ].join(';');
                document.body.appendChild(box);
            }
            box.innerHTML = '';
            const row = document.createElement('div');
            row.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:3px;';
            const pill = document.createElement('span');
            pill.textContent = chapter;
            pill.style.cssText = 'background:#0F766E;color:#FFFFFF;font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px;letter-spacing:0.04em;';
            const heading = document.createElement('span');
            heading.textContent = title;
            heading.style.cssText = 'font-size:12px;font-weight:700;color:#FFFFFF;';
            row.appendChild(pill);
            row.appendChild(heading);

            const sub = document.createElement('div');
            sub.textContent = subtitle;
            sub.style.cssText = 'font-size:11.5px;color:#CBD5E1;line-height:1.4;';
            box.appendChild(row);
            box.appendChild(sub);
        }""",
        [chapter, title, subtitle],
    )


def main() -> None:
    # Clean any stale webm files in _tmp
    for stale in TMP_DIR.glob("*.webm"):
        stale.unlink(missing_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME_EXE, headless=True)
        context = browser.new_context(
            viewport={"width": 1280, "height": 720},
            record_video_dir=str(TMP_DIR),
            record_video_size={"width": 1280, "height": 720},
        )
        page = context.new_page()
        video = page.video

        # Load app & reset demo state cleanly before recording scenes
        page.goto(URL, wait_until="networkidle")
        page.evaluate("() => localStorage.clear()")
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(1200)

        # BABAK 1: Super Admin Dashboard Nationwide (~20s)
        set_caption(
            page,
            "BABAK 1/7",
            "Super Admin Dashboard (Nationwide)",
            "Pantau KPI real-time, tren otomasi bot, dan 6 wilayah operasional kurir se-Indonesia.",
        )
        page.wait_for_timeout(6500)
        page.locator("button", has_text="Jabodetabek").first.click()
        page.wait_for_timeout(5500)
        page.get_by_role("button", name="Reset Nasional").click()
        page.wait_for_timeout(4500)

        # BABAK 2: White-Label Branding (~18s)
        set_caption(
            page,
            "BABAK 2/7",
            "Kustomisasi White-Label Siap Pitching",
            "Nama perusahaan, identitas bot, dan warna tema dapat disesuaikan langsung saat presentasi.",
        )
        page.get_by_role("button", name="White-Label").click()
        page.wait_for_timeout(3500)
        page.locator("button", has_text="Command Blue").click()
        page.wait_for_timeout(4500)
        page.locator("button", has_text="Logistics Teal").click()
        page.wait_for_timeout(3000)
        page.get_by_role("button", name="Terapkan & Tutup").click()
        page.wait_for_timeout(3500)

        # BABAK 3: Live Simulator Kurir — Kendala COD (~32s)
        set_caption(
            page,
            "BABAK 3/7",
            "Live Simulator Kurir — Skenario Kendala COD",
            "Uji alur percakapan kurir secara end-to-end: input resi, panduan QRIS, hingga jadwal follow-up otomatis.",
        )
        page.get_by_role("button", name="Simulator Driver").click()
        page.wait_for_timeout(3500)
        sim = page.locator('aside[aria-label="Simulator WhatsApp Driver"]')
        sim.get_by_role("button", name="Kendala Pembayaran COD").first.click()
        page.wait_for_timeout(5500)

        sim_input = sim.locator('input[type="text"]')
        sim_input.click()
        sim_input.type("JKT-882910", delay=90)
        page.wait_for_timeout(1200)
        sim_input.press("Enter")
        page.wait_for_timeout(5500)

        sim.get_by_role("button", name="QRIS / Link Bayar Gagal").first.click()
        page.wait_for_timeout(6500)

        # BABAK 4: Platform & Flow Builder Live Edit (~26s)
        set_caption(
            page,
            "BABAK 4/7",
            "Setup Platform & Conversation Flow Builder",
            "Ubah teks balasan atau cabang alur di Flow Builder — perubahan langsung aktif pada Simulator.",
        )
        page.locator("aside nav button", has_text="Platform & Flow").first.click()
        page.wait_for_timeout(4000)
        page.locator("button", has_text="Rute & Antrean Hub").first.click()
        page.wait_for_timeout(3500)

        bot_msg_area = (
            page.locator('label:has-text("Pesan Balasan Bot")')
            .locator("..")
            .locator("..")
            .locator("textarea")
        )
        existing_msg = bot_msg_area.input_value()
        bot_msg_area.fill(f"{existing_msg} [Prioritas Gate 2 Aktif]")
        page.wait_for_timeout(3500)
        page.get_by_role("button", name="Uji Alur Ini").first.click()
        page.wait_for_timeout(6500)

        # BABAK 5: Automated Responses & Follow-up Engine (~24s)
        sim.get_by_role("button", name="Tutup simulator").first.click()
        page.wait_for_timeout(1200)
        set_caption(
            page,
            "BABAK 5/7",
            "Automated Responses (/shortcode) & Follow-up Engine",
            "Simulasikan waktu maju +15 menit untuk memicu follow-up otomatis ke percakapan kurir yang tertunda.",
        )
        page.locator("aside nav button", has_text="Auto & Follow-up").first.click()
        page.wait_for_timeout(4500)
        page.get_by_role("button", name="Majukan Waktu +15 Menit").first.click()
        page.wait_for_timeout(6500)
        page.locator("button", has_text="Automated / Canned Responses").first.click()
        page.wait_for_timeout(5500)

        # BABAK 6: Response Inbox (Private Note Isolation + Agent Takeover) (~30s)
        set_caption(
            page,
            "BABAK 6/7",
            "Response Inbox 3-Panel: Catatan Internal & Agent Takeover",
            "Catatan internal tetap tersembunyi dari driver, sedangkan balasan Ops Agent langsung masuk ke WhatsApp kurir.",
        )
        page.locator("aside nav button", has_text="Response Inbox").first.click()
        page.wait_for_timeout(3500)
        page.locator("button", has_text="TKT-9041").first.click()
        page.wait_for_timeout(3000)

        page.get_by_role("button", name="Catatan Internal").first.click()
        inbox_textarea = page.locator("main form textarea").first
        inbox_textarea.type(
            "Catatan internal: tim rekonsiliasi sedang verifikasi mutasi QRIS JKT-882910.",
            delay=35,
        )
        page.wait_for_timeout(1200)
        page.get_by_role("button", name="Simpan Catatan").first.click()
        page.wait_for_timeout(3500)

        page.get_by_role("button", name="Buka HP Driver").first.click()
        page.wait_for_timeout(4500)
        sim.get_by_role("button", name="Tutup simulator").first.click()
        page.wait_for_timeout(800)

        page.get_by_role("button", name="Ambil Alih (Takeover)").first.click()
        page.wait_for_timeout(2000)
        page.get_by_role("button", name="Balas ke Driver").first.click()
        inbox_textarea.type(
            "Halo Pak Budi, tim Ops sedang verifikasi QRIS resi JKT-882910 sekarang.",
            delay=35,
        )
        page.wait_for_timeout(1000)
        page.get_by_role("button", name="Kirim Balasan").first.click()
        page.wait_for_timeout(1500)
        page.get_by_role("button", name="Buka HP Driver").first.click()
        page.wait_for_timeout(5500)

        # BABAK 7: Usage Reports & Closing (~20s)
        sim.get_by_role("button", name="Tutup simulator").first.click()
        page.wait_for_timeout(1200)
        set_caption(
            page,
            "BABAK 7/7",
            "Usage Reports Nationwide & Siap Uji Coba",
            "Analisis 7-30 hari, tabel SLA 6 wilayah Indonesia, ekspor CSV/PDF — Live Demo: afiffathin31.github.io/driverbot",
        )
        page.locator("aside nav button", has_text="Usage Reports").first.click()
        page.wait_for_timeout(4500)
        page.get_by_role("button", name="7 Hari").first.click()
        page.wait_for_timeout(3500)
        page.get_by_role("button", name="30 Hari").first.click()
        page.wait_for_timeout(3000)
        page.evaluate("() => window.scrollTo({ top: 380, behavior: 'smooth' })")
        page.wait_for_timeout(5500)

        context.close()
        browser.close()

        raw_webm = Path(video.path())

    # Convert to crisp H.264 MP4 with faststart
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(raw_webm),
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "22",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            str(MP4_PATH),
        ],
        check=True,
    )

    # Extract 3 verification frames
    for idx, ts in enumerate(["00:00:12", "00:01:05", "00:02:10"], start=1):
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-ss",
                ts,
                "-i",
                str(MP4_PATH),
                "-frames:v",
                "1",
                str(TMP_DIR / f"video_frame_{idx}.png"),
            ],
            check=True,
        )

    probe = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration,size:stream=width,height,codec_name",
            "-of",
            "default=noprint_wrappers=1",
            str(MP4_PATH),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    print("FFPROBE_OUTPUT:")
    print(probe.stdout)
    raw_webm.unlink(missing_ok=True)
    # Remove any leftover empty playwright webm folder files
    for extra in TMP_DIR.glob("*.webm"):
        extra.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
