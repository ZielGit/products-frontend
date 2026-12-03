import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { ToastService } from '../services/toast.service';

/**
 * Muestra un aviso para los errores de red y del servidor.
 * Los errores de validación (400 con `errors`) se dejan al formulario,
 * que los asocia a cada campo.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const isValidationError = error.status === 400 && !!error.error?.errors;

      if (!isValidationError) {
        toast.error(resolveMessage(error));
      }
      return throwError(() => error);
    }),
  );
};

function resolveMessage(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'No se pudo conectar con el servidor. Verifica que la API esté en ejecución.';
  }
  return error.error?.detail ?? error.error?.title ?? 'Ocurrió un error inesperado.';
}
