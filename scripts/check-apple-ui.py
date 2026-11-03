"""Real-browser regression check. Run with an existing local Vite server.

python scripts/check-apple-ui.py --url http://127.0.0.1:5180
Requires Python Playwright and an installed Chromium browser.
"""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url', default='http://127.0.0.1:5180')
parser.add_argument('--output', default='qa/apple')
args = parser.parse_args()
out = Path(args.output)
out.mkdir(parents=True, exist_ok=True)
report = {'layouts': [], 'flows': [], 'errors': []}

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(reduced_motion='reduce', accept_downloads=True)
    page = context.new_page()
    page.set_default_timeout(15000)
    page.on('pageerror', lambda error: report['errors'].append(str(error)))

    def visit(profile='personal', view='overview'):
        page.goto(f'{args.url}/#app/{profile}/{view}', wait_until='domcontentloaded')
        expect(page.locator('#workspace')).to_be_visible()
        expect(page.locator('#app-content h1')).to_be_visible()
        if view == 'planning':
            expect(page.locator('.planning-panel')).to_be_visible()

    for width in [320, 390, 768, 1440]:
        page.set_viewport_size({'width': width, 'height': 960 if width > 620 else 844})
        page.goto(args.url, wait_until='domcontentloaded')
        expect(page.locator('#landing')).to_be_visible()
        expect(page.locator('#preview-currency option')).not_to_have_count(1)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'Landing overflow at {width}'
        page.screenshot(path=str(out / f'web-{width}.png'), full_page=True)
        for profile in ['personal', 'business', 'advisor']:
            views = ['overview', 'transactions', 'planning', 'leaks', 'goals', 'opportunities', 'learn']
            if profile != 'personal':
                views.append('results')
            for view in views:
                visit(profile, view)
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'Overflow: {width}/{profile}/{view}'
                if width <= 620:
                    assert page.locator('#app-nav button:visible').count() == 5
                    nav = page.locator('#app-nav').evaluate('(el) => ({client: el.clientWidth, scroll: el.scrollWidth})')
                    assert nav['scroll'] <= nav['client'] + 1
                report['layouts'].append(f'{width}/{profile}/{view}')
            visit(profile)
            page.screenshot(path=str(out / f'{profile}-{width}.png'), full_page=True)
        print(f'PASS layouts at {width}px', flush=True)

    page.set_viewport_size({'width': 390, 'height': 844})
    visit()
    expect(page.locator('.stats .stat').first).to_contain_text('Disponible en caja')
    assert page.locator('.stats').bounding_box()['y'] < 350
    assert page.locator('.stats').bounding_box()['y'] < page.locator('.quick-actions').bounding_box()['y']
    page.locator('.skip').focus()
    page.keyboard.press('Enter')
    expect(page).to_have_url(f'{args.url}/#app/personal/overview')
    expect(page.locator('#app-content')).to_be_focused()
    report['flows'].append('Keyboard skip link focuses content without leaving the app')
    page.get_by_role('button', name='Más herramientas', exact=True).click()
    expect(page.get_by_role('dialog', name='Todo lo que puedes hacer.')).to_be_visible()
    page.screenshot(path=str(out / 'more-mobile.png'))
    page.locator('#dialog-content [data-view="leaks"]').click()
    expect(page).to_have_url(f'{args.url}/#app/personal/leaks')
    expect(page.locator('#detail-dialog')).not_to_be_visible()
    page.get_by_role('button', name='Más herramientas', exact=True).click()
    page.locator('#dialog-content [data-action="data-tools"]').click()
    expect(page.locator('#backup-export')).to_be_visible()
    with page.expect_download() as download_info:
        page.locator('#backup-export').click()
    backup = json.loads(Path(download_info.value.path()).read_text(encoding='utf-8'))
    assert backup, 'Backup must contain real workspace data'
    page.keyboard.press('Escape')
    page.get_by_role('button', name='Más herramientas', exact=True).click()
    page.locator('#dialog-content [data-action="settings"]').click()
    expect(page.locator('#settings-form')).to_be_visible()
    page.keyboard.press('Escape')
    report['flows'].append('Mobile More: navigate, export complete backup, open settings, dismiss with Escape')

    visit()
    page.locator('[data-action="add-income"]').first.click()
    form = page.locator('#transaction-form')
    form.locator('[name="description"]').fill('Prueba de uso Apple')
    form.locator('[name="amount"]').fill('123.45')
    form.locator('[name="date"]').fill('2026-10-28')
    form.locator('button[type="submit"]').click()
    expect(page.locator('#detail-dialog')).not_to_be_visible()
    visit(view='transactions')
    page.locator('#search').fill('Prueba de uso Apple')
    expect(page.locator('#transaction-table tr')).to_have_count(1)
    expect(page.locator('#transaction-table')).to_contain_text('123,45')
    page.locator('#transaction-table [data-edit]').click()
    page.locator('#transaction-form [name="amount"]').fill('234.56')
    page.locator('#transaction-form button[type="submit"]').click()
    expect(page.locator('#detail-dialog')).not_to_be_visible()
    page.reload(wait_until='domcontentloaded')
    page.locator('#search').fill('Prueba de uso Apple')
    expect(page.locator('#transaction-table tr')).to_have_count(1)
    expect(page.locator('#transaction-table')).to_contain_text('234,56')
    report['flows'].append('Add income, search, edit amount and preserve it after reload')

    visit()
    page.locator('#mobile-theme').click()
    expect(page.locator('html')).to_have_class('dark')
    page.screenshot(path=str(out / 'personal-dark-mobile.png'), full_page=True)
    page.set_viewport_size({'width': 1440, 'height': 1000})
    page.screenshot(path=str(out / 'personal-dark-desktop.png'), full_page=True)
    page.locator('#theme-toggle').click()
    expect(page.locator('html')).not_to_have_class('dark')
    assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--blue').trim()") == '#3478ee'
    report['flows'].append('Switch light/dark and retain FinFlow brand blue')
    assert not report['errors'], report['errors']
    context.close()
    browser.close()

(out / 'verification.json').write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding='utf-8')
print(f'PASS {len(report["layouts"])} layouts; {len(report["flows"])} flows; no JavaScript errors', flush=True)
