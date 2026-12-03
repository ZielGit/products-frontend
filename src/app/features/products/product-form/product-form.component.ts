import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ProductRequest } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.component.html',
})
export class ProductFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  /** Llega desde la ruta (`/products/:id/edit`) gracias a `withComponentInputBinding()`. */
  readonly id = input<string>();

  protected readonly saving = signal(false);
  protected readonly loading = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    description: ['', [Validators.maxLength(500)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    isActive: [true],
  });

  protected get productId(): number | null {
    const raw = this.id();
    return raw ? Number(raw) : null;
  }

  protected get isEdit(): boolean {
    return this.productId !== null;
  }

  ngOnInit(): void {
    const productId = this.productId;
    if (productId === null) {
      return;
    }

    this.loading.set(true);
    this.productService.getById(productId).subscribe({
      next: (product) => {
        this.form.patchValue({
          name: product.name,
          description: product.description ?? '',
          price: product.price,
          stock: product.stock,
          isActive: product.isActive,
        });
        this.loading.set(false);
      },
      error: () => this.router.navigate(['/products']),
    });
  }

  protected hasError(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const request: ProductRequest = {
      ...value,
      name: value.name.trim(),
      description: value.description.trim() || null,
    };

    const productId = this.productId;
    const save$ =
      productId === null ? this.productService.create(request) : this.productService.update(productId, request);

    this.saving.set(true);
    save$.subscribe({
      next: (product) => {
        this.toast.success(productId === null ? `Se creó "${product.name}".` : `Se guardaron los cambios de "${product.name}".`);
        this.router.navigate(['/products']);
      },
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        this.applyServerErrors(error);
      },
    });
  }

  /** Asocia los errores de validación del servidor (ValidationProblemDetails) a cada campo. */
  private applyServerErrors(error: HttpErrorResponse): void {
    const errors: Record<string, string[]> | undefined = error.error?.errors;
    if (error.status !== 400 || !errors) {
      return;
    }

    for (const [field, messages] of Object.entries(errors)) {
      const controlName = field.charAt(0).toLowerCase() + field.slice(1);
      const control = this.form.get(controlName);
      if (control) {
        control.setErrors({ server: messages[0] });
        control.markAsTouched();
      }
    }
  }
}
