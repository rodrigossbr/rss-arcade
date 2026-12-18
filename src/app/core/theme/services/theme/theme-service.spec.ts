import { TestBed } from '@angular/core/testing';
import { ThemeEnum } from '../../models/theme-state.model';
import { ThemeService } from './theme-service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    document.body.className = '';
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
    TestBed.flushEffects();
  });

  afterEach(() => {
    localStorage.clear();
    document.body.className = '';
  });

  it('should apply arcadeTheme by default', () => {
    expect(service.getState().current).toBe(ThemeEnum.arcadeTheme);
    expect(document.body.classList.contains(ThemeEnum.arcadeTheme)).toBe(true);
  });

  it('should switch theme classes cleanly on document.body', () => {
    service.setTheme(ThemeEnum.darkTheme);
    expect(service.getState().current).toBe(ThemeEnum.darkTheme);
    expect(document.body.classList.contains(ThemeEnum.darkTheme)).toBe(true);
    expect(document.body.classList.contains(ThemeEnum.arcadeTheme)).toBe(false);

    service.setTheme(ThemeEnum.lightTheme);
    expect(service.getState().current).toBe(ThemeEnum.lightTheme);
    expect(document.body.classList.contains(ThemeEnum.lightTheme)).toBe(true);
    expect(document.body.classList.contains(ThemeEnum.darkTheme)).toBe(false);
  });
});
