"""Smoke test. Needs: pip install playwright && playwright install chromium"""
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
sv = subprocess.Popen([sys.executable, '-m', 'http.server', '8766', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
def tap(g, name, meter):
    i = g.evaluate("([n,m])=>[...document.querySelectorAll('.hit')].map((e,i)=>[e.querySelector('title').textContent,i]).filter(x=>x[0]===n)[m?'at':'at'](m?-1:0)[1]", [name, meter])
    g.evaluate("i=>{const e=document.querySelectorAll('.hit')[i];for(const t of['pointerdown','pointerup'])e.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:9}))}", i)
    return g.inner_text('#info strong')
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        c = b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='America/New_York', geolocation={'latitude': 40.6905, 'longitude': -73.98435, 'accuracy': 12}, permissions=['geolocation'])
        g = c.new_page(); errors = []
        g.on('pageerror', lambda e: errors.append(str(e)))
        def at(iso):
            g.clock.set_fixed_time(iso); g.goto('http://127.0.0.1:8766/', wait_until='domcontentloaded'); g.wait_for_timeout(500)
        at('2026-12-31T16:00:00Z')  # Thu 11:00 am
        assert g.inner_text('#head') == 'Where can I park?'
        assert tap(g, 'Willoughby St, north side', False) == 'Good until Thu Jan 7, 8:30 am'
        assert tap(g, 'Fleet Pl, east side', False) == 'Good until Fri Jan 8, 8:30 am'  # Jan 1 is a holiday
        assert tap(g, 'Duffield St, west side', True) == 'Pay, good until 1 pm'
        if len(sys.argv) > 1: g.screenshot(path=sys.argv[1])
        at('2026-12-31T22:00:00Z')  # Thu 5 pm, two paid hours reach 7 pm
        assert tap(g, 'Duffield St, west side', True) == 'Pay, good until Sat Jan 2, 9 am'
        at('2026-12-31T14:00:00Z')  # Thu 9 am, cleaning on
        assert tap(g, 'Willoughby St, north side', False) == 'No parking until 10 am'
        g.click('#gps'); g.wait_for_timeout(400)
        assert 'closest to you' in g.inner_text('#lh')
        if len(sys.argv) > 2: g.screenshot(path=sys.argv[2])
        tap(g, 'Duffield St, west side', True); g.click('#here')
        assert g.inner_text('#head') == 'Move your car by Thu Dec 31, 11 am'
        g.click('#tk'); assert g.locator('#camlist img').count() == 6
        assert g.evaluate('document.documentElement.scrollWidth') <= 390
        assert not errors, errors
        b.close()
    print('ok')
finally:
    sv.terminate()
