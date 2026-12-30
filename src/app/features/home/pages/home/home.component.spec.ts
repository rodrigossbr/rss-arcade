import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { I18nService } from '@core/i18n/i18n.service';

import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    TestBed.inject(I18nService).setLang('pt');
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
    expect(cards).toHaveLength(5);

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('RSS Arcade');
    expect(text).toContain('Snake Game');
    expect(text).toContain('River Raid Game');
    expect(text).toContain('Jungle Pit');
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
