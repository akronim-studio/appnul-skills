#!/usr/bin/env python3
"""Headless Chromium QA suite for appnul-skills dist-site/."""
import os
import sys
import urllib.request
from playwright.sync_api import sync_playwright

BASE_URL = sys.argv[1].rstrip("/")
SHOT_DIR = sys.argv[2] if len(sys.argv) > 2 else ""

if SHOT_DIR:
    os.makedirs(SHOT_DIR, exist_ok=True)

passed = 0
failed = 0


def check(label, cond, detail=""):
    global passed, failed
    if cond:
        passed += 1
        print(f"  OK   {label}")
    else:
        failed += 1
        print(f"  FAIL {label}" + (f" -> {detail}" if detail else ""))


def http_status(path):
    try:
        req = urllib.request.Request(BASE_URL + path, method="GET")
        with urllib.request.urlopen(req, timeout=8) as resp:
            return resp.status, resp.read()
    except Exception as exc:
        return 0, str(exc).encode()


print("1. Static endpoints & raw SKILL.md files")
SKILLS = [
    "anti-neuroslop",
    "ux-declutter",
    "ux-copy-flow",
    "ux-text-wrap",
    "game-audio-real-sfx",
    "game-progressive-ux",
]
for ep in ["/", "/?lang=en", "/robots.txt", "/sitemap.xml", "/assets/og.jpg"]:
    st, body = http_status(ep)
    check(f"GET {ep} == 200", st == 200 and len(body) > 0, f"status={st} bytes={len(body)}")

for slug in SKILLS:
    st, body = http_status(f"/raw/{slug}/SKILL.md")
    check(f"GET /raw/{slug}/SKILL.md == 200", st == 200 and b"license: MIT" in body, f"status={st}")


with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True)

    print("2. Desktop 1440x900 (RU default)")
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
    page = ctx.new_page()
    errors = []
    bad_reqs = []
    page.on("pageerror", lambda e: errors.append(f"pageerror:{e}"))
    page.on("console", lambda m: m.type == "error" and errors.append(f"console:{m.text}"))
    page.on("response", lambda r: r.url.startswith(BASE_URL) and r.status >= 400 and bad_reqs.append(f"{r.status} {r.url}"))

    page.goto(BASE_URL + "/", wait_until="load", timeout=15000)
    page.wait_for_timeout(1900)  # allow one-time sweep to settle on restPos

    check("RU default lang", page.evaluate("document.documentElement.lang") == "ru")
    h1 = page.locator("h1").inner_text().lower()
    check("Hero H1 contains 'нейрослоп'", "нейрослоп" in h1, h1)
    sw_d = page.evaluate("document.documentElement.scrollWidth")
    check("Desktop no horizontal overflow", sw_d <= 1440, f"scrollWidth={sw_d}")

    broken_imgs = page.evaluate("""() => {
      return [...document.querySelectorAll('img')]
        .filter(i => i.offsetParent !== null && (!i.complete || i.naturalWidth === 0))
        .map(i => i.src);
    }""")
    check("All visible images loaded", len(broken_imgs) == 0, str(broken_imgs))

    # Analytics hygiene
    ak_info = page.evaluate("""() => {
      const s = document.querySelector('script[data-app="appnul-skills"][data-mode="cookieless"]');
      const badDataCase = document.querySelectorAll('[data-case]').length;
      return { hasScript: Boolean(s), badDataCase };
    }""")
    check("ak-pulse script wired (cookieless)", ak_info["hasScript"])
    check("Zero [data-case] attributes (no false case_open)", ak_info["badDataCase"] == 0, str(ak_info))

    if SHOT_DIR:
        page.screenshot(path=os.path.join(SHOT_DIR, "desktop_hero.jpg"), type="jpeg", quality=84)

    # Compare tabs & slider interaction
    seen_before = set()
    for cid in ["kaiju", "play", "tabs"]:
        page.locator(f'[data-ba-case="{cid}"]').click()
        page.wait_for_timeout(200)
        src = page.locator(".ba-stage > img").get_attribute("src")
        seen_before.add(src)
        ok_img = page.evaluate("(() => { const i = document.querySelector('.ba-stage > img'); return i && i.complete && i.naturalWidth > 0; })()")
        check(f"Before/After tab '{cid}' loads real image", ok_img)
        if cid != "tabs":
            check(f"URL tracks ?case={cid}", f"case={cid}" in page.url, page.url)
    check("All 3 Before/After cases use distinct images", len(seen_before) == 3, str(seen_before))

    page.locator(".ba-range").fill("32")
    page.locator(".ba-range").dispatch_event("input")
    page.wait_for_timeout(120)
    pos_val = page.evaluate("document.querySelector('.ba-stage').style.getPropertyValue('--pos')")
    callout_hidden = page.evaluate("document.querySelector('.ba-callout').classList.contains('is-hidden')")
    check("Slider drag moves --pos to 32%", pos_val == "32%", pos_val)
    check("Callout hides after user drags slider", callout_hidden)

    # Agent tabs
    for agent, expect in [
        ("cursor", ".cursor/skills/anti-neuroslop/SKILL.md"),
        ("claude", ".claude/skills/anti-neuroslop/SKILL.md"),
        ("codex", ".agents/skills/anti-neuroslop/SKILL.md"),
        ("antigravity", ".gemini/config/skills/anti-neuroslop/SKILL.md"),
        ("cli", "npx skills add akronim-studio/appnul-skills"),
    ]:
        page.locator(f'[data-agent="{agent}"]').click()
        page.wait_for_timeout(80)
        cmd_txt = page.locator("#install-panel code").first.inner_text()
        check(f"Agent tab '{agent}' shows exact path/cmd", expect in cmd_txt, cmd_txt)

    if SHOT_DIR:
        page.evaluate("document.getElementById('install').scrollIntoView({behavior:'instant'})")
        page.wait_for_timeout(200)
        page.screenshot(path=os.path.join(SHOT_DIR, "desktop_mid.jpg"), type="jpeg", quality=84)

    # Category filters
    for fkey, expected_count in [("ui", 2), ("copy", 2), ("game", 2), ("all", 6)]:
        page.locator(f'#rail-filters [data-filter="{fkey}"]').click()
        page.wait_for_timeout(80)
        cnt = page.locator("#dossiers .dossier").count()
        check(f"Filter '{fkey}' renders {expected_count} dossiers", cnt == expected_count, f"got {cnt}")

    # Closing community section
    page.evaluate("document.getElementById('community').scrollIntoView({behavior:'instant'})")
    page.wait_for_timeout(200)
    comm_links = page.evaluate("""() => {
      return [...document.querySelectorAll('#community a')].map(a => ({
        href: a.getAttribute('href') || '',
        target: a.getAttribute('target') || '',
        rel: a.getAttribute('rel') || ''
      }));
    }""")
    all_ext_safe = all(l["target"] == "_blank" and "noopener" in l["rel"] for l in comm_links)
    comm_hrefs = " ".join(l["href"] for l in comm_links)
    check("Community links have target=_blank rel=noopener", all_ext_safe, str(comm_links))
    for need in ["t.me/appnul", "youtube.com/@appnul", "tiktok.com/@appnul", "instagram.com/appnul.app", "github.com/akronim-studio/appnul-skills"]:
        check(f"Community includes {need}", need in comm_hrefs)

    if SHOT_DIR:
        page.screenshot(path=os.path.join(SHOT_DIR, "desktop_community.jpg"), type="jpeg", quality=84)

    # Modal + RU helper banner + download link + Esc close
    page.locator('[data-open="anti-neuroslop"]').click()
    page.wait_for_timeout(150)
    ru_note_visible = page.locator("#modal-ru-note").is_visible()
    code_len = len(page.locator("#modal-code").inner_text())
    dl_href = page.locator("#modal-dl").get_attribute("href")
    check("Modal RU helper banner visible", ru_note_visible)
    check("Modal loads full SKILL.md", code_len > 500, f"len={code_len}")
    check("Modal download points to /raw/anti-neuroslop/SKILL.md", dl_href == "/raw/anti-neuroslop/SKILL.md", str(dl_href))
    if SHOT_DIR:
        page.screenshot(path=os.path.join(SHOT_DIR, "desktop_modal.jpg"), type="jpeg", quality=84)
    page.keyboard.press("Escape")
    page.wait_for_timeout(120)
    check("Modal closes on Escape", page.locator("#modal-bg").is_hidden())

    check("Desktop zero JS/console errors", len(errors) == 0, str(errors))
    check("Desktop zero failed local requests", len(bad_reqs) == 0, str(bad_reqs))
    ctx.close()

    print("3. Deep links (?lang=en&case=kaiju and #skill-game-audio-real-sfx)")
    ctx_dl = browser.new_context(viewport={"width": 1440, "height": 900})
    p_dl = ctx_dl.new_page()
    p_dl.goto(BASE_URL + "/?lang=en&case=kaiju", wait_until="load", timeout=15000)
    p_dl.wait_for_timeout(250)
    check("Deep link sets EN lang", p_dl.evaluate("document.documentElement.lang") == "en")
    check("Deep link activates kaiju tab", p_dl.locator('[data-ba-case="kaiju"]').get_attribute("aria-selected") == "true")
    back_href = p_dl.locator("#rail-back").get_attribute("href")
    check("EN portfolio back link uses ?lang=en#works", back_href == "https://akronim-studio.pages.dev/?lang=en#works", str(back_href))
    p_dl.locator('[data-open="anti-neuroslop"]').click()
    p_dl.wait_for_timeout(100)
    check("EN modal hides RU helper banner", not p_dl.locator("#modal-ru-note").is_visible())

    p_hash = ctx_dl.new_page()
    p_hash.goto(BASE_URL + "/#skill-game-audio-real-sfx", wait_until="load", timeout=15000)
    p_hash.wait_for_timeout(250)
    is_targeted = p_hash.evaluate("document.getElementById('skill-game-audio-real-sfx').classList.contains('is-targeted')")
    check("Hash link #skill-game-audio-real-sfx highlights dossier", is_targeted)
    ctx_dl.close()

    print("4. Mobile 390x844 (RU & EN)")
    for lang_q in ["/", "/?lang=en"]:
        ctx_m = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1)
        pm = ctx_m.new_page()
        m_errs = []
        pm.on("pageerror", lambda e, m_errs=m_errs: m_errs.append(str(e)))
        pm.on("console", lambda m, m_errs=m_errs: m.type == "error" and m_errs.append(m.text))
        pm.goto(BASE_URL + lang_q, wait_until="load", timeout=15000)
        pm.wait_for_timeout(1800)

        sw_m = pm.evaluate("document.documentElement.scrollWidth")
        check(f"Mobile ({lang_q}) no horizontal overflow", sw_m <= 390, f"scrollWidth={sw_m}")

        bar_h = pm.evaluate("Math.round(document.getElementById('mob-bar').getBoundingClientRect().height)")
        check(f"Mobile ({lang_q}) slim sticky topbar <= 60px", 0 < bar_h <= 60, f"height={bar_h}")

        filters_pos = pm.evaluate("getComputedStyle(document.querySelector('.mob-filters-wrap')).position")
        check(f"Mobile ({lang_q}) filters sit in-flow", filters_pos not in ("sticky", "fixed"), filters_pos)

        clips = pm.evaluate("""() => {
          const bad = [];
          for (const el of document.querySelectorAll('h1,h2,h3,p,button,.ba-stage,.install-panel,.filters,.comm-ctas a')) {
            const st = getComputedStyle(el);
            if (st.display === 'none' || st.visibility === 'hidden') continue;
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (r.right > 391 || r.left < -1) {
              bad.push({ tag: el.tagName, cls: el.className, r: Math.round(r.right), txt: (el.innerText || '').slice(0, 24) });
            }
          }
          return bad;
        }""")
        check(f"Mobile ({lang_q}) zero clipped elements", len(clips) == 0, str(clips))

        cta_h = pm.evaluate("""() => {
          return Math.min(...[...document.querySelectorAll('#community .comm-ctas a')].map(a => Math.round(a.getBoundingClientRect().height)));
        }""")
        check(f"Mobile ({lang_q}) community CTAs >= 40px height", cta_h >= 40, f"minHeight={cta_h}")

        if SHOT_DIR and lang_q == "/":
            pm.evaluate("window.scrollTo(0, 0)")
            pm.wait_for_timeout(150)
            pm.screenshot(path=os.path.join(SHOT_DIR, "mobile_hero.jpg"), type="jpeg", quality=84)
            pm.evaluate("document.getElementById('install').scrollIntoView({behavior:'instant'})")
            pm.wait_for_timeout(150)
            pm.screenshot(path=os.path.join(SHOT_DIR, "mobile_install.jpg"), type="jpeg", quality=84)
            pm.evaluate("document.getElementById('community').scrollIntoView({behavior:'instant'})")
            pm.wait_for_timeout(150)
            pm.screenshot(path=os.path.join(SHOT_DIR, "mobile_community.jpg"), type="jpeg", quality=84)

        check(f"Mobile ({lang_q}) zero JS/console errors", len(m_errs) == 0, str(m_errs))
        ctx_m.close()

    browser.close()

print(f"\nSUMMARY: {passed} OK, {failed} FAILED")
if failed > 0:
    sys.exit(1)
print("ALL QA CHECKS PASSED (0 FAILED)")
