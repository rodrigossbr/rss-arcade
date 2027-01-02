import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { ArcadeTouchGamepad } from './arcade-touch-gamepad';
import { ArcadeGamepadEvent } from './models/arcade-gamepad-action.model';

describe('ArcadeTouchGamepad', () => {
  let fixture: ComponentFixture<ArcadeTouchGamepad>;
  let component: ArcadeTouchGamepad;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArcadeTouchGamepad],
      providers: [provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    await TestBed.inject(RssI18nTranslateService).setLang('pt');
    fixture = TestBed.createComponent(ArcadeTouchGamepad);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should render dpad-action mode when forced visible and emit multi-touch press/release events', () => {
    const events: ArcadeGamepadEvent[] = [];
    component.controlChange.subscribe((ev) => events.push(ev));

    fixture.componentRef.setInput('mode', 'dpad-action');
    fixture.componentRef.setInput('actionLabel', 'PULAR');
    fixture.componentRef.setInput('forceVisible', true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const rightBtn = el.querySelector<HTMLButtonElement>('.dpad-right');
    const actionBtn = el.querySelector<HTMLButtonElement>('.action-btn');
    expect(rightBtn).toBeTruthy();
    expect(actionBtn?.textContent.trim()).toBe('PULAR');

    // Simulate two simultaneous fingers (multi-touch: right + jump)
    rightBtn?.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true, cancelable: true }) as PointerEvent,
    );
    const rightDown = new Event('pointerdown', { cancelable: true }) as PointerEvent;
    Object.defineProperty(rightDown, 'pointerId', { value: 1 });
    rightBtn?.dispatchEvent(rightDown);

    const jumpDown = new Event('pointerdown', { cancelable: true }) as PointerEvent;
    Object.defineProperty(jumpDown, 'pointerId', { value: 2 });
    actionBtn?.dispatchEvent(jumpDown);

    fixture.detectChanges();
    expect(rightBtn?.classList.contains('pressed')).toBe(true);
    expect(actionBtn?.classList.contains('pressed')).toBe(true);

    // Release on window blur clears all held pointers
    window.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(rightBtn?.classList.contains('pressed')).toBe(false);
    expect(actionBtn?.classList.contains('pressed')).toBe(false);
    expect(events.some((ev) => ev.action === 'right' && ev.pressed)).toBe(true);
    expect(events.some((ev) => ev.action === 'action' && ev.pressed)).toBe(true);
    expect(events.some((ev) => ev.action === 'right' && !ev.pressed)).toBe(true);
    expect(events.some((ev) => ev.action === 'action' && !ev.pressed)).toBe(true);
  });

  it('should render horizontal-action mode and emit secondaryTap', () => {
    let tapped = false;
    component.secondaryTap.subscribe(() => {
      tapped = true;
    });

    fixture.componentRef.setInput('mode', 'horizontal-action');
    fixture.componentRef.setInput('actionLabel', 'ATIRAR');
    fixture.componentRef.setInput('showSecondary', true);
    fixture.componentRef.setInput('secondaryLabel', '🔊');
    fixture.componentRef.setInput('forceVisible', true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.dpad-horizontal')).toBeTruthy();
    expect(el.querySelector('.dpad-cross')).toBeNull();

    const secBtn = el.querySelector<HTMLButtonElement>('.secondary-btn');
    secBtn?.dispatchEvent(new Event('pointerdown', { cancelable: true }));
    expect(tapped).toBe(true);
  });
});
