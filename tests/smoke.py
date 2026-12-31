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
def remind(g):
    """Tap Add reminder, return the event title, UTC start and alert minutes from the file."""
    with g.expect_download() as d: g.click('#rem')
    assert d.value.suggested_filename == 'move-car.ics'
    raw = pathlib.Path(d.value.path()).read_bytes().decode()
    assert '\n' not in raw.replace('\r\n', '') and all(len(l) <= 75 for l in raw.split('\r\n'))
    L = raw.replace('\r\n ', '').split('\r\n')
    get = lambda k: [l[len(k) + 1:] for l in L if l.startswith(k + ':')]
    assert get('DTEND')[0] > get('DTSTART')[0]  # iPhones can refuse an event with no length
    return get('SUMMARY')[0].replace('\\,', ','), get('DTSTART')[0], [int(t[3:-1]) for t in get('TRIGGER')]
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
        assert remind(g) == ('Move car: Duffield St, west side', '20261231T160000Z', [15])
        assert 'Thu Dec 31, 10:45 am' in g.inner_text('#remnote')
        at('2026-12-31T15:50:00Z')  # 10 minutes left on the meter
        g.click('#v1'); assert g.locator('#rem').count() == 0 and 'too soon' in g.inner_text('#remnote')
        at('2026-12-31T22:00:00Z')  # Thu 5 pm, meter stay runs to Sat 9 am
        tap(g, 'Duffield St, west side', True); assert g.locator('#rem').count() == 0  # not until parked here again
        g.click('#here'); assert remind(g) == ('Move car: Duffield St, west side', '20270102T140000Z', [15])
        at('2026-12-31T16:00:00Z')  # free curb: 8 pm the night before (12.5 hours) and 30 minutes before
        tap(g, 'Willoughby St, north side', False); g.click('#here')
        assert remind(g) == ('Move car: Willoughby St, north side', '20270107T133000Z', [750, 30])
        assert 'Wed Jan 6, 8 pm and Thu Jan 7, 8 am' in g.inner_text('#remnote')
        assert g.evaluate('document.documentElement.scrollWidth') <= 390
        if len(sys.argv) > 3: g.locator('#info').scroll_into_view_if_needed(); g.screenshot(path=sys.argv[3])
        tap(g, 'Fleet Pl, east side', False); assert g.locator('#rem').count() == 0  # another curb
        at('2027-01-07T02:00:00Z')  # Wed 9 pm, the 8 pm alert has passed
        g.click('#v1'); assert remind(g)[2] == [30]
        g.clock.set_fixed_time('2027-01-07T13:10:00Z'); g.click('#rem')  # page left open until 20 minutes before
        assert g.locator('#rem').count() == 0 and 'too soon' in g.inner_text('#remnote')
        at('2027-07-07T16:00:00Z')  # summer time
        tap(g, 'Willoughby St, north side', False); g.click('#here')
        assert remind(g)[1:] == ('20270708T123000Z', [750, 30])
        g.click('#tk'); assert g.locator('#camlist img').count() == 6
        assert g.evaluate('document.documentElement.scrollWidth') <= 390
        assert not errors, errors
        b.close()
    print('ok')
finally:
    sv.terminate()
