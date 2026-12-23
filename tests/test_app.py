import re
import unittest
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

try:
    import app as temanbicara_app
    HAS_FLASK = True
except ModuleNotFoundError:
    temanbicara_app = None
    HAS_FLASK = False


class TestHtmlIntegrity(unittest.TestCase):
    def test_no_broken_local_links(self):
        html_files = sorted(BASE_DIR.rglob("*.html"))
        self.assertGreaterEqual(len(html_files), 17)
        broken = []
        for html_file in html_files:
            text = html_file.read_text(encoding="utf-8")
            for link in re.findall(r'(?:href|src)="([^"]+)"', text):
                if link.startswith(("http://", "https://", "data:", "#", "mailto:", "tel:")):
                    continue
                clean = link.split("?")[0].split("#")[0]
                if not clean:
                    continue
                target = (html_file.parent / clean).resolve()
                if not target.exists():
                    broken.append(f"{html_file.relative_to(BASE_DIR)} -> {link}")
        self.assertEqual(broken, [], f"Broken links found: {broken}")

    def test_edukasi_has_all_sixteen_articles(self):
        text = (BASE_DIR / "edukasi.html").read_text(encoding="utf-8")
        slugs = re.findall(r'class="post"[^>]*data-slug="([^"]+)"', text)
        self.assertEqual(len(slugs), 16)
        self.assertEqual(len(set(slugs)), 16)

    def test_refleksi_is_file_protocol_compatible(self):
        text = (BASE_DIR / "refleksi.html").read_text(encoding="utf-8")
        self.assertNotIn('type="module"', text)
        self.assertIn('<script src="js/refleksi.js"></script>', text)

    def test_toxic_friendship_has_custom_quiz_messages(self):
        text = (BASE_DIR / "Materi" / "toxic-friendship.html").read_text(encoding="utf-8")
        for n in range(1, 5):
            self.assertIn(f"data-msg{n}=", text)

    def test_layanan_typo_fixed(self):
        text = (BASE_DIR / "layanan.html").read_text(encoding="utf-8")
        self.assertNotIn("satu orang tua", text)

    def test_improved_search_panel_and_global_search(self):
        edu_html = (BASE_DIR / "edukasi.html").read_text(encoding="utf-8")
        for elem_id in ("searchForm", "searchInput", "searchClear", "searchAssist", "resetSearchBtn"):
            self.assertIn(f'id="{elem_id}"', edu_html)

        animasi_js = (BASE_DIR / "Animasi.js").read_text(encoding="utf-8")
        for symbol in ("SEARCH_INDEX", "scoreSearchItem", "highlightText", "initGlobalSearch"):
            self.assertIn(symbol, animasi_js)

    def test_interactive_mobile_hamburger_styles_and_script(self):
        style_css = (BASE_DIR / "style.css").read_text(encoding="utf-8")
        for selector in (".nav-toggle.is-open", ".nav-backdrop", ".nav-menu.open a:nth-child(1)"):
            self.assertIn(selector, style_css)

        animasi_js = (BASE_DIR / "Animasi.js").read_text(encoding="utf-8")
        self.assertIn("nav-backdrop", animasi_js)
        self.assertIn("is-open", animasi_js)

    def test_global_ui_polish_and_microinteractions(self):
        style_css = (BASE_DIR / "style.css").read_text(encoding="utf-8")
        self.assertIn(".navbar.scrolled", style_css)

        pages_css = (BASE_DIR / "pages.css").read_text(encoding="utf-8")
        self.assertIn(".step-card:hover", pages_css)
        self.assertIn(".value-card:hover", pages_css)

        refleksi_css = (BASE_DIR / "refleksi.css").read_text(encoding="utf-8")
        self.assertIn(".mood-option:active", refleksi_css)

        animasi_js = (BASE_DIR / "Animasi.js").read_text(encoding="utf-8")
        for fn_name in ("initSmoothDetails", "initStatCounters"):
            self.assertIn(fn_name, animasi_js)

    def test_editorial_warm_paper_sage_theme(self):
        style_css = (BASE_DIR / "style.css").read_text(encoding="utf-8")
        self.assertIn("--bg: #f7f5f0;", style_css)
        self.assertIn("--accent: #2e5a4c;", style_css)

        animasi_js = (BASE_DIR / "Animasi.js").read_text(encoding="utf-8")
        boot_section = animasi_js.split("function boot()", 1)[1]
        self.assertNotIn("initTilt", boot_section)
        self.assertNotIn("initRipple", boot_section)

    def test_editorial_typography_and_clean_navbar_across_pages(self):
        pages = [
            BASE_DIR / "index.html",
            BASE_DIR / "edukasi.html",
            BASE_DIR / "layanan.html",
            BASE_DIR / "tentang.html",
            BASE_DIR / "konsultasi.html",
            BASE_DIR / "refleksi.html",
            BASE_DIR / "login.html",
            BASE_DIR / "Quiz" / "Quiz.html",
            *sorted((BASE_DIR / "Materi").glob("*.html")),
        ]
        for page in pages:
            html = page.read_text(encoding="utf-8")
            self.assertIn("Newsreader", html, f"Newsreader font missing in {page.name}")
            self.assertNotIn("🏠 Beranda", html, f"Raw nav emoji still present in {page.name}")
            self.assertNotIn("<span class=\"brand-logo\">💙</span>", html, f"Raw logo emoji still present in {page.name}")

    def test_bk_animated_svg_illustrations(self):
        index_html = (BASE_DIR / "index.html").read_text(encoding="utf-8")
        for token in (
            "bk-scene",
            "character-left",
            "character-right",
            "coffee-table",
            "bubble-group-left",
            "bubble-group-right",
            "@keyframes talkNodLeft",
            "@keyframes listenNodRight",
            "@keyframes swayPlant",
        ):
            self.assertIn(token, index_html)

        refleksi_html = (BASE_DIR / "refleksi.html").read_text(encoding="utf-8")
        self.assertIn("ref-editorial-svg", refleksi_html)

    def test_icon_alignment_and_clean_search_button(self):
        animasi_js = (BASE_DIR / "Animasi.js").read_text(encoding="utf-8")
        self.assertNotIn("Ctrl K", animasi_js)
        self.assertNotIn("nav-search-kbd", animasi_js)

        style_css = (BASE_DIR / "style.css").read_text(encoding="utf-8")
        self.assertNotIn(".nav-search-kbd", style_css)
        self.assertNotIn("content: '＋'", style_css)
        self.assertIn("background-size: 11px 2px, 2px 11px;", style_css)

        edu_html = (BASE_DIR / "edukasi.html").read_text(encoding="utf-8")
        self.assertNotIn('class="go" aria-label="Baca artikel">→</a>', edu_html)

    def test_tentang_team_has_three_female_counselors(self):
        tentang_html = (BASE_DIR / "tentang.html").read_text(encoding="utf-8")
        self.assertEqual(tentang_html.count('class="team-card"'), 3)
        self.assertEqual(tentang_html.count('class="av-hijab"'), 3)
        self.assertEqual(tentang_html.count('class="team-desc"'), 3)
        self.assertNotIn("Mahawasiswa", tentang_html)
        self.assertNotIn('cx="67" cy="34" r="9"', tentang_html)
        for removed in ("Pak Adi", "Kak Farhan"):
            self.assertNotIn(removed, tentang_html)

        pages_css = (BASE_DIR / "pages.css").read_text(encoding="utf-8")
        self.assertNotIn(".team-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }", pages_css)

    def test_edukasi_cards_have_contextual_banners(self):
        edu_html = (BASE_DIR / "edukasi.html").read_text(encoding="utf-8")
        self.assertEqual(edu_html.count('class="post-banner-svg"'), 16)

        edu_css = (BASE_DIR / "edukasi.css").read_text(encoding="utf-8")
        self.assertIn(".post-banner-svg", edu_css)

    def test_no_missing_spaces_between_html_attributes(self):
        bad = []
        for html_file in sorted(BASE_DIR.rglob("*.html")):
            text = html_file.read_text(encoding="utf-8")
            for lineno, line in enumerate(text.splitlines(), 1):
                for tag in re.finditer(r"<[a-zA-Z][^>]*>", line):
                    if re.search(r'="[^"]*"[a-zA-Z]', tag.group(0)):
                        bad.append(f"{html_file.relative_to(BASE_DIR)}:{lineno}")
        self.assertEqual(bad, [], f"HTML attributes missing space: {bad}")

    def test_all_sixteen_article_slugs_consistent(self):
        edu_slugs = re.findall(r'class="post"[^>]*data-slug="([^"]+)"', (BASE_DIR / "edukasi.html").read_text(encoding="utf-8"))
        anim_slugs = re.findall(r"type:\s*'Artikel',\s*slug:\s*'([^']+)'", (BASE_DIR / "Animasi.js").read_text(encoding="utf-8"))
        materi_slugs = []
        for f in sorted((BASE_DIR / "Materi").glob("*.html")):
            m = re.search(r'class="reader-card"[^>]*data-slug="([^"]+)"', f.read_text(encoding="utf-8"))
            self.assertIsNotNone(m, f"Missing data-slug on .reader-card in {f.name}")
            materi_slugs.append(m.group(1))
        self.assertEqual(set(edu_slugs), set(anim_slugs))
        self.assertEqual(set(edu_slugs), set(materi_slugs))

    def test_quiz_recommendations_styled_and_numbered(self):
        quiz_html = (BASE_DIR / "Quiz" / "Quiz.html").read_text(encoding="utf-8")
        self.assertIn("String(idx + 1).padStart(2, '0')", quiz_html)
        self.assertNotIn("⭐ Cek Kondisi", quiz_html)

        quiz_css = (BASE_DIR / "Quiz" / "Quiz.css").read_text(encoding="utf-8")
        self.assertNotIn("#dbe6fb", quiz_css)
        self.assertNotIn("#e8f0ff", quiz_css)

    def test_breathing_widget_tracks_remaining_time_on_pause(self):
        breath_html = (BASE_DIR / "Materi" / "teknik-pernapasan.html").read_text(encoding="utf-8")
        self.assertIn("remainingMs", breath_html)
        self.assertIn("scheduleNext", breath_html)

    def test_konsultasi_has_google_sheets_integration_and_docs(self):
        konsultasi_html = (BASE_DIR / "konsultasi.html").read_text(encoding="utf-8")
        self.assertIn("js/konsultasi-config.js", konsultasi_html)
        self.assertIn("kirimKeGoogleSheets", konsultasi_html)
        self.assertIn("GOOGLE_SHEETS_URL", konsultasi_html)
        self.assertIn("credentials: 'omit'", konsultasi_html)
        self.assertIn("mode: 'no-cors'", konsultasi_html)
        self.assertIn("ticket-retry-btn", konsultasi_html)

        config_js = (BASE_DIR / "js" / "konsultasi-config.js").read_text(encoding="utf-8")
        self.assertIn("GOOGLE_SHEETS_URL", config_js)

        gas_script = (BASE_DIR / "docs" / "google-apps-script.gs").read_text(encoding="utf-8")
        self.assertIn("function doPost(e)", gas_script)
        self.assertIn("sanitizeCell", gas_script)
        self.assertTrue((BASE_DIR / "docs" / "GOOGLE_SHEETS_SETUP.md").exists())


@unittest.skipUnless(HAS_FLASK, "Flask belum terpasang di Python ini")
class TestFlaskBackend(unittest.TestCase):
    def setUp(self):
        self.client = temanbicara_app.app.test_client()

    def test_health_endpoint_and_security_headers(self):
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["status"], "ok")
        self.assertEqual(res.headers.get("X-Content-Type-Options"), "nosniff")
        self.assertEqual(res.headers.get("X-Frame-Options"), "SAMEORIGIN")
        self.assertEqual(res.headers.get("Referrer-Policy"), "strict-origin-when-cross-origin")

    def test_daily_and_all_prompts(self):
        res_one = self.client.get("/api/prompt")
        self.assertEqual(res_one.status_code, 200)
        data_one = res_one.get_json()
        self.assertTrue(data_one.get("prompt"))
        self.assertTrue(data_one.get("date"))

        res_all = self.client.get("/api/prompts")
        self.assertEqual(res_all.status_code, 200)
        data_all = res_all.get_json()
        self.assertEqual(data_all["count"], 8)
        self.assertIn(data_one["prompt"], data_all["prompts"])

    def test_sensitive_files_blocked(self):
        for path in [
            "/app.py",
            "/data/temanbicara.db",
            "/Data/temanbicara.db",
            "/README.md",
            "/requirements.txt",
            "/start_linux.sh",
            "/start_windows.bat",
            "/tests/test_app.py",
            "/docs/google-apps-script.gs",
            "/docs/GOOGLE_SHEETS_SETUP.md",
            "/.gitignore",
        ]:
            res = self.client.get(path)
            self.assertEqual(res.status_code, 404, f"Expected 404 for {path}, got {res.status_code}")

    def test_public_pages_served(self):
        for path in ["/", "/edukasi.html", "/refleksi.html", "/Quiz/Quiz.html", "/Materi/stress.html"]:
            res = self.client.get(path)
            self.assertEqual(res.status_code, 200, f"Expected 200 for {path}")


if __name__ == "__main__":
    unittest.main()
