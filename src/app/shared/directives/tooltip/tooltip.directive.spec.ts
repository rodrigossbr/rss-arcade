import { Component, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TooltipDirective } from './tooltip.directive';

@Component({
  standalone: true,
  imports: [TooltipDirective],
  template: `
    <div id="default" [rss-tooltip]="'Texto do Tooltip'">Botão Padrão</div>
    <div id="bottom" [rss-tooltip]="'Tooltip em Baixo'" rss-tooltip-pos="bottom">Botão Bottom</div>
    <div id="left" [rss-tooltip]="'Tooltip à Esquerda'" rss-tooltip-pos="left">Botão Left</div>
    <div id="right" [rss-tooltip]="'Tooltip à Direita'" rss-tooltip-pos="right">Botão Right</div>
    <div id="empty" [rss-tooltip]="''">Sem Texto</div>
  `,
})
class TestHostComponent {}

describe('TooltipDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let des: DebugElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent, TooltipDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    des = fixture.debugElement.queryAll(By.directive(TooltipDirective));
  });

  afterEach(() => {
    document.querySelectorAll('.rss-tooltip-ui').forEach((t) => t.remove());
  });

  it('deve criar e remover o tooltip ao entrar e sair com o mouse', () => {
    const el = des[0].nativeElement as HTMLElement;

    el.dispatchEvent(new MouseEvent('mouseenter'));
    const tooltip = document.querySelector('.rss-tooltip-ui');
    expect(tooltip).toBeTruthy();
    expect(tooltip?.textContent).toBe('Texto do Tooltip');
    expect(tooltip?.classList.contains('tooltip-top')).toBe(true);

    el.dispatchEvent(new MouseEvent('mouseleave'));
    expect(document.querySelector('.rss-tooltip-ui')).toBeNull();
  });

  it('deve suportar posições bottom, left e right com estilos top/left', () => {
    const cases: [number, string][] = [
      [1, 'tooltip-bottom'],
      [2, 'tooltip-left'],
      [3, 'tooltip-right'],
    ];

    for (const [index, expectedClass] of cases) {
      const el = des[index].nativeElement as HTMLElement;
      el.dispatchEvent(new MouseEvent('mouseenter'));
      const tooltip = document.querySelector('.rss-tooltip-ui') as HTMLElement;
      expect(tooltip.classList.contains(expectedClass)).toBe(true);
      expect(tooltip.style.top).toContain('px');
      expect(tooltip.style.left).toContain('px');
      el.dispatchEvent(new MouseEvent('mouseleave'));
    }
  });

  it('não deve criar o tooltip se o texto estiver vazio', () => {
    const el = des[4].nativeElement as HTMLElement;
    el.dispatchEvent(new MouseEvent('mouseenter'));

    expect(document.querySelector('.rss-tooltip-ui')).toBeNull();
  });

  it('deve remover o tooltip do body ao destruir o host (sem vazamento de DOM)', () => {
    const el = des[0].nativeElement as HTMLElement;
    el.dispatchEvent(new MouseEvent('mouseenter'));
    expect(document.querySelectorAll('.rss-tooltip-ui').length).toBe(1);

    fixture.destroy();
    expect(document.querySelectorAll('.rss-tooltip-ui').length).toBe(0);
  });
});
