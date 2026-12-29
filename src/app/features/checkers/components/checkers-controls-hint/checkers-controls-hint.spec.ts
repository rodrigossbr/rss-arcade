import { ComponentFixture, TestBed } from '@angular/core/testing';
import { I18nService } from '@core/i18n/i18n.service';
import { CheckersControlsHint } from './checkers-controls-hint';

describe('CheckersControlsHint', () => {
  let fixture: ComponentFixture<CheckersControlsHint>;
  let i18n: I18nService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CheckersControlsHint],
    }).compileComponents();

    i18n = TestBed.inject(I18nService);
    i18n.setLang('pt');
    fixture = TestBed.createComponent(CheckersControlsHint);
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should render controls and rules hint in PT and EN', async () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Captura obrigatória');
    expect(el.textContent).toContain('Desfazer');

    i18n.setLang('en');
    await fixture.whenStable();
    expect(el.textContent).toContain('Mandatory capture');
    expect(el.textContent).toContain('Undo');
  });
});
