import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';

import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([]), provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    await TestBed.inject(RssI18nTranslateService).setLang('pt');
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create and display playable games alongside the upcoming Tetris card', () => {
    expect(component).toBeTruthy();

    const cards = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('app-card-game'),
    );
    expect(cards).toHaveLength(8);

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('RSS Arcade');
    expect(text).toContain('Snake Game');
    expect(text).toContain('River Strike');
    expect(text).not.toContain('River Raid');
    expect(text).toContain('Jungle Pit');
    expect(text).toContain('Cave Rescue');
    expect(text).toContain('Turbo Horizon');
    expect(text).toContain('Cyber Maze');
    expect(text).toContain('Damas');
    expect(text).toContain('Em Breve');
    expect(text).toContain('Tetris');
    expect(text).not.toContain('JOGAR AGORA');
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('img[src="img/logo-arcade.png"]'),
    ).toBeTruthy();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector(
        'a[href="https://github.com/rodrigossbr/rss-arcade/blob/master/LICENSE"]',
      ),
    ).toBeTruthy();
  });
});
