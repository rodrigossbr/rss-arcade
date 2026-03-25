import { DOCUMENT } from '@angular/common';
import { Directive, ElementRef, inject, input, OnDestroy, Renderer2 } from '@angular/core';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

@Directive({
  selector: '[rss-tooltip]',
  host: {
    '(mouseenter)': 'onMouseEnter()',
    '(mouseleave)': 'onMouseLeave()',
  },
})
export class TooltipDirective implements OnDestroy {
  public readonly tooltipText = input<string>('', { alias: 'rss-tooltip' });
  // eslint-disable-next-line @angular-eslint/no-input-rename
  public readonly position = input<TooltipPosition>('top', { alias: 'rss-tooltip-pos' });

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly document = inject(DOCUMENT);

  private tooltipElement: HTMLElement | null = null;

  public ngOnDestroy(): void {
    this.removeTooltip();
  }

  protected onMouseEnter(): void {
    const text = this.tooltipText();
    if (!text) {
      return;
    }
    this.createTooltip(text);
  }

  protected onMouseLeave(): void {
    this.removeTooltip();
  }

  private createTooltip(tooltipText: string): void {
    this.removeTooltip();

    this.tooltipElement = this.renderer.createElement('span');
    const text = this.renderer.createText(tooltipText);
    this.renderer.appendChild(this.tooltipElement, text);

    this.renderer.addClass(this.tooltipElement, 'rss-tooltip-ui');
    this.renderer.addClass(this.tooltipElement, `tooltip-${this.position()}`);
    this.renderer.appendChild(this.document.body, this.tooltipElement);

    this.setPosition();
  }

  private setPosition(): void {
    if (!this.tooltipElement) {
      return;
    }

    const hostPos = this.el.nativeElement.getBoundingClientRect();
    const tooltipPos = this.tooltipElement.getBoundingClientRect();
    const scrollPos =
      window.scrollY ||
      this.document.documentElement.scrollTop ||
      this.document.body.scrollTop ||
      0;

    let top: number;
    let left: number;
    const pos = this.position();

    if (pos === 'top') {
      top = hostPos.top - tooltipPos.height - 10;
      left = hostPos.left + 12 + (hostPos.width - tooltipPos.width) / 2;
    } else if (pos === 'bottom') {
      top = hostPos.bottom + 10;
      left = hostPos.left + 12 + (hostPos.width - tooltipPos.width) / 2;
    } else if (pos === 'left') {
      top = hostPos.top + (hostPos.height - tooltipPos.height) / 2;
      left = hostPos.left - tooltipPos.width - 5;
    } else {
      top = hostPos.top + (hostPos.height - tooltipPos.height) / 2;
      left = hostPos.right + 30;
    }

    this.renderer.setStyle(this.tooltipElement, 'top', `${top + scrollPos}px`);
    this.renderer.setStyle(this.tooltipElement, 'left', `${left}px`);
  }

  private removeTooltip(): void {
    if (this.tooltipElement) {
      this.renderer.removeChild(this.document.body, this.tooltipElement);
      this.tooltipElement = null;
    }
  }
}
