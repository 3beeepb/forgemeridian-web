"""Статичные кадры 3D-блока для мобильных и браузеров без WebGL.
Запуск из корня сайта при работающем локальном сервере:
  php -S 127.0.0.1:8090 router.php
  python3 tools/p3d_static.py [http://127.0.0.1:8090]
Нужны playwright (chromium) и Pillow."""
import sys
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8090'
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for L in ['ru','en','uz']:
        pg=b.new_page(viewport={'width':1600,'height':900},device_scale_factor=1.5,reduced_motion='no-preference')
        pg.goto(f'{BASE}/?lang={L}')
        pg.add_style_tag(content='.p3d{height:900px!important;min-height:900px!important}.p3d-copy,.p3d-now,.p3d-steps,.p3d-hint,.p3d-chip{visibility:hidden!important}')
        pg.locator('#platform-overview').scroll_into_view_if_needed(); pg.wait_for_timeout(4500)
        pg.evaluate("document.querySelector('#p3d-steps button[data-i=\"1\"]').click()"); pg.wait_for_timeout(4500)
        pg.locator('#p3d-box').screenshot(path=f'/tmp/p3d_static_{L}.png')
        im=Image.open(f'/tmp/p3d_static_{L}.png').convert('RGB').resize((1600,900),Image.LANCZOS)
        im.save(f'assets/images/platform-3d-{L}.webp','WEBP',quality=82,method=6)
        pg.close()
    b.close()
