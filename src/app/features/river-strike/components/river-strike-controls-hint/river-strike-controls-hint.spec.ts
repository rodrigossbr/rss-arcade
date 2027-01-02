import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { provideRssI18nTranslate } from '@rssbr/i18n-translate';
import { RiverStrikeControlsHint } from './river-strike-controls-hint';

describe('RiverStrikeControlsHint', () => {
  let component: RiverStrikeControlsHint;
  let fixture: ComponentFixture<RiverStrikeControlsHint>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RiverStrikeControlsHint],
      providers: [provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    fixture = TestBed.createComponent(RiverStrikeControlsHint);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
