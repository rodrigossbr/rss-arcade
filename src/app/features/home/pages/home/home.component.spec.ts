import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and display playable games alongside the upcoming Tetris card', () => {
    expect(component).toBeTruthy();

    const cards = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('app-card-game'),
    );
    expect(cards).toHaveLength(4);

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('RSS Arcade');
    expect(text).toContain('Snake Game');
    expect(text).toContain('River Raid Game');
    expect(text).toContain('Damas');
    expect(text).toContain('Em Breve');
    expect(text).toContain('Tetris');
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('img[src="img/logo-arcade.svg"]'),
    ).toBeTruthy();
    expect(
      (fixture.nativeElement as HTMLElement).querySelector(
        'a[href="https://github.com/rodrigossbr/rss-arcade/blob/master/LICENSE"]',
      ),
    ).toBeTruthy();
  });
});
