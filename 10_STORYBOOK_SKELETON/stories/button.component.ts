import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button 
      [class]="'btn btn-' + variant + ' btn-' + size"
      [disabled]="disabled"
      [attr.aria-label]="ariaLabel || label"
      (click)="onClick.emit($event)">
      {{ label }}
    </button>
  `,
  styles: [`
    .btn {
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s ease;
      font-family: system-ui, -apple-system, sans-serif;
    }
    
    /* Variantes */
    .btn-primary {
      background: #2563eb;
      color: white;
    }
    .btn-primary:hover:not(:disabled) {
      background: #1d4ed8;
    }
    
    .btn-secondary {
      background: #6b7280;
      color: white;
    }
    .btn-secondary:hover:not(:disabled) {
      background: #4b5563;
    }
    
    .btn-outline {
      background: transparent;
      color: #2563eb;
      border: 2px solid #2563eb;
    }
    .btn-outline:hover:not(:disabled) {
      background: #eff6ff;
    }
    
    /* Tailles */
    .btn-small {
      padding: 8px 16px;
      font-size: 12px;
    }
    .btn-medium {
      padding: 12px 24px;
      font-size: 14px;
    }
    .btn-large {
      padding: 16px 32px;
      font-size: 16px;
    }
    
    /* États */
    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    
    .btn:focus-visible {
      outline: 2px solid #2563eb;
      outline-offset: 2px;
    }
  `]
})
export class ButtonComponent {
  @Input() label = 'Button';
  @Input() variant: 'primary' | 'secondary' | 'outline' = 'primary';
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  @Input() disabled = false;
  @Input() ariaLabel?: string;
  @Output() onClick = new EventEmitter<Event>();
}
