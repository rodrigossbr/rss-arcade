import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { ArcadeBackButton } from './arcade-back-button';

describe('ArcadeBackButton', () => {
  let component: ArcadeBackButton;
  let fixture: ComponentFixture<ArcadeBackButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArcadeBackButton],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ArcadeBackButton);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and emit backClick on click', () => {
    expect(component).toBeTruthy();
    const spy = vi.fn();
    component.backClick.subscribe(spy);

    const anchor = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    anchor.click();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
